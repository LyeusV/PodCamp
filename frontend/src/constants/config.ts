export const config = {
  appName: 'PodCamp',
  apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  maxFileSize: 150 * 1024 * 1024, // 150MB in bytes
  allowedAudioFormats: ['.mp3', '.wav', '.ogg'],
  allowedImageFormats: ['.jpg', '.jpeg', '.png', '.webp'],
  maxBioLength: 500,
  maxPodcastTitleLength: 200,
  maxPodcastDescriptionLength: 2000,
  maxCommentLength: 1000,
  paginationPageSize: 20,
  defaultLanguage: 'tr' as const,
  defaultTheme: 'dark' as const,
  supportedLanguages: ['tr', 'en'] as const,
  supportedThemes: ['light', 'dark'] as const,
} as const;

export type Language = typeof config.supportedLanguages[number];
export type Theme = typeof config.supportedThemes[number];
