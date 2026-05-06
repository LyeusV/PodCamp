# PodCamp - Podcast Paylaşım Platformu

Podcast yükleme, paylaşma ve keşfetme üzerine kurulu bir sosyal medya platformu. Üniversite kampüsünden başlayıp globale açılacak şekilde ölçeklenebilir mimari ile tasarlanacak.

---

## Kesinleşen Kararlar

| Karar | Seçim |
|-------|-------|
| **Backend** | .NET 8 (ASP.NET Core Web API) + C# |
| **Frontend** | Next.js 14+ (App Router) + TypeScript |
| **Veritabanı** | PostgreSQL |
| **ORM** | Entity Framework Core |
| **Dosya Depolama** | MinIO (Home Server) |
| **Önbellek** | Redis |
| **Auth** | JWT + Refresh Token |
| **Bildirimler** | Gerçek zamanlı değil, polling/sayfa yenileme |
| **Podcast Formatı** | Sadece ses (mp3, wav, ogg) — Max 150MB |
| **Süre** | ~4 hafta (test yok, MVP odaklı) |
| **Yorum Sistemi** | Nested (yanıtlı) yorum |
| **Container** | Docker + Docker Compose (dev & prod) |
| **VCS** | GitHub — `main` (prod) + `lye` (dev) |
| **i18n** | Türkçe + İngilizce |
| **Tema** | Dark + Light |

---

## Teknoloji Stack Detayı

| Katman | Teknoloji | Sebep |
|--------|-----------|-------|
| **Frontend Framework** | Next.js 14+ (App Router) | SSR, SEO, routing |
| **UI Styling** | Vanilla CSS + CSS Variables | Tema desteği, dinamik değişkenler |
| **State Management** | Zustand | Hafif, TypeScript uyumlu |
| **HTTP Client** | Axios | Interceptor desteği |
| **i18n** | next-intl | Türkçe/İngilizce |
| **Backend** | ASP.NET Core 8 Web API | Yüksek performans, büyük dosya streaming |
| **ORM** | Entity Framework Core 8 | Code-first, migration desteği |
| **Veritabanı** | PostgreSQL 16 | Güçlü, ölçeklenebilir |
| **Dosya Depolama** | MinIO | S3-uyumlu, self-hosted |
| **Containerization** | Docker + Docker Compose | Dev & Prod ortamı |
| **Arama** | PostgreSQL Full-Text Search | Başlangıç için yeterli |

---

## Proje Yapısı

