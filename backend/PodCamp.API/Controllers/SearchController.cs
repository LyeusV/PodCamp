using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PodCamp.Core.Interfaces;
using PodCamp.Infrastructure.Data;

namespace PodCamp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SearchController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IPodcastService _podcastService;

    public SearchController(AppDbContext context, IPodcastService podcastService)
    {
        _context = context;
        _podcastService = podcastService;
    }

    [HttpGet]
    public async Task<IActionResult> Search(
        [FromQuery] string q = "",
        [FromQuery] string type = "all",
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        if (string.IsNullOrWhiteSpace(q))
            return Ok(new { users = Array.Empty<object>(), podcasts = new PodcastListResult() });

        var searchLower = q.ToLower().Trim();
        object? users = null;
        PodcastListResult? podcasts = null;

        // Search users
        if (type == "all" || type == "users")
        {
            users = await _context.Users
                .Where(u => u.Status == Core.Enums.UserStatus.Active &&
                    (u.Username.ToLower().Contains(searchLower) ||
                     u.FirstName.ToLower().Contains(searchLower) ||
                     u.LastName.ToLower().Contains(searchLower) ||
                     (u.FirstName + " " + u.LastName).ToLower().Contains(searchLower)))
                .Take(pageSize)
                .Select(u => new
                {
                    u.Id,
                    u.FirstName,
                    u.LastName,
                    u.Username,
                    u.AvatarUrl,
                    u.Bio,
                    PodcastCount = u.Podcasts.Count(p => p.Status == Core.Enums.PodcastStatus.Active)
                })
                .ToListAsync();
        }

        // Search podcasts
        if (type == "all" || type == "podcasts")
        {
            podcasts = await _podcastService.GetPodcastsAsync(new PodcastFilter
            {
                Page = page,
                PageSize = pageSize,
                Search = q
            });
        }

        return Ok(new { users, podcasts });
    }
}
