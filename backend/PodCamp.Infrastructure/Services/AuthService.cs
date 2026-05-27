using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Logging;
using PodCamp.Core.Entities;
using PodCamp.Core.Interfaces;
using PodCamp.Infrastructure.Data;

namespace PodCamp.Infrastructure.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;
    private readonly Microsoft.Extensions.Caching.Distributed.IDistributedCache _cache;
    private readonly ILogger<AuthService> _logger;

    public AuthService(AppDbContext context, IConfiguration configuration, Microsoft.Extensions.Caching.Distributed.IDistributedCache cache, ILogger<AuthService> logger)
    {
        _context = context;
        _configuration = configuration;
        _cache = cache;
        _logger = logger;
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

    public async Task<AuthResult> ChangePasswordAsync(Guid userId, string currentPassword, string newPassword)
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
        var normalized = email.ToLowerInvariant();
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == normalized);

        if (user == null)
        {
            _logger?.LogInformation("ForgotPassword requested for non-existing email: {Email}", normalized);
            return new AuthResult { Success = false, Error = "No such email found" };
        }

        // Generate 6-digit code
        var rnd = new Random();
        var code = rnd.Next(0, 1000000).ToString("D6");

        // Store in Redis cache with 15 minutes expiration
        var cacheKey = $"pwdreset:{normalized}";
        var options = new Microsoft.Extensions.Caching.Distributed.DistributedCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(15)
        };

        try
        {
            await _cache.SetStringAsync(cacheKey, code, options);
        }
        catch (Exception ex)
        {
            var msg = ex.Message + (ex.InnerException != null ? " | " + ex.InnerException.Message : "");
            _logger?.LogError(ex, "Redis cache error when setting reset code for {Email}", normalized);
            return new AuthResult { Success = false, Error = "Cache error: " + msg };
        }

        // Send email with code (if SMTP configured)
        try
        {
            var smtpHost = _configuration["Smtp:Host"];
            if (!string.IsNullOrEmpty(smtpHost))
            {
                var portStr = _configuration["Smtp:Port"];
                var smtpPort = string.IsNullOrEmpty(portStr) ? 25 : int.Parse(portStr);
                var from = _configuration["Smtp:From"] ?? "noreply@podcamp.local";
                using var client = new System.Net.Mail.SmtpClient(smtpHost, smtpPort);
                var usercfg = _configuration["Smtp:User"];
                var passcfg = _configuration["Smtp:Pass"];
                if (!string.IsNullOrEmpty(usercfg))
                {
                    client.Credentials = new System.Net.NetworkCredential(usercfg, passcfg);
                    client.EnableSsl = bool.Parse(string.IsNullOrEmpty(_configuration["Smtp:UseSsl"]) ? "false" : _configuration["Smtp:UseSsl"]!);
                }

                var mail = new System.Net.Mail.MailMessage(from, user.Email)
                {
                    Subject = "PodCamp - Şifre Sıfırlama Kodu",
                    Body = $"Şifre sıfırlama kodunuz: {code}\nBu kod 15 dakika geçerlidir.",
                };
                await client.SendMailAsync(mail);
                _logger?.LogInformation("Reset code email sent to {Email}", normalized);
            }
            else
            {
                _logger?.LogInformation("SMTP not configured, reset code for {Email} is: {Code}", normalized, code);
            }
        }
        catch (Exception ex)
        {
            _logger?.LogError(ex, "Failed to send reset code email to {Email}", normalized);
            // still return success to avoid revealing info
        }

        return new AuthResult { Success = true, Message = "Reset code has been sent" };
    }

    public async Task<AuthResult> VerifyResetCodeAsync(string email, string code)
    {
        var normalized = email.ToLowerInvariant();
        var cacheKey = $"pwdreset:{normalized}";
        try
        {
            var stored = await _cache.GetStringAsync(cacheKey);
            if (stored == null) return new AuthResult { Success = false, Error = "Code expired or not found" };
            if (stored != code) return new AuthResult { Success = false, Error = "Invalid code" };
            return new AuthResult { Success = true, Message = "Code verified" };
        }
        catch (Exception)
        {
            return new AuthResult { Success = false, Error = "Sunucu bağlantı hatası (Cache). Lütfen yöneticinizle iletişime geçin." };
        }
    }

    public async Task<AuthResult> ResetPasswordWithCodeAsync(string email, string code, string newPassword)
    {
        var normalized = email.ToLowerInvariant();
        var cacheKey = $"pwdreset:{normalized}";
        string? stored;
        try
        {
            stored = await _cache.GetStringAsync(cacheKey);
        }
        catch (Exception)
        {
            return new AuthResult { Success = false, Error = "Sunucu bağlantı hatası (Cache). Lütfen yöneticinizle iletişime geçin." };
        }
        if (stored == null) return new AuthResult { Success = false, Error = "Code expired or not found" };
        if (stored != code) return new AuthResult { Success = false, Error = "Invalid code" };

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == normalized);
        if (user == null) return new AuthResult { Success = false, Error = "User not found" };

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(newPassword);
        _context.Users.Update(user);
        await _context.SaveChangesAsync();

        // remove code
        try { await _cache.RemoveAsync(cacheKey); } catch (Exception) { /* ignore */ }

        return new AuthResult { Success = true, Message = "Password reset successfully" };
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
