using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PodCamp.Core.Interfaces;
using PodCamp.Infrastructure.Data;

namespace PodCamp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CommentController : ControllerBase
{
    private readonly AppDbContext _context;

    public CommentController(AppDbContext context)
    {
        _context = context;
    }

    private Guid? GetCurrentUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier);
        return claim != null ? Guid.Parse(claim.Value) : null;
    }

    [HttpGet("podcast/{podcastId:guid}")]
    public async Task<IActionResult> GetComments(Guid podcastId)
    {
        var currentUserId = GetCurrentUserId();

        var comments = await _context.Comments
            .Where(c => c.PodcastId == podcastId && c.ParentId == null)
            .Include(c => c.User)
            .Include(c => c.Likes)
            .Include(c => c.Replies)
                .ThenInclude(r => r.User)
            .Include(c => c.Replies)
                .ThenInclude(r => r.Likes)
            .OrderByDescending(c => c.CreatedAt)
            .Select(c => new
            {
                c.Id,
                c.Content,
                c.CreatedAt,
                c.UpdatedAt,
                c.IsEdited,
                LikeCount = c.Likes.Count,
                IsLiked = currentUserId.HasValue && c.Likes.Any(l => l.UserId == currentUserId.Value),
                User = new { c.User.Id, c.User.FirstName, c.User.LastName, c.User.Username, c.User.AvatarUrl },
                Replies = c.Replies
                    .OrderBy(r => r.CreatedAt)
                    .Select(r => new
                    {
                        r.Id,
                        r.Content,
                        r.CreatedAt,
                        r.UpdatedAt,
                        r.IsEdited,
                        r.ParentId,
                        LikeCount = r.Likes.Count,
                        IsLiked = currentUserId.HasValue && r.Likes.Any(l => l.UserId == currentUserId.Value),
                        User = new { r.User.Id, r.User.FirstName, r.User.LastName, r.User.Username, r.User.AvatarUrl }
                    })
            })
            .ToListAsync();

        return Ok(comments);
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> CreateComment([FromBody] CreateCommentRequest request)
    {
        var userId = GetCurrentUserId()!.Value;

        if (string.IsNullOrWhiteSpace(request.Content))
            return BadRequest(new { error = "Comment content is required" });

        if (request.Content.Length > 1000)
            return BadRequest(new { error = "Comment is too long (max 1000 characters)" });

        var comment = new Core.Entities.Comment
        {
            Id = Guid.NewGuid(),
            Content = request.Content.Trim(),
            UserId = userId,
            PodcastId = request.PodcastId,
            ParentId = request.ParentId
        };

        _context.Comments.Add(comment);
        await _context.SaveChangesAsync();

        // Reload with user info
        await _context.Entry(comment).Reference(c => c.User).LoadAsync();

        return CreatedAtAction(nameof(GetComments), new { podcastId = comment.PodcastId }, new
        {
            comment.Id,
            comment.Content,
            comment.CreatedAt,
            comment.ParentId,
            comment.IsEdited,
            LikeCount = 0,
            IsLiked = false,
            User = new { comment.User.Id, comment.User.FirstName, comment.User.LastName, comment.User.Username, comment.User.AvatarUrl }
        });
    }

    [Authorize]
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> UpdateComment(Guid id, [FromBody] UpdateCommentRequest request)
    {
        var userId = GetCurrentUserId()!.Value;
        var comment = await _context.Comments.FindAsync(id);

        if (comment == null || comment.UserId != userId)
            return NotFound(new { error = "Comment not found" });

        comment.Content = request.Content.Trim();
        comment.IsEdited = true;
        comment.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return Ok(new { message = "Comment updated", isEdited = true });
    }

    [Authorize]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteComment(Guid id)
    {
        var userId = GetCurrentUserId()!.Value;
        var comment = await _context.Comments
            .Include(c => c.Replies)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (comment == null)
            return NotFound(new { error = "Comment not found" });

        // Allow owner or admin to delete
        var isAdmin = User.IsInRole("Admin");
        if (comment.UserId != userId && !isAdmin)
            return Forbid();

        // Delete all replies first
        _context.Comments.RemoveRange(comment.Replies);
        _context.Comments.Remove(comment);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Comment deleted" });
    }

    [Authorize]
    [HttpPost("{id:guid}/like")]
    public async Task<IActionResult> ToggleCommentLike(Guid id)
    {
        var userId = GetCurrentUserId()!.Value;
        var comment = await _context.Comments.FindAsync(id);
        if (comment == null) return NotFound();

        var existing = await _context.CommentLikes
            .FirstOrDefaultAsync(cl => cl.CommentId == id && cl.UserId == userId);

        if (existing != null)
        {
            _context.CommentLikes.Remove(existing);
            await _context.SaveChangesAsync();
            var unlikeCount = await _context.CommentLikes.CountAsync(cl => cl.CommentId == id);
            return Ok(new { isLiked = false, likeCount = unlikeCount });
        }

        _context.CommentLikes.Add(new Core.Entities.CommentLike
        {
            Id = Guid.NewGuid(),
            CommentId = id,
            UserId = userId
        });
        await _context.SaveChangesAsync();
        var likeCount = await _context.CommentLikes.CountAsync(cl => cl.CommentId == id);
        return Ok(new { isLiked = true, likeCount });
    }
}

public class CreateCommentRequest
{
    public string Content { get; set; } = string.Empty;
    public Guid PodcastId { get; set; }
    public Guid? ParentId { get; set; }
}

public class UpdateCommentRequest
{
    public string Content { get; set; } = string.Empty;
}
