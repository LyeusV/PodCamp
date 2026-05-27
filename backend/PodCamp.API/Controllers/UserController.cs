using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PodCamp.Core.Entities;
using PodCamp.Core.Interfaces;
using PodCamp.Infrastructure.Data;

namespace PodCamp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UserController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IPodcastService _podcastService;

    public UserController(AppDbContext context, IPodcastService podcastService)
    {
        _context = context;
        _podcastService = podcastService;
    }

    private Guid? GetCurrentUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier);
        return claim != null ? Guid.Parse(claim.Value) : null;
    }

    [HttpGet("{username}")]
    public async Task<IActionResult> GetProfile(string username)
    {
        var currentUserId = GetCurrentUserId();
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Username == username.ToLower()
                && u.Status == Core.Enums.UserStatus.Active);

        if (user == null)
            return NotFound(new { error = "User not found" });

        var followerCount = await _context.Follows.CountAsync(f => f.FollowingId == user.Id);
        var followingCount = await _context.Follows.CountAsync(f => f.FollowerId == user.Id);
        var podcastCount = await _context.Podcasts.CountAsync(p => p.UserId == user.Id && p.Status == Core.Enums.PodcastStatus.Active);
        var isFollowing = currentUserId.HasValue &&
            await _context.Follows.AnyAsync(f => f.FollowerId == currentUserId.Value && f.FollowingId == user.Id);

        return Ok(new
        {
            user.Id,
            user.FirstName,
            user.LastName,
            user.Username,
            user.AvatarUrl,
            user.Bio,
            Role = user.Role.ToString(),
            user.CreatedAt,
            FollowerCount = followerCount,
            FollowingCount = followingCount,
            PodcastCount = podcastCount,
            IsFollowing = isFollowing
        });
    }

    [HttpGet("search")]
    public async Task<IActionResult> SearchUsers([FromQuery] string q, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        if (string.IsNullOrWhiteSpace(q))
            return Ok(new { Items = Array.Empty<object>(), Total = 0 });

        q = q.ToLower();
        var query = _context.Users
            .Where(u => u.Status == Core.Enums.UserStatus.Active &&
                (u.Username.ToLower().Contains(q) || u.FirstName.ToLower().Contains(q) || u.LastName.ToLower().Contains(q)));

        var total = await query.CountAsync();
        var users = await query
            .OrderBy(u => u.Username)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(u => new
            {
                u.Id,
                u.FirstName,
                u.LastName,
                u.Username,
                u.AvatarUrl,
                u.Bio
            })
            .ToListAsync();

        return Ok(new { Items = users, Total = total, Page = page, PageSize = pageSize });
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> GetCurrentUser()
    {
        var userId = GetCurrentUserId()!.Value;
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return NotFound();

        return Ok(new
        {
            user.Id,
            user.FirstName,
            user.LastName,
            user.Username,
            user.Email,
            user.AvatarUrl,
            user.Bio,
            Role = user.Role.ToString(),
            user.Language,
            user.Theme,
            user.CreatedAt
        });
    }

    [Authorize]
    [HttpPut("me")]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileRequest request)
    {
        var userId = GetCurrentUserId()!.Value;
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return NotFound();

        if (request.FirstName != null) user.FirstName = request.FirstName;
        if (request.LastName != null) user.LastName = request.LastName;
        if (request.Bio != null) user.Bio = request.Bio;
        if (request.Language != null) user.Language = request.Language;
        if (request.Theme != null) user.Theme = request.Theme;

        await _context.SaveChangesAsync();
        return Ok(new { message = "Profile updated" });
    }

    [Authorize]
    [HttpPost("{id:guid}/follow")]
    public async Task<IActionResult> ToggleFollow(Guid id)
    {
        var userId = GetCurrentUserId()!.Value;
        if (userId == id) return BadRequest(new { error = "Cannot follow yourself" });

        var existing = await _context.Follows
            .FirstOrDefaultAsync(f => f.FollowerId == userId && f.FollowingId == id);

        if (existing != null)
        {
            _context.Follows.Remove(existing);
            await _context.SaveChangesAsync();
            return Ok(new { isFollowing = false });
        }

        _context.Follows.Add(new Follow
        {
            Id = Guid.NewGuid(),
            FollowerId = userId,
            FollowingId = id
        });
        await _context.SaveChangesAsync();
        return Ok(new { isFollowing = true });
    }

    [HttpGet("{id:guid}/podcasts")]
    public async Task<IActionResult> GetUserPodcasts(Guid id, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var currentUserId = GetCurrentUserId();
        var isAdmin = User.IsInRole("Admin");
        bool includeHidden = currentUserId == id || isAdmin;
        var result = await _podcastService.GetUserPodcastsAsync(id, page, Math.Min(pageSize, 50), includeHidden);
        if (currentUserId.HasValue)
        {
            await _podcastService.PopulateUserSpecificDataAsync(result, currentUserId.Value);
        }
        return Ok(result);
    }

    [HttpGet("{id:guid}/followers")]
    public async Task<IActionResult> GetFollowers(Guid id, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var followers = await _context.Follows
            .Where(f => f.FollowingId == id)
            .Include(f => f.Follower)
            .OrderByDescending(f => f.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new UserDto
            {
                Id = f.Follower.Id,
                FirstName = f.Follower.FirstName,
                LastName = f.Follower.LastName,
                Username = f.Follower.Username,
                AvatarUrl = f.Follower.AvatarUrl,
                Role = f.Follower.Role.ToString(),
                CreatedAt = f.Follower.CreatedAt
            })
            .ToListAsync();

        return Ok(followers);
    }

    [HttpGet("{id:guid}/following")]
    public async Task<IActionResult> GetFollowing(Guid id, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var following = await _context.Follows
            .Where(f => f.FollowerId == id)
            .Include(f => f.Following)
            .OrderByDescending(f => f.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new UserDto
            {
                Id = f.Following.Id,
                FirstName = f.Following.FirstName,
                LastName = f.Following.LastName,
                Username = f.Following.Username,
                AvatarUrl = f.Following.AvatarUrl,
                Role = f.Following.Role.ToString(),
                CreatedAt = f.Following.CreatedAt
            })
            .ToListAsync();

        return Ok(following);
    }
}

public class UpdateProfileRequest
{
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public string? Bio { get; set; }
    public string? Language { get; set; }
    public string? Theme { get; set; }
}
