import api from './authService';

export interface UserSearchResult {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  avatarUrl?: string;
  bio?: string;
}

export interface UserSearchResponse {
  items: UserSearchResult[];
  total: number;
  page: number;
  pageSize: number;
}

export const userService = {
  searchUsers: async (query: string, page = 1, pageSize = 20): Promise<UserSearchResponse> => {
    const { data } = await api.get('/user/search', {
      params: { q: query, page, pageSize }
    });
    return data;
  }
};
