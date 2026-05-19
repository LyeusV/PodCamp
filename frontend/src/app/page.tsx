'use client';

import React, { useEffect, useState } from 'react';
import { PodcastCard } from '@/components/podcast/PodcastCard';
import { useLocale } from '@/hooks/useLocale';
import { podcastService, categoryService } from '@/services/podcastService';
import { Podcast, Category } from '@/types';
import { MicrophoneIcon, FlameIcon, SparklesIcon, FolderIcon } from '@/components/ui/Icons/icons';
import styles from './page.module.css';

export default function Home() {
  const { t, mounted } = useLocale();
  const [trending, setTrending] = useState<Podcast[]>([]);
  const [latest, setLatest] = useState<Podcast[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      podcastService.getTrending(1, 4).catch(() => ({ items: [] })),
      podcastService.getLatest(1, 4).catch(() => ({ items: [] })),
      categoryService.getAll().catch(() => [])
    ]).then(([trendRes, latestRes, cats]) => {
      // @ts-ignore
      setTrending(trendRes.items || []);
      // @ts-ignore
      setLatest(latestRes.items || []);
      setCategories(cats || []);
    }).finally(() => {
      setLoading(false);
    });
  }, []);

  if (!mounted) return null;

  return (
    <>
      <main className={styles.main}>
        {/* Hero Section */}
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>
              {t('home.welcome')} <span className={styles.gradientText}>🎙</span>
              {/* {t('home.welcome')} <span className={styles.gradientText}><MicrophoneIcon /></span> */}
            </h1>
            <p className={styles.heroDescription}>
              {t('home.welcomeDesc')}
            </p>
            <div className={styles.heroCta}>
              <a href="/explore" className={styles.ctaPrimary}>
                {t('nav.explore')}
              </a>
              <a href="/register" className={styles.ctaSecondary}>
                {t('nav.register')}
              </a>
            </div>
          </div>
          <div className={styles.heroGlow} />
        </section>

        {/* Trending Section */}
        <section className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}><FlameIcon /> {t('home.trending')}</h2>
              <a href="/explore?sort=popular" className={styles.seeAll}>{t('common.seeAll')}</a>
            </div>
            {loading ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>{t('common.loading')}</div>
            ) : trending.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>{t('common.empty')}</div>
            ) : (
              <div className={styles.podcastGrid}>
                {trending.map((podcast) => (
                  <PodcastCard key={podcast.id} podcast={podcast} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Latest Section */}
        <section className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}><SparklesIcon /> {t('home.latest')}</h2>
              <a href="/explore?sort=latest" className={styles.seeAll}>{t('common.seeAll')}</a>
            </div>
            {loading ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>{t('common.loading')}</div>
            ) : latest.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>{t('common.empty')}</div>
            ) : (
              <div className={styles.podcastGrid}>
                {latest.map((podcast) => (
                  <PodcastCard key={podcast.id} podcast={podcast} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Categories */}
        <section className={styles.section}>
          <div className={styles.container}>
            <h2 className={styles.sectionTitle}><FolderIcon /> {t('home.categories')}</h2>
            {loading ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>{t('common.loading')}</div>
            ) : (
              <div className={styles.categoryGrid}>
                {categories.slice(0, 8).map((cat) => (
                  <a key={cat.id} href={`/explore?category=${cat.slug}`} className={styles.categoryCard}>
                    <span className={styles.categoryName}>{cat.name}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