```
PodCamp/
├── frontend/                        # Next.js uygulaması
│   ├── Dockerfile
│   ├── Dockerfile.dev
│   ├── public/
│   │   └── locales/
│   │       ├── tr/
│   │       └── en/
│   ├── src/
│   │   ├── app/                     # App Router sayfaları
│   │   │   ├── (auth)/
│   │   │   │   ├── login/
│   │   │   │   └── register/
│   │   │   ├── (main)/
│   │   │   │   ├── page.tsx         # Ana sayfa
│   │   │   │   ├── explore/
│   │   │   │   ├── podcast/[id]/
│   │   │   │   ├── u/[username]/
│   │   │   │   ├── upload/
│   │   │   │   ├── search/
│   │   │   │   └── settings/
│   │   │   ├── admin/
│   │   │   │   ├── users/
│   │   │   │   ├── podcasts/
│   │   │   │   └── categories/
│   │   │   ├── layout.tsx
│   │   │   └── globals.css
│   │   ├── components/
│   │   │   ├── ui/                  # Button, Input, Card, Modal, Badge
│   │   │   ├── layout/             # Header, Footer, Sidebar, MobileNav
│   │   │   ├── podcast/            # PodcastCard, AudioPlayer, UploadForm
│   │   │   ├── profile/            # ProfileCard, ProfileHeader
│   │   │   ├── comment/            # CommentTree, CommentForm
│   │   │   └── common/             # SearchBar, Loader, Pagination, EmptyState
│   │   ├── styles/
│   │   │   ├── variables.css        # Tüm CSS değişkenleri
│   │   │   ├── themes/
│   │   │   │   ├── light.css
│   │   │   │   └── dark.css
│   │   │   └── components/          # Bileşen bazlı CSS modülleri
│   │   ├── hooks/                   # useAuth, useTheme, useLocale, useDebounce
│   │   ├── lib/                     # API client, helpers
│   │   ├── store/                   # Zustand store'ları
│   │   ├── types/                   # TypeScript tipleri
│   │   ├── constants/               # colors.ts, config.ts, routes.ts
│   │   └── services/               # API servis katmanı
│   ├── next.config.js
│   ├── tsconfig.json
│   └── package.json
│
├── backend/                         # ASP.NET Core Web API
│   ├── Dockerfile
│   ├── Dockerfile.dev
│   ├── PodCamp.API/                 # Ana API projesi
│   │   ├── Controllers/
│   │   │   ├── AuthController.cs
│   │   │   ├── PodcastController.cs
│   │   │   ├── UserController.cs
│   │   │   ├── CategoryController.cs
│   │   │   ├── CommentController.cs
│   │   │   ├── SearchController.cs
│   │   │   └── AdminController.cs
│   │   ├── Program.cs
│   │   ├── appsettings.json
│   │   └── appsettings.Development.json
│   ├── PodCamp.Core/                # Domain modelleri ve interface'ler
│   │   ├── Entities/
│   │   │   ├── User.cs
│   │   │   ├── Podcast.cs
│   │   │   ├── Category.cs
│   │   │   ├── Like.cs
│   │   │   ├── Follow.cs
│   │   │   └── Comment.cs
│   │   ├── DTOs/
│   │   ├── Interfaces/
│   │   └── Enums/
│   ├── PodCamp.Infrastructure/      # Veritabanı, storage, external services
│   │   ├── Data/
│   │   │   ├── AppDbContext.cs
│   │   │   └── Migrations/
│   │   ├── Repositories/
│   │   ├── Services/
│   │   │   ├── AuthService.cs
│   │   │   ├── PodcastService.cs
│   │   │   ├── StorageService.cs    # MinIO entegrasyonu
│   │   │   ├── UserService.cs
│   │   │   └── SearchService.cs
│   │   └── Configuration/
│   └── PodCamp.sln
│
├── docker-compose.yml               # Prod ortamı
├── docker-compose.dev.yml           # Dev ortamı (hot-reload)
├── .env.example
├── .gitignore
└── README.md
```

---

## Veritabanı Şeması (Entity Framework Core)

```csharp
// === User Entity ===
public class User
{
    public Guid Id { get; set; }
    public string FirstName { get; set; }
    public string LastName { get; set; }
    public string Username { get; set; }       // unique
    public string Email { get; set; }          // unique
    public string PasswordHash { get; set; }
    public string? AvatarUrl { get; set; }
    public string? Bio { get; set; }
    public UserRole Role { get; set; } = UserRole.User;
    public UserStatus Status { get; set; } = UserStatus.Active;
    public string Language { get; set; } = "tr";
    public string Theme { get; set; } = "dark";
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    // Navigation
    public ICollection<Podcast> Podcasts { get; set; }
    public ICollection<Like> Likes { get; set; }
    public ICollection<Comment> Comments { get; set; }
    public ICollection<Follow> Followers { get; set; }
    public ICollection<Follow> Following { get; set; }
}

// === Podcast Entity ===
public class Podcast
{
    public Guid Id { get; set; }
    public string Title { get; set; }
    public string? Description { get; set; }
    public string AudioUrl { get; set; }
    public string? CoverImageUrl { get; set; }
    public int Duration { get; set; }          // saniye
    public long FileSize { get; set; }         // byte
    public Guid CategoryId { get; set; }
    public Guid UserId { get; set; }
    public PodcastStatus Status { get; set; } = PodcastStatus.Active;
    public int ViewCount { get; set; } = 0;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    // Navigation
    public User User { get; set; }
    public Category Category { get; set; }
    public ICollection<Like> Likes { get; set; }
    public ICollection<Comment> Comments { get; set; }
}

// === Category Entity ===
public class Category
{
    public Guid Id { get; set; }
    public string Name { get; set; }           // unique
    public string Slug { get; set; }           // unique
    public string? Description { get; set; }
    public string? IconUrl { get; set; }
    public ICollection<Podcast> Podcasts { get; set; }
}

// === Like Entity ===
public class Like
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid PodcastId { get; set; }
    public DateTime CreatedAt { get; set; }

    public User User { get; set; }
    public Podcast Podcast { get; set; }
    // Unique constraint: (UserId, PodcastId)
}

// === Follow Entity ===
public class Follow
{
    public Guid Id { get; set; }
    public Guid FollowerId { get; set; }
    public Guid FollowingId { get; set; }
    public DateTime CreatedAt { get; set; }

    public User Follower { get; set; }
    public User Following { get; set; }
    // Unique constraint: (FollowerId, FollowingId)
}

// === Comment Entity (Nested) ===
public class Comment
{
    public Guid Id { get; set; }
    public string Content { get; set; }
    public Guid UserId { get; set; }
    public Guid PodcastId { get; set; }
    public Guid? ParentId { get; set; }        // Nested yorum için
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    public User User { get; set; }
    public Podcast Podcast { get; set; }
    public Comment? Parent { get; set; }
    public ICollection<Comment> Replies { get; set; }
}

// === Enums ===
public enum UserRole { User, Moderator, Admin }
public enum UserStatus { Active, Banned, Suspended }
public enum PodcastStatus { Active, Hidden, Deleted }
```

