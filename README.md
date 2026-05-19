# 🎙 PodCamp

Podcast yükleme, paylaşma ve dinleme platformu. Spotify benzeri bir sosyal medya deneyimi sunar.

## 🚀 Teknolojiler

| Katman | Teknoloji |
|--------|-----------|
| Frontend | Next.js 16, TypeScript, CSS Modules, Zustand |
| Backend | .NET 9, ASP.NET Core Web API, Entity Framework Core |
| Veritabanı | PostgreSQL 16 |
| Depolama | MinIO (S3 uyumlu) |
| Container | Docker, Docker Compose |

---

## 📋 Gereksinimler

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (v4.0+)
- [Git](https://git-scm.com/)

> [!NOTE]
> Docker Desktop kurulu ve çalışır durumda olmalıdır. Proje tamamen Docker üzerinde çalışır, yerel olarak Node.js veya .NET yüklemenize gerek yoktur.

---

## ⚡ Hızlı Başlangıç (Geliştirme)

### 1. Repoyu klonla

```bash
git clone https://github.com/your-username/PodCamp.git
cd PodCamp
git checkout lye
```

### 2. Docker ile çalıştır

```bash
docker compose -f docker-compose.dev.yml up --build
```

Bu komut aşağıdaki servisleri ayağa kaldırır:

| Servis | URL | Açıklama |
|--------|-----|----------|
| **Frontend** | http://localhost:3000 | Next.js (hot-reload) |
| **Backend API** | http://localhost:5000 | .NET Web API |
| **Swagger** | http://localhost:5000/swagger | API dokümantasyonu |
| **PostgreSQL** | localhost:5432 | Veritabanı |
| **MinIO Console** | http://localhost:9001 | Dosya yönetimi |
| **MinIO API** | http://localhost:9000 | S3 API |

### 3. Veritabanı

Veritabanı **otomatik olarak oluşturulur**. Backend servisi başladığında:
- EF Core migration'ları otomatik çalışır
- 10 varsayılan kategori oluşturulur (Teknoloji, Bilim, Tarih, vb.)

Manuel migration oluşturmak isterseniz:

```bash
# Backend container'ına bağlan
docker exec -it podcamp-backend bash

# Migration oluştur
dotnet ef migrations add MigrationName --project PodCamp.Infrastructure --startup-project PodCamp.API

# Migration uygula (normalde otomatik)
dotnet ef database update --project PodCamp.Infrastructure --startup-project PodCamp.API
```

### 4. MinIO ayarları

MinIO Console'a giriş:
- **URL:** http://localhost:9001
- **Kullanıcı:** `minioadmin`
- **Şifre:** `minioadmin`

Bucket'lar otomatik oluşturulur (`podcasts`, `covers`).

### 5. Servisleri durdur

```bash
docker compose -f docker-compose.dev.yml down
```

Veritabanı verilerini silmek isterseniz:

```bash
docker compose -f docker-compose.dev.yml down -v
```

---

## 🔧 Geliştirme Ortamı Detayları

### Hot-Reload

- **Frontend:** `src/` klasöründeki değişiklikler otomatik yansır (volume mount)
- **Backend:** `dotnet watch` ile otomatik yeniden derleme

### Veritabanına bağlanma (pgAdmin veya CLI)

```bash
# Docker üzerinden psql
docker exec -it podcamp-db psql -U podcamp -d podcamp

# Tabloları listele
\dt

# Kategorileri gör
SELECT * FROM "Categories";

# Kullanıcıları gör
SELECT "Id", "Username", "Email", "CreatedAt" FROM "Users";
```

### API Test (curl)

```bash
# Kullanıcı kayıt
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Test","lastName":"User","username":"testuser","email":"test@test.com","password":"123456"}'

# Giriş
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"emailOrUsername":"testuser","password":"123456"}'

# Kategorileri listele
curl http://localhost:5000/api/category
```

---

## 🏗 Production Dağıtım

### 1. `.env` dosyası oluştur

```bash
cp .env.example .env
```

`.env` dosyasını düzenle:

```env
# PostgreSQL
POSTGRES_DB=podcamp
POSTGRES_USER=podcamp
POSTGRES_PASSWORD=guclu_bir_sifre_yaz
DB_CONNECTION_STRING=Host=db;Port=5432;Database=podcamp;Username=podcamp;Password=guclu_bir_sifre_yaz

# JWT
JWT_SECRET=en_az_32_karakter_uzunlugunda_gizli_anahtar_yaz
JWT_ISSUER=PodCamp
JWT_AUDIENCE=PodCampApp
JWT_EXPIRY_HOURS=24

# MinIO
MINIO_ENDPOINT=minio:9000
MINIO_ACCESS_KEY=minioadmin_degistir
MINIO_SECRET_KEY=minioadmin_degistir
MINIO_PUBLIC_URL=https://storage.alanadi.com

# CORS
CORS_ORIGIN=https://alanadi.com

# SMTP / Email
SMTP_HOST=smtp.yourprovider.com
SMTP_PORT=587
SMTP_USER=your-smtp-username
SMTP_PASS=your-smtp-password
SMTP_FROM=noreply@alanadi.com
SMTP_USESSL=true
```

SMTP değerlerini doldurursanız şifre sıfırlama kodu gerçek e-posta olarak gönderilir. Değerler boş kalırsa geliştirme modunda kod backend loglarına düşer.

### 2. Production build ve çalıştır

```bash
docker compose up --build -d
```

### 3. Logları izle

```bash
# Tüm servisler
docker compose logs -f

# Sadece backend
docker compose logs -f backend

# Sadece frontend
docker compose logs -f frontend
```

---

## 📁 Proje Yapısı

```
PodCamp/
├── backend/                        # .NET 9 Web API
│   ├── PodCamp.API/               # Controllers, Program.cs
│   │   └── Controllers/
│   │       ├── AuthController.cs      # Register, Login, Refresh
│   │       ├── PodcastController.cs   # CRUD, Like, Trending
│   │       ├── UserController.cs      # Profil, Follow
│   │       ├── CommentController.cs   # Nested yorumlar
│   │       ├── CategoryController.cs  # Kategori listesi
│   │       └── SearchController.cs    # Arama
│   ├── PodCamp.Core/              # Entity, Enum, Interface
│   │   ├── Entities/
│   │   ├── Enums/
│   │   └── Interfaces/
│   ├── PodCamp.Infrastructure/    # DbContext, Services
│   │   ├── Data/
│   │   ├── Migrations/
│   │   └── Services/
│   ├── Dockerfile                 # Production
│   └── Dockerfile.dev             # Development (hot-reload)
│
├── frontend/                       # Next.js 16
│   └── src/
│       ├── app/                   # Sayfalar
│       │   ├── page.tsx              # Ana sayfa
│       │   ├── explore/              # Keşfet
│       │   ├── upload/               # Yükleme
│       │   ├── podcast/[id]/         # Detay
│       │   ├── u/[username]/         # Profil
│       │   └── (auth)/              # Login, Register
│       ├── components/
│       │   ├── ui/                   # Button, Input, Card, Modal, Badge
│       │   ├── layout/              # Header, Footer
│       │   └── podcast/             # AudioPlayer, PodcastCard
│       ├── constants/             # colors, config, routes
│       ├── hooks/                 # useTheme, useLocale
│       ├── i18n/                  # tr.json, en.json
│       ├── lib/                   # Axios client
│       ├── services/              # API servisleri
│       ├── store/                 # Zustand (auth, player)
│       ├── styles/                # CSS variables
│       └── types/                 # TypeScript tipleri
│
├── docker-compose.dev.yml         # Geliştirme ortamı
├── docker-compose.yml             # Production
├── .env.example                   # Örnek env dosyası
├── .gitignore
└── README.md
```

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint | Auth | Açıklama |
|--------|----------|------|----------|
| POST | `/api/auth/register` | ❌ | Yeni kullanıcı kaydı |
| POST | `/api/auth/login` | ❌ | Giriş yap |
| POST | `/api/auth/refresh` | ❌ | Token yenile |

### Podcast
| Method | Endpoint | Auth | Açıklama |
|--------|----------|------|----------|
| GET | `/api/podcast` | ❌ | Liste (filtre, arama, sıralama) |
| GET | `/api/podcast/{id}` | ❌ | Detay |
| POST | `/api/podcast` | ✅ | Yeni podcast yükle (multipart) |
| PUT | `/api/podcast/{id}` | ✅ | Güncelle |
| DELETE | `/api/podcast/{id}` | ✅ | Sil (soft delete) |
| POST | `/api/podcast/{id}/like` | ✅ | Beğen/beğenme |
| GET | `/api/podcast/trending` | ❌ | Trend podcast'ler |
| GET | `/api/podcast/latest` | ❌ | Son eklenenler |
| GET | `/api/podcast/feed` | ✅ | Takip feed'i |

### User
| Method | Endpoint | Auth | Açıklama |
|--------|----------|------|----------|
| GET | `/api/user/{username}` | ❌ | Profil bilgileri |
| PUT | `/api/user/me` | ✅ | Profil güncelle |
| POST | `/api/user/{id}/follow` | ✅ | Takip et/bırak |
| GET | `/api/user/{id}/podcasts` | ❌ | Kullanıcının podcastleri |
| GET | `/api/user/{id}/followers` | ❌ | Takipçiler |
| GET | `/api/user/{id}/following` | ❌ | Takip edilenler |

### Comment
| Method | Endpoint | Auth | Açıklama |
|--------|----------|------|----------|
| GET | `/api/comment/podcast/{id}` | ❌ | Yorumlar (nested) |
| POST | `/api/comment` | ✅ | Yorum yaz / yanıtla |
| PUT | `/api/comment/{id}` | ✅ | Düzenle |
| DELETE | `/api/comment/{id}` | ✅ | Sil (cascade) |

### Category & Search
| Method | Endpoint | Auth | Açıklama |
|--------|----------|------|----------|
| GET | `/api/category` | ❌ | Tüm kategoriler |
| GET | `/api/category/{slug}` | ❌ | Kategori detay |
| GET | `/api/search?q=&type=` | ❌ | Kullanıcı + podcast arama |

---

## 🔀 Git Workflow

```bash
# Geliştirme branch'ine geç
git checkout lye

# Değişiklik yap ve commit at
git add .
git commit -m "feat: yeni özellik açıklaması"

# Production'a merge
git checkout main
git merge lye
git push origin main

# Geliştirmeye geri dön
git checkout lye
```

- `main` — Production (stable)
- `lye` — Development (aktif geliştirme)

---

## 📄 Lisans

Bu proje özel kullanım içindir.
