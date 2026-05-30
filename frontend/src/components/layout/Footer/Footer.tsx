'use client';

import React from 'react';
import Link from 'next/link';
import { useLocale } from '@/hooks/useLocale';
import { routes } from '@/constants/routes';
import { MicrophoneIconSalt } from '@/components/ui/Icons/icons';
import styles from './Footer.module.css';

export function Footer() {
  const { t } = useLocale();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <span className={styles.logo}><MicrophoneIconSalt /> PodCamp</span>
          <span className={styles.tagline}>{t('app.tagline')}</span>
        </div>

        <div className={styles.links}>
          <Link href={routes.explore} className={styles.link}>
            {t('nav.explore')}
          </Link>
          <Link href={routes.upload} className={styles.link}>
            {t('nav.upload')}
          </Link>
          <Link href={routes.settings} className={styles.link}>
            {t('nav.settings')}
          </Link>
        </div>

        <div className={styles.copyright}>
          © {new Date().getFullYear()} PodCamp. {t('app.description')}.
        </div>

        <div className={styles.credit}>
          Created By <a href="https://lyeusv.com" target="_blank" rel="noopener noreferrer">LyeusV</a>
        </div>

      </div>
    </footer>
  );
}
