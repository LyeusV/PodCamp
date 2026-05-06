'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from '@/hooks/useTheme';
import { useLocale } from '@/hooks/useLocale';
import { useAuthStore } from '@/store/authStore';
import { routes } from '@/constants/routes';
import styles from './Header.module.css';

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme, mounted: themeMounted } = useTheme();
  const { locale, toggleLocale, t, mounted: localeMounted } = useLocale();
  const { user, isAuthenticated, logout, loadUser } = useAuthStore();

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const navItems = [
    { href: routes.home, label: t('nav.home'), icon: '🏠' },
    { href: routes.explore, label: t('nav.explore'), icon: '🔍' },
    ...(isAuthenticated ? [{ href: routes.upload, label: t('nav.upload'), icon: '📤' }] : []),
  ];

  const isActive = (href: string) => pathname === href;

  const handleLogout = () => {
    logout();
    router.push(routes.home);
  };

  return (
    <>
      <header className={styles.header}>
        <div className={styles.inner}>
          {/* Logo */}
          <Link href={routes.home} className={styles.logo}>
            <div className={styles.logoIcon}>🎙</div>
            <span>PodCamp</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className={styles.nav}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navLink} ${isActive(item.href) ? styles.active : ''}`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className={styles.actions}>
            {/* Theme toggle */}
            {themeMounted && (
              <button
                className={styles.iconBtn}
                onClick={toggleTheme}
                aria-label="Toggle theme"
                title={theme === 'dark' ? t('settings.light') : t('settings.dark')}
              >
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>
            )}

            {/* Language toggle */}
            {localeMounted && (
              <button
                className={`${styles.iconBtn} ${styles.langToggle}`}
                onClick={toggleLocale}
                aria-label="Toggle language"
              >
                {locale === 'tr' ? 'EN' : 'TR'}
              </button>
            )}

            {/* Auth state */}
            {isAuthenticated && user ? (
              <>
                {user.role === 'Admin' && (
                  <Link href="/admin">
                    <button className={styles.iconBtn} title="Admin Panel">
                      🛡️
                    </button>
                  </Link>
                )}
                <Link href={routes.profile(user.username)} className={styles.avatar} title={user.username}>
                  {user.firstName.charAt(0).toUpperCase()}
                </Link>
                <Link href="/settings">
                  <button className={styles.iconBtn} title={t('nav.settings') || 'Settings'}>
                    ⚙️
                  </button>
                </Link>
                <button className={styles.iconBtn} onClick={handleLogout} title={t('nav.logout')}>
                  🚪
                </button>
              </>
            ) : (
              <>
                <Link href={routes.login}>
                  <button className={styles.iconBtn} title={t('nav.login')}>
                    👤
                  </button>
                </Link>
              </>
            )}

            {/* Mobile menu */}
            <button className={`${styles.iconBtn} ${styles.mobileMenuBtn}`}>
              ☰
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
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
    </>
  );
}
