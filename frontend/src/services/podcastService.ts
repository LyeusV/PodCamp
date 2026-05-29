import api from '@/lib/api';
import { Podcast, PaginatedResponse, Category } from '@/types';

interface PodcastListResponse {
  items: Podcast[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

interface PodcastFilter {
  page?: number;
  pageSize?: number;
  category?: string;
  search?: string;
  sortBy?: 'latest' | 'popular' | 'views';
}

export const podcastService = {
  async getAll(filter: PodcastFilter = {}): Promise<PodcastListResponse> {
    const params = new URLSearchParams();
    if (filter.page) params.append('page', filter.page.toString());
    if (filter.pageSize) params.append('pageSize', filter.pageSize.toString());
    if (filter.category) params.append('category', filter.category);
    if (filter.search) params.append('search', filter.search);
    if (filter.sortBy) params.append('sortBy', filter.sortBy);
    const response = await api.get<PodcastListResponse>(`/podcast?${params}`);
    return response.data;
  },

  async getById(id: string): Promise<Podcast> {
    const response = await api.get<Podcast>(`/podcast/${id}`);
    return response.data;
  },

  async getTrending(page = 1, pageSize = 20): Promise<PodcastListResponse> {
    const response = await api.get<PodcastListResponse>(`/podcast/trending?page=${page}&pageSize=${pageSize}`);
    return response.data;
  },

  async getLatest(page = 1, pageSize = 20): Promise<PodcastListResponse> {
    const response = await api.get<PodcastListResponse>(`/podcast/latest?page=${page}&pageSize=${pageSize}`);
    return response.data;
  },

  async getFeed(page = 1, pageSize = 20): Promise<PodcastListResponse> {
    const response = await api.get<PodcastListResponse>(`/podcast/feed?page=${page}&pageSize=${pageSize}`);
    return response.data;
  },

  async create(formData: FormData, onProgress?: (progress: number) => void): Promise<Podcast> {
    const response = await api.post<Podcast>('/podcast', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / (progressEvent.total || 1)
        );
        if (onProgress) onProgress(percentCompleted);
      },
    });
    return response.data;
  },

  async update(id: string, data: FormData): Promise<void> {
    await api.put(`/podcast/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/podcast/${id}`);
  },

  async toggleStatus(id: string): Promise<void> {
    await api.put(`/podcast/${id}/toggle-status`);
  },

  async toggleLike(id: string): Promise<{ isLiked: boolean }> {
    const response = await api.post<{ isLiked: boolean }>(`/podcast/${id}/like`);
    return response.data;
  },

  async toggleBookmark(id: string): Promise<{ isBookmarked: boolean }> {
    const response = await api.post<{ isBookmarked: boolean }>(`/podcast/${id}/bookmark`);
    return response.data;
  },

  async getBookmarks(page = 1, pageSize = 20): Promise<PodcastListResponse> {
    const response = await api.get<PodcastListResponse>(`/podcast/bookmarks?page=${page}&pageSize=${pageSize}`);
    return response.data;
  },
};

export const categoryService = {
  async getAll(): Promise<Category[]> {
    const response = await api.get<Category[]>('/category');
    return response.data;
  },

  async getBySlug(slug: string): Promise<Category> {
    const response = await api.get<Category>(`/category/${slug}`);
    return response.data;
  },

  async create(data: { name: string; description?: string; iconUrl?: string }): Promise<any> {
    const response = await api.post('/admin/categories', data);
    return response.data;
  },

  async update(id: string, data: { name?: string; description?: string; iconUrl?: string }): Promise<void> {
    await api.put(`/admin/categories/${id}`, data);
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/admin/categories/${id}`);
  },
};
