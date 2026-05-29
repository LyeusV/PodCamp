using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PodCamp.Core.Interfaces;

namespace PodCamp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PodcastController : ControllerBase
{
    private readonly IPodcastService _podcastService;
    private readonly IStorageService _storageService;

    public PodcastController(IPodcastService podcastService, IStorageService storageService)
    {
        _podcastService = podcastService;
        _storageService = storageService;
    }

    private Guid? GetCurrentUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier);
        return claim != null ? Guid.Parse(claim.Value) : null;
    }

    [HttpGet]
    public async Task<IActionResult> GetPodcasts(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? category = null,
        [FromQuery] string? search = null,
        [FromQuery] string sortBy = "latest")
    {
        var filter = new PodcastFilter
        {
            Page = page,
            PageSize = Math.Min(pageSize, 50),
            CategorySlug = category,
            Search = search,
            SortBy = sortBy
        };
        var result = await _podcastService.GetPodcastsAsync(filter);
        var userId = GetCurrentUserId();
        if (userId.HasValue)
        {
            await _podcastService.PopulateUserSpecificDataAsync(result, userId.Value);
        }
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetPodcast(Guid id)
    {
        var userId = GetCurrentUserId();
        var podcast = await _podcastService.GetPodcastByIdAsync(id, userId);
        if (podcast == null)
            return NotFound(new { error = "Podcast not found" });

        if (podcast.Status == "Hidden" && podcast.User.Id != userId && !User.IsInRole("Admin"))
            return NotFound(new { error = "Podcast not found" });

        // Increment view count (fire and forget)
        _ = _podcastService.IncrementViewCountAsync(id);

        return Ok(podcast);
    }

    [Authorize]
    [HttpPost]
    [RequestSizeLimit(157_286_400)] // 150MB
    public async Task<IActionResult> CreatePodcast([FromForm] CreatePodcastFormRequest request)
    {
        var userId = GetCurrentUserId()!.Value;

        if (request.AudioFile == null || request.AudioFile.Length == 0)
            return BadRequest(new { error = "Audio file is required" });

        // Validate file type
        var allowedExtensions = new[] { ".mp3", ".wav", ".ogg" };
        var extension = Path.GetExtension(request.AudioFile.FileName).ToLower();
        if (!allowedExtensions.Contains(extension))
            return BadRequest(new { error = "Only mp3, wav, and ogg files are allowed" });

        // Validate file size (150MB)
        if (request.AudioFile.Length > 157_286_400)
            return BadRequest(new { error = "File size exceeds 150MB limit" });

        // Upload audio to MinIO
        using var audioStream = request.AudioFile.OpenReadStream();
        var audioUrl = await _storageService.UploadFileAsync(
            audioStream,
            request.AudioFile.FileName,
            request.AudioFile.ContentType,
            "podcasts"
        );

        // Upload cover image if provided
        string? coverImageUrl = null;
        if (request.CoverImage != null && request.CoverImage.Length > 0)
        {
            using var coverStream = request.CoverImage.OpenReadStream();
            coverImageUrl = await _storageService.UploadFileAsync(
                coverStream,
                request.CoverImage.FileName,
                request.CoverImage.ContentType,
                "covers"
            );
        }

        var createRequest = new CreatePodcastRequest
        {
            Title = request.Title,
            Description = request.Description,
            CategoryId = request.CategoryId,
            AudioUrl = audioUrl,
            CoverImageUrl = coverImageUrl,
            Duration = request.Duration,
            FileSize = request.AudioFile.Length
        };

        var podcast = await _podcastService.CreatePodcastAsync(createRequest, userId);
        return CreatedAtAction(nameof(GetPodcast), new { id = podcast.Id }, podcast);
    }

    [Authorize]
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdatePodcast(Guid id, [FromForm] UpdatePodcastFormRequest request)
    {
        var userId = GetCurrentUserId()!.Value;
        
        string? coverImageUrl = null;
        if (request.CoverImage != null && request.CoverImage.Length > 0)
        {
            using var coverStream = request.CoverImage.OpenReadStream();
            coverImageUrl = await _storageService.UploadFileAsync(
                coverStream,
                request.CoverImage.FileName,
                request.CoverImage.ContentType,
                "covers"
            );
        }

        var updateReq = new UpdatePodcastRequest
        {
            Title = request.Title,
            Description = request.Description,
            CategoryId = request.CategoryId,
            CoverImageUrl = coverImageUrl
        };

        var success = await _podcastService.UpdatePodcastAsync(id, updateReq, userId);
        if (!success)
            return NotFound(new { error = "Podcast not found or you don't have permission" });
        return Ok(new { message = "Podcast updated" });
    }

    [Authorize]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeletePodcast(Guid id)
    {
        var userId = GetCurrentUserId()!.Value;
        var success = await _podcastService.DeletePodcastAsync(id, userId);
        if (!success)
            return NotFound(new { error = "Podcast not found or you don't have permission" });
        return Ok(new { message = "Podcast deleted" });
    }

    [Authorize]
    [HttpPut("{id:guid}/toggle-status")]
    public async Task<IActionResult> ToggleStatus(Guid id)
    {
        var userId = GetCurrentUserId()!.Value;
        var isAdmin = User.IsInRole("Admin");
        var success = await _podcastService.ToggleStatusAsync(id, userId, isAdmin);
        if (!success)
            return NotFound(new { error = "Podcast not found or you don't have permission" });
        return Ok(new { message = "Status toggled" });
    }

    [Authorize]
    [HttpPost("{id:guid}/like")]
    public async Task<IActionResult> ToggleLike(Guid id)
    {
        var userId = GetCurrentUserId()!.Value;
        var isLiked = await _podcastService.ToggleLikeAsync(id, userId);
        return Ok(new { isLiked });
    }

    [Authorize]
    [HttpPost("{id:guid}/bookmark")]
    public async Task<IActionResult> ToggleBookmark(Guid id)
    {
        var userId = GetCurrentUserId()!.Value;
        var isBookmarked = await _podcastService.ToggleBookmarkAsync(id, userId);
        return Ok(new { isBookmarked });
    }

    [Authorize]
    [HttpGet("bookmarks")]
    public async Task<IActionResult> GetBookmarks([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var userId = GetCurrentUserId()!.Value;
        var result = await _podcastService.GetBookmarksAsync(userId, page, Math.Min(pageSize, 50));
        return Ok(result);
    }

    [HttpGet("trending")]
    public async Task<IActionResult> GetTrending([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var result = await _podcastService.GetTrendingAsync(page, Math.Min(pageSize, 50));
        var userId = GetCurrentUserId();
        if (userId.HasValue)
        {
            await _podcastService.PopulateUserSpecificDataAsync(result, userId.Value);
        }
        return Ok(result);
    }

    [HttpGet("latest")]
    public async Task<IActionResult> GetLatest([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var result = await _podcastService.GetLatestAsync(page, Math.Min(pageSize, 50));
        var userId = GetCurrentUserId();
        if (userId.HasValue)
        {
            await _podcastService.PopulateUserSpecificDataAsync(result, userId.Value);
        }
        return Ok(result);
    }

    [Authorize]
    [HttpGet("feed")]
    public async Task<IActionResult> GetFeed([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var userId = GetCurrentUserId()!.Value;
        var result = await _podcastService.GetFeedAsync(userId, page, Math.Min(pageSize, 50));
        return Ok(result);
    }
}

public class CreatePodcastFormRequest
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid CategoryId { get; set; }
    public int Duration { get; set; }
    public IFormFile AudioFile { get; set; } = null!;
    public IFormFile? CoverImage { get; set; }
}

public class UpdatePodcastFormRequest
{
    public string? Title { get; set; }
    public string? Description { get; set; }
    public Guid? CategoryId { get; set; }
    public IFormFile? CoverImage { get; set; }
}
