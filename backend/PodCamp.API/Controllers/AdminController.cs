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
    public async Task<IActionResult> GetRecentUsers()
    {
        var users = await _context.Users
            .OrderByDescending(u => u.CreatedAt)
            .Take(10)
            .Select(u => new 
            {
                u.Id,
                u.Username,
                u.Email,
                u.Role,
                u.Status,
                u.CreatedAt
            })
            .ToListAsync();
            
        return Ok(users);
    }
}