---

## API Endpoints

### Auth (`/api/auth`)
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| POST | `/register` | Kayıt ol |
| POST | `/login` | Giriş yap |
| POST | `/refresh` | Token yenile |
| POST | `/logout` | Çıkış yap |

### Podcast (`/api/podcasts`)
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/` | Listele (filtre, sıralama, sayfalama) |
| GET | `/{id}` | Detay |
| POST | `/` | Yükle (multipart/form-data, max 150MB) |
| PUT | `/{id}` | Güncelle |
| DELETE | `/{id}` | Sil |
| POST | `/{id}/like` | Beğen/Kaldır (toggle) |
| GET | `/feed` | Takip edilen kullanıcıların podcastleri |
| GET | `/trending` | Popüler podcastler |
| GET | `/latest` | En yeni podcastler |
| GET | `/category/{slug}` | Kategoriye göre listele |

### User (`/api/users`)
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/{username}` | Profil görüntüle |
| PUT | `/me` | Profil güncelle |
| PUT | `/me/avatar` | Avatar güncelle |
| POST | `/{id}/follow` | Takip et/bırak (toggle) |
| GET | `/{id}/followers` | Takipçiler |
| GET | `/{id}/following` | Takip edilenler |
| GET | `/{id}/podcasts` | Kullanıcının podcastleri |

### Comment (`/api/comments`)
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/podcast/{podcastId}` | Podcast yorumları (nested tree) |
| POST | `/` | Yorum yap |
| PUT | `/{id}` | Yorum düzenle |
| DELETE | `/{id}` | Yorum sil |

### Search (`/api/search`)
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/?q=...&type=all` | Genel arama (user + podcast) |
| GET | `/?q=...&type=users` | Kullanıcı arama |
| GET | `/?q=...&type=podcasts` | Podcast arama |

### Admin (`/api/admin`)
| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/dashboard` | İstatistikler |
| GET | `/users` | Kullanıcı listesi |
| PUT | `/users/{id}/status` | Kullanıcı durumu değiştir (ban/suspend/activate) |
| GET | `/podcasts` | Podcast listesi |
| PUT | `/podcasts/{id}/status` | Podcast durumu değiştir (hide/activate/delete) |
| GET | `/categories` | Kategori yönetimi |
| POST | `/categories` | Kategori ekle |
| PUT | `/categories/{id}` | Kategori düzenle |
| DELETE | `/categories/{id}` | Kategori sil |

---

## Docker Yapılandırması

### `docker-compose.dev.yml` (Geliştirme)
```yaml
services:
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.dev
    ports: ["3000:3000"]
    volumes: ["./frontend/src:/app/src"]   # Hot reload
    depends_on: [backend]

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.dev
    ports: ["5000:5000"]
    volumes: ["./backend:/app"]            # Hot reload (dotnet watch)
    depends_on: [db, minio]

  db:
    image: postgres:16-alpine
    ports: ["54432:5432"]
    volumes: ["pgdata:/var/lib/postgresql/data"]

  minio:
    image: minio/minio
    ports: ["9000:9000", "9001:9001"]      # API + Console
    volumes: ["minio_data:/data"]
    command: server /data --console-address ":9001"

