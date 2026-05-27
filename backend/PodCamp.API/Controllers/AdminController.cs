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

    // ─── User Management ───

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

    // ─── Podcast Management ───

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

    // ─── Category Management ───

    [HttpGet("categories")]
    public async Task<IActionResult> GetCategories()
    {
        var categories = await _context.Categories
            .Include(c => c.Podcasts)
            .OrderBy(c => c.Name)
            .Select(c => new 
            {
                c.Id,
                c.Name,
                c.Slug,
                c.Description,
                c.IconUrl,
                PodcastCount = c.Podcasts.Count(p => p.Status == Core.Enums.PodcastStatus.Active),
                c.CreatedAt
            })
            .ToListAsync();
        return Ok(categories);
    }

    [HttpPost("categories")]
    public async Task<IActionResult> CreateCategory([FromBody] AdminCategoryRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
            return BadRequest(new { error = "Category name is required" });

        var slug = GenerateSlug(request.Name);

        var category = new Core.Entities.Category
        {
            Id = Guid.NewGuid(),
            Name = request.Name.Trim(),
            Slug = slug,
            Description = request.Description?.Trim(),
            IconUrl = request.IconUrl?.Trim()
        };

        _context.Categories.Add(category);
        await _context.SaveChangesAsync();
        return Ok(new { category.Id, category.Name, category.Slug, message = "Category created" });
    }

    [HttpPut("categories/{id:guid}")]
    public async Task<IActionResult> UpdateCategory(Guid id, [FromBody] AdminCategoryRequest request)
    {
        var category = await _context.Categories.FindAsync(id);
        if (category == null) return NotFound();

        if (!string.IsNullOrWhiteSpace(request.Name))
        {
            category.Name = request.Name.Trim();
            category.Slug = GenerateSlug(request.Name);
        }
        if (request.Description != null) category.Description = request.Description.Trim();
        if (request.IconUrl != null) category.IconUrl = request.IconUrl.Trim();

        await _context.SaveChangesAsync();
        return Ok(new { message = "Category updated" });
    }

    [HttpDelete("categories/{id:guid}")]
    public async Task<IActionResult> DeleteCategory(Guid id)
    {
        var category = await _context.Categories
            .Include(c => c.Podcasts)
            .FirstOrDefaultAsync(c => c.Id == id);
        if (category == null) return NotFound();

        // Set podcasts to uncategorized (null)
        foreach (var podcast in category.Podcasts)
        {
            podcast.CategoryId = null;
        }

        _context.Categories.Remove(category);
        await _context.SaveChangesAsync();
        return Ok(new { message = "Category deleted, podcasts uncategorized" });
    }

    // ─── Comment Management ───

    [HttpGet("comments")]
    public async Task<IActionResult> GetComments([FromQuery] int page = 1, [FromQuery] int pageSize = 50)
    {
        var query = _context.Comments
            .Include(c => c.User)
            .Include(c => c.Podcast)
            .Where(c => c.Podcast.Status != Core.Enums.PodcastStatus.Deleted);

        var comments = await query
            .OrderByDescending(c => c.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(c => new
            {
                c.Id,
                Content = c.Content.Length > 100 ? c.Content.Substring(0, 100) + "..." : c.Content,
                Username = c.User.Username,
                PodcastTitle = c.Podcast.Title,
                c.CreatedAt
            })
            .ToListAsync();

        var total = await query.CountAsync();
        return Ok(new { Items = comments, Total = total });
    }

    [HttpDelete("comments/{id:guid}")]
    public async Task<IActionResult> DeleteComment(Guid id)
    {
        var comment = await _context.Comments
            .Include(c => c.Replies)
            .FirstOrDefaultAsync(c => c.Id == id);
        if (comment == null) return NotFound();

        _context.Comments.RemoveRange(comment.Replies);
        _context.Comments.Remove(comment);
        await _context.SaveChangesAsync();
        return Ok(new { message = "Comment deleted" });
    }

    // ─── Helpers ───

    private static string GenerateSlug(string name)
    {
        return name.ToLower().Trim()
            .Replace(" ", "-")
            .Replace("ı", "i").Replace("ğ", "g").Replace("ü", "u")
            .Replace("ş", "s").Replace("ö", "o").Replace("ç", "c")
            .Replace("İ", "i").Replace("Ğ", "g").Replace("Ü", "u")
            .Replace("Ş", "s").Replace("Ö", "o").Replace("Ç", "c");
    }
}

public class AdminCategoryRequest
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public string? IconUrl { get; set; }
}
