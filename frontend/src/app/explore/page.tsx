'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { PodcastCard } from '@/components/podcast/PodcastCard';
import { Button } from '@/components/ui/Button';
import { useLocale } from '@/hooks/useLocale';
import { usePlayerStore } from '@/store/playerStore';
import { podcastService, categoryService } from '@/services/podcastService';
import { userService, UserSearchResult } from '@/services/userService';
import { Podcast, Category } from '@/types';
import Link from 'next/link';
import { SearchIcon, SparklesIcon, FlameIcon, EyeIcon, MicrophoneIcon } from '@/components/ui/Icons/icons';
import styles from './explore.module.css';

export default function ExplorePage() {
  const { t, mounted } = useLocale();
  const { currentTrack, isVisible, close } = usePlayerStore();

  const [podcasts, setPodcasts] = useState<Podcast[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState<UserSearchResult[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'latest' | 'popular' | 'views'>('latest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Fetch categories
  useEffect(() => {
    categoryService.getAll()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  // Fetch podcasts
  const fetchPodcasts = useCallback(async (reset = false) => {
    setLoading(true);
    try {
      const currentPage = reset ? 1 : page;
      const result = await podcastService.getAll({
        page: currentPage,
        pageSize: 20,
        category: selectedCategory || undefined,
        search: search || undefined,
        sortBy,
      });
      setPodcasts(prev => reset ? result.items : [...prev, ...result.items]);
      setTotalPages(result.totalPages);
      if (reset) setPage(1);
    } catch {
      if (reset) setPodcasts([]);
    } finally {
      setLoading(false);
    }
  }, [page, selectedCategory, search, sortBy]);

  useEffect(() => {
    fetchPodcasts(true);
  }, [selectedCategory, sortBy]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (search !== undefined) fetchPodcasts(true);
      if (search.trim().length > 0) {
        userService.searchUsers(search).then(res => setUsers(res.items)).catch(() => setUsers([]));
      } else {
        setUsers([]);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    // This will trigger fetchPodcasts via page change
    podcastService.getAll({
      page: next,
      pageSize: 20,
      category: selectedCategory || undefined,
      search: search || undefined,
      sortBy,
    }).then(result => {
      setPodcasts(prev => [...prev, ...result.items]);
    });
  };

  if (!mounted) return null;

  return (
    <>
      <main className={styles.page}>
        <div className={styles.container}>
          {/* Hero */}
          <div className={styles.hero}>
            <h1 className={styles.heroTitle}> {t('nav.explore')}</h1>
            <p className={styles.heroDesc}>{t('app.description')}</p>

            {/* Search */}
            <div className={styles.searchWrapper}>
              <span className={styles.searchIcon}><SearchIcon /></span>
              <input
                type="text"
                className={styles.searchInput}
                placeholder={t('search.placeholder')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Categories */}
          {categories.length > 0 && (
            <div className={styles.categories}>
              <button
                className={`${styles.categoryChip} ${!selectedCategory ? styles.active : ''}`}
                onClick={() => setSelectedCategory(null)}
              >
                Tümü
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  className={`${styles.categoryChip} ${selectedCategory === cat.slug ? styles.active : ''}`}
                  onClick={() => setSelectedCategory(cat.slug)}
                >
                  {cat.name} ({cat.podcastCount})
                </button>
              ))}
            </div>
          )}

          {/* Filters */}
          <div className={styles.section}>
            <div className={styles.filters}>
              {/* <span className={styles.resultCount}>
                {podcasts.length} {t('search.podcasts').toLowerCase()}
              </span> */}
              <div className={styles.sortBtns}>
                {(['latest', 'popular', 'views'] as const).map((sort) => (
                  <button
                    key={sort}
                    className={`${styles.sortBtn} ${sortBy === sort ? styles.active : ''}`}
                    onClick={() => setSortBy(sort)}
                  >
                    {sort === 'latest' ? <><SparklesIcon /> {t('home.latest')}</> :
                      sort === 'popular' ? <><FlameIcon /> {t('home.trending')}</> :
                        <><EyeIcon /> {t('podcast.views')}</>}
                  </button>
                ))}
              </div>
            </div>

            {/* Users */}
            {users.length > 0 && search.trim() !== '' && (
              <div className={styles.usersSection}>
                <h3 className={styles.sectionHeading}>Profiller</h3>
                <div className={styles.usersGrid}>
                  {users.map(user => (
                    <Link key={user.id} href={`/profile/${user.username}`} className={styles.userCard}>
                      <div className={styles.userAvatar}>
                        {user.avatarUrl ? (
                          <img src={user.avatarUrl} alt={user.username} />
                        ) : (
                          <span>{user.firstName.charAt(0)}</span>
                        )}
                      </div>
                      <div className={styles.userInfo}>
                        <div className={styles.userName}>{user.firstName} {user.lastName}</div>
                        <div className={styles.userUsername}>@{user.username}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Grid */}
            {loading && podcasts.length === 0 ? (
              <div className={styles.loading}>
                <div className={styles.spinner} />
              </div>
            ) : podcasts.length === 0 ? (
              <div className={styles.empty}>
                <div className={styles.emptyIcon}><MicrophoneIcon /></div>
                <div className={styles.emptyText}>{t('common.empty')}</div>
              </div>
            ) : (
              <>
                <div className={styles.grid}>
                  {podcasts.map((podcast) => (
                    <PodcastCard key={podcast.id} podcast={podcast} />
                  ))}
                </div>
                {page < totalPages && (
                  <div className={styles.loadMore}>
                    <Button variant="secondary" onClick={loadMore} loading={loading}>
                      {t('common.seeAll')}
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