volumes:
  pgdata:
  minio_data:
```

### `docker-compose.yml` (Production)
Aynı servisler + nginx reverse proxy, health check, restart policy, resource limits.

> [!NOTE]
> Redis ilerleyen aşamalarda (caching, session) gerekirse eklenecek. İlk fazda gereksiz karmaşıklık.

---

## Dinamik Değişken Sistemi

### CSS Değişkenleri (`variables.css`)
```css
:root {
  /* === Renk Paleti === */
  --color-primary: #6C5CE7;
  --color-primary-hover: #5A4BD1;
  --color-primary-light: rgba(108, 92, 231, 0.1);
  --color-secondary: #00CEC9;
  --color-accent: #FD79A8;
  --color-background: #F8F9FA;
  --color-surface: #FFFFFF;
  --color-surface-hover: #F1F3F5;
  --color-text-primary: #2D3436;
  --color-text-secondary: #636E72;
  --color-text-muted: #B2BEC3;
  --color-border: #DFE6E9;
  --color-error: #FF7675;
  --color-success: #00B894;
  --color-warning: #FDCB6E;

  /* === Spacing === */
  --spacing-2xs: 2px;
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  --spacing-2xl: 48px;
  --spacing-3xl: 64px;

  /* === Border Radius === */
  --radius-sm: 6px;
  --radius-md: 12px;
  --radius-lg: 20px;
  --radius-full: 9999px;

  /* === Typography === */
  --font-family: 'Inter', sans-serif;
  --font-size-xs: 0.75rem;
  --font-size-sm: 0.875rem;
  --font-size-md: 1rem;
  --font-size-lg: 1.25rem;
  --font-size-xl: 1.5rem;
  --font-size-2xl: 2rem;
  --font-size-3xl: 2.5rem;
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
  --line-height-tight: 1.25;
  --line-height-normal: 1.5;
  --line-height-relaxed: 1.75;

  /* === Shadows === */
  --shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.08);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 8px 30px rgba(0, 0, 0, 0.12);
  --shadow-xl: 0 16px 50px rgba(0, 0, 0, 0.16);

  /* === Transitions === */
  --transition-fast: 150ms ease;
  --transition-normal: 250ms ease;
  --transition-slow: 400ms ease;

  /* === Z-Index === */
  --z-dropdown: 100;
  --z-sticky: 200;
  --z-modal-backdrop: 300;
  --z-modal: 400;
  --z-toast: 500;

  /* === Breakpoints (reference only, used in media queries) === */
  /* mobile: 480px, tablet: 768px, desktop: 1024px, wide: 1280px */

  /* === Container === */
  --container-max-width: 1280px;
  --container-padding: var(--spacing-md);
}

[data-theme="dark"] {
  --color-primary: #A29BFE;
  --color-primary-hover: #8B82FD;
  --color-primary-light: rgba(162, 155, 254, 0.1);
  --color-background: #0D1117;
  --color-surface: #161B22;
  --color-surface-hover: #1C2333;
  --color-text-primary: #F0F6FC;
  --color-text-secondary: #8B949E;
  --color-text-muted: #484F58;
  --color-border: #30363D;
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 8px 30px rgba(0, 0, 0, 0.5);
}
```

### TypeScript Sabitleri (`constants/colors.ts`)
```typescript
export const colors = {
  primary: 'var(--color-primary)',
  primaryHover: 'var(--color-primary-hover)',
  primaryLight: 'var(--color-primary-light)',
  secondary: 'var(--color-secondary)',
  accent: 'var(--color-accent)',
  background: 'var(--color-background)',
  surface: 'var(--color-surface)',
  textPrimary: 'var(--color-text-primary)',
  textSecondary: 'var(--color-text-secondary)',
  error: 'var(--color-error)',
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
} as const;

