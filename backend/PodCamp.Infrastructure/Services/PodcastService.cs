using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Distributed;
using System.Text.Json;
using PodCamp.Core.Entities;
using PodCamp.Core.Enums;
using PodCamp.Core.Interfaces;
using PodCamp.Infrastructure.Data;

namespace PodCamp.Infrastructure.Services;

public class PodcastService : IPodcastService
{
    private readonly AppDbContext _context;
    private readonly IDistributedCache _cache;

    public PodcastService(AppDbContext context, IDistributedCache cache)
    {
        _context = context;
        _cache = cache;
    }

    private async Task InvalidatePublicCachesAsync()
    {
        // Simple invalidation: we could use a more sophisticated approach with keys
        // but for now, let's just clear the main entry points
        await _cache.RemoveAsync("trending_1_20");
        await _cache.RemoveAsync("latest_1_20");
        // We could also use Redis SCAN to find and remove all keys with a prefix if we had a direct Redis multiplexer
    }

    public async Task<PodcastListResult> GetPodcastsAsync(PodcastFilter filter)
    {
        var query = _context.Podcasts
            .Include(p => p.User)
            .Include(p => p.Category)
            .Include(p => p.Likes)
            .Include(p => p.Comments)
            .Where(p => p.Status == PodcastStatus.Active);

        // Category filter
        if (!string.IsNullOrEmpty(filter.CategorySlug))
        {
            query = query.Where(p => p.Category.Slug == filter.CategorySlug);
        }

        // Search filter
        if (!string.IsNullOrEmpty(filter.Search))
        {
            var searchLower = filter.Search.ToLower();
            query = query.Where(p =>
                p.Title.ToLower().Contains(searchLower) ||
                (p.Description != null && p.Description.ToLower().Contains(searchLower)) ||
                p.User.Username.ToLower().Contains(searchLower) ||
                p.User.FirstName.ToLower().Contains(searchLower) ||
                p.User.LastName.ToLower().Contains(searchLower) ||
                (p.User.FirstName + " " + p.User.LastName).ToLower().Contains(searchLower));
        }

        // Sort
        query = filter.SortBy switch
        {
            "popular" => query.OrderByDescending(p => p.Likes.Count),
            "views" => query.OrderByDescending(p => p.ViewCount),
            _ => query.OrderByDescending(p => p.CreatedAt)
        };

        var totalCount = await query.CountAsync();

        var items = await query
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync();

        return new PodcastListResult
        {
            Items = items.Select(p => MapToDetailDto(p)).ToList(),
            TotalCount = totalCount,
            Page = filter.Page,
            PageSize = filter.PageSize
        };
    }

    public async Task<PodcastDetailDto?> GetPodcastByIdAsync(Guid id, Guid? currentUserId = null)
    {
        var podcast = await _context.Podcasts
            .Include(p => p.User)
            .Include(p => p.Category)
            .Include(p => p.Likes)
            .Include(p => p.Comments)
            .Include(p => p.Comments)
            .FirstOrDefaultAsync(p => p.Id == id && p.Status != PodcastStatus.Deleted);

        if (podcast == null) return null;

        var dto = MapToDetailDto(podcast);
        if (currentUserId.HasValue)
        {
            dto.IsLiked = podcast.Likes.Any(l => l.UserId == currentUserId.Value);
        }
        return dto;
    }

    public async Task<PodcastDetailDto> CreatePodcastAsync(CreatePodcastRequest request, Guid userId)
    {
        var podcast = new Podcast
        {
            Id = Guid.NewGuid(),
            Title = request.Title,
            Description = request.Description,
            AudioUrl = request.AudioUrl,
            CoverImageUrl = request.CoverImageUrl,
            Duration = request.Duration,
            FileSize = request.FileSize,
            CategoryId = request.CategoryId,
            UserId = userId
        };

        _context.Podcasts.Add(podcast);
        await _context.SaveChangesAsync();
        await InvalidatePublicCachesAsync();

        // Reload with navigation properties
        return (await GetPodcastByIdAsync(podcast.Id))!;
    }

    public async Task<bool> UpdatePodcastAsync(Guid id, UpdatePodcastRequest request, Guid userId)
    {
        var podcast = await _context.Podcasts.FindAsync(id);
        if (podcast == null || podcast.UserId != userId) return false;

        if (request.Title != null) podcast.Title = request.Title;
        if (request.Description != null) podcast.Description = request.Description;
        if (request.CategoryId.HasValue) podcast.CategoryId = request.CategoryId.Value;
        if (request.CoverImageUrl != null) podcast.CoverImageUrl = request.CoverImageUrl;

        podcast.IsEdited = true;
        podcast.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        await InvalidatePublicCachesAsync();
        return true;
    }

