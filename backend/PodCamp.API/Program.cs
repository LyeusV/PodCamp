using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using PodCamp.Core.Interfaces;
using PodCamp.Infrastructure.Data;
using PodCamp.Infrastructure.Services;

var builder = WebApplication.CreateBuilder(args);

// Database
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// Services
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IPodcastService, PodcastService>();
builder.Services.AddSingleton<IStorageService, StorageService>();

// Caching
builder.Services.AddStackExchangeRedisCache(options =>
{
    var connString = builder.Configuration["Redis:ConnectionString"];
    if (!string.IsNullOrEmpty(connString) && !connString.Contains("abortConnect"))
    {
        connString += ",abortConnect=false";
    }
    options.Configuration = connString;
    options.InstanceName = "PodCamp_";
});

// JWT Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Secret"]!))
        };
    });

builder.Services.AddAuthorization();

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(
                builder.Configuration.GetSection("Cors:Origins").Get<string[]>()
                ?? new[] { "http://localhost:3000" })
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

// Controllers
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// File upload size limit (150MB)
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 157_286_400; // 150MB
});

var app = builder.Build();

// Apply migrations on startup
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.Migrate();

    // Seed categories
    if (!db.Categories.Any())
    {
        var categories = new[]
        {
            new PodCamp.Core.Entities.Category { Id = Guid.NewGuid(), Name = "Teknoloji", Slug = "teknoloji", Description = "Teknoloji ve yazılım" },
            new PodCamp.Core.Entities.Category { Id = Guid.NewGuid(), Name = "Bilim", Slug = "bilim", Description = "Bilim ve keşif" },
            new PodCamp.Core.Entities.Category { Id = Guid.NewGuid(), Name = "Tarih", Slug = "tarih", Description = "Tarih ve toplum" },
            new PodCamp.Core.Entities.Category { Id = Guid.NewGuid(), Name = "Spor", Slug = "spor", Description = "Spor ve fitness" },
            new PodCamp.Core.Entities.Category { Id = Guid.NewGuid(), Name = "Müzik", Slug = "muzik", Description = "Müzik ve sanat" },
            new PodCamp.Core.Entities.Category { Id = Guid.NewGuid(), Name = "Sanat", Slug = "sanat", Description = "Sanat ve kültür" },
            new PodCamp.Core.Entities.Category { Id = Guid.NewGuid(), Name = "Eğitim", Slug = "egitim", Description = "Eğitim ve kişisel gelişim" },
            new PodCamp.Core.Entities.Category { Id = Guid.NewGuid(), Name = "Sohbet", Slug = "sohbet", Description = "Günlük sohbet ve röportajlar" },
            new PodCamp.Core.Entities.Category { Id = Guid.NewGuid(), Name = "Ekonomi", Slug = "ekonomi", Description = "Ekonomi ve finans" },
            new PodCamp.Core.Entities.Category { Id = Guid.NewGuid(), Name = "Sağlık", Slug = "saglik", Description = "Sağlık ve yaşam" },
        };
        db.Categories.AddRange(categories);
        db.SaveChanges();
    }
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
