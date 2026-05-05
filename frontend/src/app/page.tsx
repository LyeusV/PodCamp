'use client';

import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useLocale } from '@/hooks/useLocale';
import styles from './page.module.css';

export default function Home() {
  const { t, mounted } = useLocale();

  if (!mounted) return null;

  return (
    <>
      <Header />
      <main className={styles.main}>
        {/* Hero Section */}
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroTitle}>
              {t('home.welcome')} <span className={styles.gradientText}>🎙</span>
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
              <h2 className={styles.sectionTitle}>🔥 {t('home.trending')}</h2>
              <a href="/explore" className={styles.seeAll}>{t('common.seeAll')}</a>
            </div>
            <div className={styles.podcastGrid}>
              {/* Placeholder cards — will be replaced with real data */}
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className={styles.podcastCard}>
                  <div className={styles.podcastCover}>
                    <div className={styles.playButton}>▶</div>
                  </div>
                  <div className={styles.podcastInfo}>
                    <h3 className={styles.podcastTitle}>Podcast #{i}</h3>
                    <p className={styles.podcastAuthor}>@user{i}</p>
                    <div className={styles.podcastMeta}>
                      <span>❤️ {Math.floor(Math.random() * 100)}</span>
                      <span>👁 {Math.floor(Math.random() * 1000)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Latest Section */}
        <section className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>✨ {t('home.latest')}</h2>
              <a href="/explore" className={styles.seeAll}>{t('common.seeAll')}</a>
            </div>
            <div className={styles.podcastGrid}>
              {[5, 6, 7, 8].map((i) => (
                <div key={i} className={styles.podcastCard}>
                  <div className={styles.podcastCover}>
                    <div className={styles.playButton}>▶</div>
                  </div>
                  <div className={styles.podcastInfo}>
                    <h3 className={styles.podcastTitle}>Podcast #{i}</h3>
                    <p className={styles.podcastAuthor}>@user{i}</p>
                    <div className={styles.podcastMeta}>
                      <span>❤️ {Math.floor(Math.random() * 100)}</span>
                      <span>👁 {Math.floor(Math.random() * 1000)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className={styles.section}>
          <div className={styles.container}>
            <h2 className={styles.sectionTitle}>📂 {t('home.categories')}</h2>
            <div className={styles.categoryGrid}>
              {['Teknoloji', 'Bilim', 'Tarih', 'Spor', 'Müzik', 'Sanat', 'Eğitim', 'Sohbet'].map((cat) => (
                <a key={cat} href={`/explore?category=${cat.toLowerCase()}`} className={styles.categoryCard}>
                  <span className={styles.categoryName}>{cat}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