    public async Task<bool> ToggleStatusAsync(Guid id, Guid userId, bool isAdmin)
    {
        var podcast = await _context.Podcasts.FindAsync(id);
        if (podcast == null) return false;
        if (podcast.UserId != userId && !isAdmin) return false;

        podcast.Status = podcast.Status == PodcastStatus.Active
            ? PodcastStatus.Hidden
            : PodcastStatus.Active;
        podcast.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        await InvalidatePublicCachesAsync();
        return true;
    }

    public async Task<bool> DeletePodcastAsync(Guid id, Guid userId)
    {
        var podcast = await _context.Podcasts.FindAsync(id);
        if (podcast == null || podcast.UserId != userId) return false;

        podcast.Status = PodcastStatus.Deleted;
        await _context.SaveChangesAsync();
        await InvalidatePublicCachesAsync();
        return true;
    }

    public async Task<bool> ToggleLikeAsync(Guid podcastId, Guid userId)
    {
        var existing = await _context.Likes
            .FirstOrDefaultAsync(l => l.PodcastId == podcastId && l.UserId == userId);

        if (existing != null)
        {
            _context.Likes.Remove(existing);
            await _context.SaveChangesAsync();
            await InvalidatePublicCachesAsync();
            return false; // Unliked
        }

        _context.Likes.Add(new Like
        {
            Id = Guid.NewGuid(),
            PodcastId = podcastId,
            UserId = userId
        });
        await _context.SaveChangesAsync();
        await InvalidatePublicCachesAsync();
        return true; // Liked
    }

    public async Task<bool> ToggleBookmarkAsync(Guid podcastId, Guid userId)
    {
        var existing = await _context.Bookmarks
            .FirstOrDefaultAsync(b => b.PodcastId == podcastId && b.UserId == userId);

        if (existing != null)
        {
            _context.Bookmarks.Remove(existing);
            await _context.SaveChangesAsync();
            return false;
        }

        _context.Bookmarks.Add(new Bookmark
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            PodcastId = podcastId
        });
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<PodcastListResult> GetBookmarksAsync(Guid userId, int page = 1, int pageSize = 20)
    {
        var query = _context.Bookmarks
            .Where(b => b.UserId == userId)
            .OrderByDescending(b => b.CreatedAt)
            .Select(b => b.Podcast)
            .Where(p => p.Status == PodcastStatus.Active);

        var totalCount = await query.CountAsync();
        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Include(p => p.User)
            .Include(p => p.Category)
            .Include(p => p.Likes)
            .Include(p => p.Comments)
            .Include(p => p.Comments)
            .Select(p => MapToDetailDto(p, userId))
            .ToListAsync();

        return new PodcastListResult
        {
            Items = items,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<PodcastListResult> GetTrendingAsync(int page = 1, int pageSize = 20)
    {
        var cacheKey = $"trending_{page}_{pageSize}";
        var cachedData = await _cache.GetStringAsync(cacheKey);

        if (!string.IsNullOrEmpty(cachedData))
        {
            return JsonSerializer.Deserialize<PodcastListResult>(cachedData)!;
        }

        // Trending = most likes in last 7 days + view count
        var sevenDaysAgo = DateTime.UtcNow.AddDays(-7);

        var query = _context.Podcasts
            .Include(p => p.User)
            .Include(p => p.Category)
            .Include(p => p.Likes)
            .Include(p => p.Comments)
            .Where(p => p.Status == PodcastStatus.Active)
            .OrderByDescending(p => p.Likes.Count(l => l.CreatedAt >= sevenDaysAgo))
            .ThenByDescending(p => p.ViewCount);

        var totalCount = await query.CountAsync();
        var items = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        var result = new PodcastListResult
        {
            Items = items.Select(p => MapToDetailDto(p, null)).ToList(),
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };

        await _cache.SetStringAsync(cacheKey, JsonSerializer.Serialize(result), new DistributedCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10)
        });

        return result;
    }

