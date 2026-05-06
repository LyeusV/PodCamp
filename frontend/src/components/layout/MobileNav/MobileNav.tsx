'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale } from '@/hooks/useLocale';
import { useAuthStore } from '@/store/authStore';
import { routes } from '@/constants/routes';
import styles from './MobileNav.module.css';

export function MobileNav() {
  const pathname = usePathname();
  const { t } = useLocale();
  const { user, isAuthenticated } = useAuthStore();

  const navItems = [
    { href: routes.home, label: t('nav.home'), icon: '🏠' },
    { href: routes.explore, label: t('nav.explore'), icon: '🔍' },
    ...(isAuthenticated ? [{ href: routes.upload, label: t('nav.upload'), icon: '📤' }] : []),
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <nav className={styles.mobileNav}>
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`${styles.mobileNavLink} ${isActive(item.href) ? styles.active : ''}`}
        >
          <span className={styles.mobileNavIcon}>{item.icon}</span>
          <span>{item.label}</span>
        </Link>
      ))}
      {isAuthenticated && user ? (
        <Link
          href={routes.profile(user.username)}
          className={`${styles.mobileNavLink} ${isActive(routes.profile(user.username)) ? styles.active : ''}`}
        >
          <span className={styles.mobileNavIcon}>👤</span>
          <span>{t('nav.profile')}</span>
        </Link>
      ) : (
        <Link
          href={routes.login}
          className={`${styles.mobileNavLink} ${isActive(routes.login) ? styles.active : ''}`}
        >
          <span className={styles.mobileNavIcon}>👤</span>
          <span>{t('nav.login')}</span>
        </Link>
      )}
    </nav>
  );
}
