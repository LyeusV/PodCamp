// Global type definitions for the PodCamp application

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  avatarUrl?: string;
  bio?: string;
  role: 'User' | 'Moderator' | 'Admin';
  language: string;
  theme: string;
  createdAt: string;
}

export interface Podcast {
  id: string;
  title: string;
  description?: string;
  audioUrl: string;
  coverImageUrl?: string;
  duration: number;
  fileSize: number;
  isEdited: boolean;
  categoryId?: string;
  userId: string;
  status: 'Active' | 'Hidden' | 'Deleted';
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  user: User;
  category?: Category;
  likes: Like[];
  comments: Comment[];
  likeCount: number;
  commentCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
  status: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  iconUrl?: string;
  podcastCount: number;
}

export interface Like {
  id: string;
  userId: string;
  podcastId: string;
  createdAt: string;
}

export interface Follow {
  id: string;
  followerId: string;
  followingId: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  content: string;
  userId: string;
  podcastId: string;
  parentId?: string;
  createdAt: string;
  updatedAt: string;
  isEdited?: boolean;
  likeCount?: number;
  isLiked?: boolean;
  user: User;
  replies: Comment[];
}

// Auth types
export interface LoginRequest {
  emailOrUsername: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  accessToken?: string;
  refreshToken?: string;
  error?: string;
  user?: User;
}

// API response types
export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiError {
  error: string;
}

// Profile types
export interface UserProfile extends User {
  followerCount: number;
  followingCount: number;
  podcastCount: number;
  isFollowing: boolean;
}