    public async Task<PodcastListResult> GetLatestAsync(int page = 1, int pageSize = 20)
    {
        var cacheKey = $"latest_{page}_{pageSize}";
        var cachedData = await _cache.GetStringAsync(cacheKey);

        if (!string.IsNullOrEmpty(cachedData))
        {
            return JsonSerializer.Deserialize<PodcastListResult>(cachedData)!;
        }

        var query = _context.Podcasts
            .Include(p => p.User)
            .Include(p => p.Category)
            .Include(p => p.Likes)
            .Include(p => p.Comments)
            .Where(p => p.Status == PodcastStatus.Active)
            .OrderByDescending(p => p.CreatedAt);

        var totalCount = await query.CountAsync();
        var items = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        var result = new PodcastListResult
        {
            Items = items.Select(p => MapToDetailDto(p, null)).ToList(),
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };

        await _cache.SetStringAsync(cacheKey, JsonSerializer.Serialize(result), new DistributedCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5)
        });

        return result;
    }

    public async Task<PodcastListResult> GetUserPodcastsAsync(Guid userId, int page = 1, int pageSize = 20, bool includeHidden = false)
    {
        var query = _context.Podcasts
            .Include(p => p.User)
            .Include(p => p.Category)
            .Include(p => p.Likes)
            .Include(p => p.Comments)
            .Where(p => p.UserId == userId && (p.Status == PodcastStatus.Active || (includeHidden && p.Status == PodcastStatus.Hidden)))
            .OrderByDescending(p => p.CreatedAt);

        var totalCount = await query.CountAsync();
        var items = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return new PodcastListResult
        {
            Items = items.Select(p => MapToDetailDto(p)).ToList(),
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<PodcastListResult> GetFeedAsync(Guid userId, int page = 1, int pageSize = 20)
    {
        // Feed = podcasts from users the current user follows
        var followingIds = await _context.Follows
            .Where(f => f.FollowerId == userId)
            .Select(f => f.FollowingId)
            .ToListAsync();

        var query = _context.Podcasts
            .Include(p => p.User)
            .Include(p => p.Category)
            .Include(p => p.Likes)
            .Include(p => p.Comments)
            .Where(p => followingIds.Contains(p.UserId) && p.Status == PodcastStatus.Active)
            .OrderByDescending(p => p.CreatedAt);

        var totalCount = await query.CountAsync();
        var items = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return new PodcastListResult
        {
            Items = items.Select(p => MapToDetailDto(p)).ToList(),
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task IncrementViewCountAsync(Guid podcastId)
    {
        await _context.Podcasts
            .Where(p => p.Id == podcastId)
            .ExecuteUpdateAsync(s => s.SetProperty(p => p.ViewCount, p => p.ViewCount + 1));
    }

    public async Task PopulateUserSpecificDataAsync(PodcastListResult result, Guid userId)
    {
        if (result.Items == null || !result.Items.Any()) return;

        var podcastIds = result.Items.Select(i => i.Id).ToList();
        
        var userLikes = await _context.Likes
            .Where(l => l.UserId == userId && podcastIds.Contains(l.PodcastId))
            .Select(l => l.PodcastId)
            .ToListAsync();
            
        var userBookmarks = await _context.Bookmarks
            .Where(b => b.UserId == userId && podcastIds.Contains(b.PodcastId))
            .Select(b => b.PodcastId)
            .ToListAsync();

        foreach (var item in result.Items)
        {
            item.IsLiked = userLikes.Contains(item.Id);
            item.IsBookmarked = userBookmarks.Contains(item.Id);
        }
    }

    private static PodcastDetailDto MapToDetailDto(Podcast p, Guid? userId = null) => new()
    {
        Id = p.Id,
        Title = p.Title,
        Description = p.Description,
        AudioUrl = p.AudioUrl,
        CoverImageUrl = p.CoverImageUrl,
        Duration = p.Duration,
        FileSize = p.FileSize,
        Status = p.Status.ToString(),
        ViewCount = p.ViewCount,
        LikeCount = p.Likes?.Count ?? 0,
        CommentCount = p.Comments?.Count ?? 0,
        IsLiked = userId.HasValue && p.Likes != null && p.Likes.Any(l => l.UserId == userId.Value),
        IsBookmarked = userId.HasValue && p.Bookmarks != null && p.Bookmarks.Any(b => b.UserId == userId.Value),
        CreatedAt = p.CreatedAt,
        IsEdited = p.IsEdited,
        User = new UserDto
        {
            Id = p.User.Id,
            FirstName = p.User.FirstName,
            LastName = p.User.LastName,
            Username = p.User.Username,
            Email = p.User.Email,
            AvatarUrl = p.User.AvatarUrl,
            Role = p.User.Role.ToString(),
            Language = p.User.Language,
            Theme = p.User.Theme,
            CreatedAt = p.User.CreatedAt
        },
        Category = p.Category != null ? new CategoryDto
        {
            Id = p.Category.Id,
            Name = p.Category.Name,
            Slug = p.Category.Slug,
            Description = p.Category.Description,
            IconUrl = p.Category.IconUrl
        } : null
    };
}
