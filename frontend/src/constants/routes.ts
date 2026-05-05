export const routes = {
  home: '/',
  explore: '/explore',
  search: '/search',
  upload: '/upload',
  settings: '/settings',
  login: '/login',
  register: '/register',
  podcast: (id: string) => `/podcast/${id}`,
  profile: (username: string) => `/u/${username}`,
  category: (slug: string) => `/explore?category=${slug}`,
  admin: {
    dashboard: '/admin',
    users: '/admin/users',
    podcasts: '/admin/podcasts',
    categories: '/admin/categories',
  },
} as const;
