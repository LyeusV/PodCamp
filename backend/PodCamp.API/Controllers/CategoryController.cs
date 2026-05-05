using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PodCamp.Core.Interfaces;
using PodCamp.Infrastructure.Data;

namespace PodCamp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoryController : ControllerBase
{
    private readonly AppDbContext _context;

    public CategoryController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetCategories()
    {
        var categories = await _context.Categories
            .Include(c => c.Podcasts)
            .Select(c => new CategoryDto
            {
                Id = c.Id,
                Name = c.Name,
                Slug = c.Slug,
                Description = c.Description,
                IconUrl = c.IconUrl,
                PodcastCount = c.Podcasts.Count(p => p.Status == Core.Enums.PodcastStatus.Active)
            })
            .OrderBy(c => c.Name)
            .ToListAsync();

        return Ok(categories);
    }

    [HttpGet("{slug}")]
    public async Task<IActionResult> GetCategory(string slug)
    {
        var category = await _context.Categories
            .Include(c => c.Podcasts)
            .FirstOrDefaultAsync(c => c.Slug == slug);

        if (category == null)
            return NotFound(new { error = "Category not found" });

        return Ok(new CategoryDto
        {
            Id = category.Id,
            Name = category.Name,
            Slug = category.Slug,
            Description = category.Description,
            IconUrl = category.IconUrl,
            PodcastCount = category.Podcasts.Count(p => p.Status == Core.Enums.PodcastStatus.Active)
        });
    }
}
