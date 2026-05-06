# PodCamp - Faz 1 Görev Listesi

## Proje Altyapısı
- [x] .NET Solution ve projeler oluştur (API, Core, Infrastructure)
- [x] Next.js uygulaması oluştur
- [x] Docker Compose dosyaları (dev + prod)
- [x] .env dosyaları
- [x] .gitignore
- [x] Git repo + `main` ve `lye` branch'leri

## Backend - Veritabanı
- [x] Entity modelleri (User, Podcast, Category, Like, Follow, Comment)
- [x] Enum tanımları (UserRole, UserStatus, PodcastStatus)
- [x] AppDbContext
- [x] İlk migration

## Backend - MinIO
- [x] MinIO servis interface ve implementasyon
- [x] Dosya yükleme/indirme/silme

## Backend - Auth
- [x] JWT yapılandırması
- [x] AuthController (Register, Login, Refresh, Logout)
- [x] AuthService
- [x] Password hashing (BCrypt)
- [x] Auth middleware

## Frontend - Tema & i18n
- [x] CSS Variables sistemi (variables.css, light.css, dark.css)
- [x] TypeScript sabitleri (colors.ts, config.ts)
- [x] Tema toggle (useTheme hook)
- [x] i18n yapılandırması (next-intl veya custom i18n)
- [x] TR/EN dil dosyaları

## Frontend - UI Bileşenleri
- [x] Button
- [x] Input
- [x] Card
- [x] Modal
- [x] Badge

## Frontend - Layout
- [x] Header (logo, arama, navigasyon, tema/dil toggle, profil)
- [x] Footer
- [x] MobileNav
- [x] Ana layout (layout.tsx)

## Faz 2 - Core Features
- [ ] Profil takip (Follow/Unfollow) mekanizması
- [ ] Podcast Yükleme Formu ve Validasyonları (Cover, Audio format/size)
- [ ] Oynatıcı (Player) UI geliştirmeleri (Ses ayarı, Waveform vb.)
- [ ] Yorum Sistemi (İçiçe/Nested yorum ekleme)
- [ ] Beğeni (Like) animasyonları ve sayım güncellemeleri
- [ ] Gelişmiş Arama (Kategori ve filtre bazlı)
- [ ] Tam Yetkili Admin Paneli (Kullanıcı banlama, podcast silme) *(Büyük ölçüde tamamlandı)*
- [ ] Kullanıcı ayarları ve şifre değiştirme
