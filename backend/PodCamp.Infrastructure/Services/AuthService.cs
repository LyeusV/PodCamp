using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using PodCamp.Core.Entities;
using PodCamp.Core.Interfaces;
using PodCamp.Infrastructure.Data;

namespace PodCamp.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;

    public AuthService(AppDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    public async Task<AuthResult> RegisterAsync(RegisterRequest request)
    {
        // Check if username or email already exists
        var existingUser = await _context.Users
            .FirstOrDefaultAsync(u => u.Username == request.Username || u.Email == request.Email);

        if (existingUser != null)
        {
            var field = existingUser.Username == request.Username ? "Username" : "Email";
            return new AuthResult { Success = false, Error = $"{field} already exists" };
        }

        var user = new User
        {
            Id = Guid.NewGuid(),
            FirstName = request.FirstName,
            LastName = request.LastName,
            Username = request.Username.ToLowerInvariant(),
            Email = request.Email.ToLowerInvariant(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password)
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        var accessToken = GenerateAccessToken(user);
        var refreshToken = GenerateRefreshToken();

        return new AuthResult
        {
            Success = true,
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            User = MapToDto(user)
        };
    }

    public async Task<AuthResult> LoginAsync(LoginRequest request)
    {
        var normalizedInput = request.EmailOrUsername.ToLowerInvariant();

        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Username == normalizedInput || u.Email == normalizedInput);

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            return new AuthResult { Success = false, Error = "Invalid credentials" };
        }

        if (user.Status == Core.Enums.UserStatus.Banned)
        {
            return new AuthResult { Success = false, Error = "Account is banned" };
        }

        var accessToken = GenerateAccessToken(user);
        var refreshToken = GenerateRefreshToken();

        return new AuthResult
        {
            Success = true,
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            User = MapToDto(user)
        };
    }

    public Task<AuthResult> RefreshTokenAsync(string refreshToken)
    {
        // In a production app, you'd validate the refresh token from a store
        // For now, we generate new tokens
        // TODO: Implement refresh token storage and validation
        return Task.FromResult(new AuthResult { Success = false, Error = "Invalid refresh token" });
    }

    public async Task<AuthResult> ChangePasswordAsync(int userId, string currentPassword, string newPassword)
    {
        var user = await _context.Users.FindAsync(userId);
        
        if (user == null)
            return new AuthResult { Success = false, Error = "User not found" };

        if (!BCrypt.Net.BCrypt.Verify(currentPassword, user.PasswordHash))
            return new AuthResult { Success = false, Error = "Current password is incorrect" };

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(newPassword);
        _context.Users.Update(user);
        await _context.SaveChangesAsync();

        return new AuthResult { Success = true, Message = "Password changed successfully" };
    }

    public async Task<AuthResult> ForgotPasswordAsync(string email)
    {
        // This is a stub implementation
        // In production, you would:
        // 1. Check if user exists
        // 2. Generate a password reset token
        // 3. Store it with expiration time
        // 4. Send email with reset link
        
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email.ToLowerInvariant());
        
        if (user == null)
        {
            // Don't reveal if email exists for security
            return new AuthResult { Success = true, Message = "If email exists, reset link has been sent" };
        }

        // TODO: Generate token, store in database, send via email
        return new AuthResult { Success = true, Message = "If email exists, reset link has been sent" };
    }

    public string GenerateAccessToken(User user)
    {
        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_configuration["Jwt:Secret"]!));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.Username),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role.ToString())
        };

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(
                int.Parse(_configuration["Jwt:ExpiryHours"] ?? "24")),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public string GenerateRefreshToken()
    {
        var randomNumber = new byte[64];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(randomNumber);
        return Convert.ToBase64String(randomNumber);
    }

    private static UserDto MapToDto(User user) => new()
    {
        Id = user.Id,
        FirstName = user.FirstName,
        LastName = user.LastName,
        Username = user.Username,
        Email = user.Email,
        AvatarUrl = user.AvatarUrl,
        Bio = user.Bio,
        Role = user.Role.ToString(),
        Language = user.Language,
        Theme = user.Theme,
        CreatedAt = user.CreatedAt
    };
}