export type ColorKey = keyof typeof colors;
```

---

## Sayfa Yapısı

| Sayfa | Route | Açıklama |
|-------|-------|----------|
| Ana Sayfa | `/` | Trending + En Yeniler + Kategoriler |
| Keşfet | `/explore` | Kategori bazlı keşif, filtreler |
| Podcast Detay | `/podcast/[id]` | Oynatıcı, yorumlar, beğeni |
| Profil | `/u/[username]` | Kullanıcı profili + podcastleri |
| Yükle | `/upload` | Podcast yükleme formu |
| Ayarlar | `/settings` | Profil, tema, dil ayarları |
| Arama | `/search` | Arama sonuçları |
| Giriş | `/login` | Giriş formu |
| Kayıt | `/register` | Kayıt formu |
| Admin Dashboard | `/admin` | Admin istatistikler |
| Admin Kullanıcılar | `/admin/users` | Kullanıcı yönetimi |
| Admin Podcastler | `/admin/podcasts` | Podcast yönetimi |
| Admin Kategoriler | `/admin/categories` | Kategori yönetimi |

---

## Git Branching Stratejisi

```
main ─────────────────────────── Production (live)
  └── lye ──────────────────── Development
        ├── feature/auth ────── Özellik dalları
        ├── feature/podcast
        ├── feature/search
        └── fix/upload-bug ──── Hata düzeltme dalları
```

- `lye` → geliştirme ortamı, tüm feature branch'ler buraya merge edilir
- `main` → production, sadece test edilmiş `lye` merge edilir
- Feature branch isimlendirme: `feature/kısa-açıklama` veya `fix/kısa-açıklama`

---

## Aşamalı Geliştirme Planı

### Faz 1 — Temel Altyapı & Auth (Hafta 1)
- [ ] Proje yapısı oluşturma (Next.js + .NET)
- [ ] Docker Compose (dev + prod)
- [ ] Git repo + branch yapısı (`main` + `lye`)
- [ ] Veritabanı şeması ve migration'lar
- [ ] MinIO entegrasyonu
- [ ] Auth sistemi (Register, Login, JWT + Refresh Token)
- [ ] Tema sistemi (Dark/Light + CSS Variables)
- [ ] i18n altyapısı (TR/EN)
- [ ] Temel UI bileşenleri (Button, Input, Card, Modal, Badge)
- [ ] Layout bileşenleri (Header, Footer, MobileNav)

### Faz 2 — Podcast & Player (Hafta 2)
- [ ] Podcast yükleme (multipart, progress bar, 150MB limit)
- [ ] Podcast listeleme (sayfalama, sıralama)
- [ ] Podcast detay sayfası
- [ ] Audio player bileşeni (play, pause, seek, volume, progress)
- [ ] Kategori sistemi
- [ ] Profil sayfası
- [ ] Beğeni sistemi

### Faz 3 — Sosyal & Arama (Hafta 3)
- [ ] Takip sistemi
- [ ] Nested yorum sistemi
- [ ] Arama fonksiyonu (kullanıcı + podcast)
- [ ] Feed sayfası (takip edilenlerin podcastleri)
- [ ] Trending / Popüler algoritması
- [ ] Keşfet sayfası

### Faz 4 — Admin & Polish (Hafta 4)
- [ ] Admin dashboard (istatistikler)
- [ ] Kullanıcı yönetimi (ban, suspend, activate)
- [ ] Podcast moderasyonu (hide, delete)
- [ ] Kategori yönetimi (CRUD)
- [ ] Performans optimizasyonu
- [ ] Responsive fine-tuning
- [ ] SEO optimizasyonu

---

## Doğrulama Planı

> [!NOTE]
> İlk fazda otomatik test yazılmayacak. Proje ayağa kalktıktan sonra gerekli görülen yerlere test eklenecek.

### Manuel Doğrulama
- Responsive test (mobil 375px, tablet 768px, desktop 1024px+)
- Tema geçişi (dark ↔ light) tüm sayfalarda
- Dil değişimi (TR ↔ EN) tüm sayfalarda
- Dosya yükleme (farklı boyut: 1MB, 50MB, 150MB, 151MB red)
- Admin işlemleri (ban, hide, kategori CRUD)
- Docker build & run (dev + prod)
