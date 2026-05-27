using PodCamp.Core.Entities;
using PodCamp.Core.Enums;

namespace PodCamp.Core.Interfaces;

public interface IPodcastService
{
    Task<PodcastListResult> GetPodcastsAsync(PodcastFilter filter);
    Task<PodcastDetailDto?> GetPodcastByIdAsync(Guid id, Guid? currentUserId = null);
    Task<PodcastDetailDto> CreatePodcastAsync(CreatePodcastRequest request, Guid userId);
    Task<bool> UpdatePodcastAsync(Guid id, UpdatePodcastRequest request, Guid userId);
    Task<bool> DeletePodcastAsync(Guid id, Guid userId);
    Task<bool> ToggleStatusAsync(Guid id, Guid userId, bool isAdmin);
    Task<bool> ToggleLikeAsync(Guid podcastId, Guid userId);
    Task<bool> ToggleBookmarkAsync(Guid podcastId, Guid userId);
    Task<PodcastListResult> GetBookmarksAsync(Guid userId, int page = 1, int pageSize = 20);
    Task<PodcastListResult> GetTrendingAsync(int page = 1, int pageSize = 20);
    Task<PodcastListResult> GetLatestAsync(int page = 1, int pageSize = 20);
    Task<PodcastListResult> GetUserPodcastsAsync(Guid userId, int page = 1, int pageSize = 20, bool includeHidden = false);
    Task<PodcastListResult> GetFeedAsync(Guid userId, int page = 1, int pageSize = 20);
    Task IncrementViewCountAsync(Guid podcastId);
    Task PopulateUserSpecificDataAsync(PodcastListResult result, Guid userId);
}

public class PodcastFilter
{
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
    public string? CategorySlug { get; set; }
    public string? Search { get; set; }
    public string SortBy { get; set; } = "latest"; // latest, popular, views
}

public class CreatePodcastRequest
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid CategoryId { get; set; }
    public string AudioUrl { get; set; } = string.Empty;
    public string? CoverImageUrl { get; set; }
    public int Duration { get; set; }
    public long FileSize { get; set; }
}

public class UpdatePodcastRequest
{
    public string? Title { get; set; }
    public string? Description { get; set; }
    public Guid? CategoryId { get; set; }
    public string? CoverImageUrl { get; set; }
}

public class PodcastDetailDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string AudioUrl { get; set; } = string.Empty;
    public string? CoverImageUrl { get; set; }
    public int Duration { get; set; }
    public long FileSize { get; set; }
    public string Status { get; set; } = string.Empty;
    public int ViewCount { get; set; }
    public int LikeCount { get; set; }
    public int CommentCount { get; set; }
    public bool IsLiked { get; set; }
    public bool IsBookmarked { get; set; }
    public DateTime CreatedAt { get; set; }
    public bool IsEdited { get; set; }
    public UserDto User { get; set; } = null!;
    public CategoryDto? Category { get; set; }
}

public class CategoryDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? IconUrl { get; set; }
    public int PodcastCount { get; set; }
}

public class PodcastListResult
{
    public List<PodcastDetailDto> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages => (int)Math.Ceiling((double)TotalCount / PageSize);
}
