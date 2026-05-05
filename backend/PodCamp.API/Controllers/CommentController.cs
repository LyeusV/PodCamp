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
        var comments = await _context.Comments
            .Where(c => c.PodcastId == podcastId && c.ParentId == null)
            .Include(c => c.User)
            .Include(c => c.Replies)
                .ThenInclude(r => r.User)
            .OrderByDescending(c => c.CreatedAt)
            .Select(c => new
            {
                c.Id,
                c.Content,
                c.CreatedAt,
                c.UpdatedAt,
                User = new { c.User.Id, c.User.FirstName, c.User.LastName, c.User.Username, c.User.AvatarUrl },
                Replies = c.Replies
                    .OrderBy(r => r.CreatedAt)
                    .Select(r => new
                    {
                        r.Id,
                        r.Content,
                        r.CreatedAt,
                        r.UpdatedAt,
                        r.ParentId,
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
        await _context.SaveChangesAsync();

        return Ok(new { message = "Comment updated" });
    }

    [Authorize]
    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteComment(Guid id)
    {
        var userId = GetCurrentUserId()!.Value;
        var comment = await _context.Comments
            .Include(c => c.Replies)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (comment == null || comment.UserId != userId)
            return NotFound(new { error = "Comment not found" });

        // Delete all replies first
        _context.Comments.RemoveRange(comment.Replies);
        _context.Comments.Remove(comment);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Comment deleted" });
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
