using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PodCamp.Infrastructure.Data;

namespace PodCamp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly AppDbContext _context;

    public AdminController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var userCount = await _context.Users.CountAsync();
        var podcastCount = await _context.Podcasts.CountAsync();
        var commentCount = await _context.Comments.CountAsync();
        var likeCount = await _context.Likes.CountAsync();

        return Ok(new
        {
            UserCount = userCount,
            PodcastCount = podcastCount,
            CommentCount = commentCount,
            LikeCount = likeCount
        });
    }

    [HttpGet("users")]
    public async Task<IActionResult> GetUsers([FromQuery] int page = 1, [FromQuery] int pageSize = 50)
    {
        var users = await _context.Users
            .OrderByDescending(u => u.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(u => new 
            {
                u.Id,
                u.Username,
                u.Email,
                u.Role,
                Status = u.Status.ToString(),
                u.CreatedAt
            })
            .ToListAsync();
            
        var total = await _context.Users.CountAsync();
        return Ok(new { Items = users, Total = total });
    }

    [HttpPut("users/{id:guid}/toggle-ban")]
    public async Task<IActionResult> ToggleUserBan(Guid id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound();

        if (user.Role == Core.Enums.UserRole.Admin)
            return BadRequest(new { error = "Cannot ban an admin" });

        user.Status = user.Status == Core.Enums.UserStatus.Active 
            ? Core.Enums.UserStatus.Banned 
            : Core.Enums.UserStatus.Active;
            
        await _context.SaveChangesAsync();
        return Ok(new { message = "User status updated", status = user.Status.ToString() });
    }

    [HttpGet("podcasts")]
    public async Task<IActionResult> GetPodcasts([FromQuery] int page = 1, [FromQuery] int pageSize = 50)
    {
        var podcasts = await _context.Podcasts
            .Include(p => p.User)
            .OrderByDescending(p => p.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new 
            {
                p.Id,
                p.Title,
                Username = p.User.Username,
                Status = p.Status.ToString(),
                p.CreatedAt,
                p.ViewCount
            })
            .ToListAsync();
            
        var total = await _context.Podcasts.CountAsync();
        return Ok(new { Items = podcasts, Total = total });
    }

    [HttpDelete("podcasts/{id:guid}")]
    public async Task<IActionResult> DeletePodcast(Guid id)
    {
        var podcast = await _context.Podcasts.FindAsync(id);
        if (podcast == null) return NotFound();

        podcast.Status = Core.Enums.PodcastStatus.Deleted;
        await _context.SaveChangesAsync();
        
        return Ok(new { message = "Podcast deleted successfully" });
    }
}
