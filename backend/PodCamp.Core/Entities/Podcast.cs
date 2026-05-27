using PodCamp.Core.Enums;

namespace PodCamp.Core.Entities;

public class Podcast
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string AudioUrl { get; set; } = string.Empty;
    public string? CoverImageUrl { get; set; }
    public int Duration { get; set; } // seconds
    public long FileSize { get; set; } // bytes
    public Guid? CategoryId { get; set; }
    public Guid UserId { get; set; }
    public PodcastStatus Status { get; set; } = PodcastStatus.Active;
    public int ViewCount { get; set; } = 0;
    public bool IsEdited { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public User User { get; set; } = null!;
    public Category? Category { get; set; }
    public ICollection<Like> Likes { get; set; } = new List<Like>();
    public ICollection<Comment> Comments { get; set; } = new List<Comment>();
    public ICollection<Bookmark> Bookmarks { get; set; } = new List<Bookmark>();
}
