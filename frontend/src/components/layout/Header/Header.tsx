'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from '@/hooks/useTheme';
import { useLocale } from '@/hooks/useLocale';
import { useAuthStore } from '@/store/authStore';
import { routes } from '@/constants/routes';
import { HomeIcon, SearchIcon, UploadIcon, SunIcon, MoonIcon, UserIcon, SettingsIcon, LogOutIcon, MenuIcon, ShieldIcon, MicrophoneIcon, IconC } from '@/components/ui/Icons/icons';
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
    // { href: routes.home, label: t('nav.home'), icon: <HomeIcon /> },
    { href: routes.explore, label: t('nav.explore'), icon: <SearchIcon /> },
    ...(isAuthenticated ? [{ href: routes.upload, label: t('nav.upload'), icon: <UploadIcon /> }] : []),
  ];

  const isActive = (href: string) => pathname === href;

  const handleLogout = () => {
    logout();
    router.push(routes.home);
  };

  return (
    <div className={styles.inner}>
      {/* Logo */}
      <Link href={routes.home} className={styles.logo}>
        <div className={styles.logoIcon}><IconC /></div>
        <span className={styles.logoText}>PodCamp</span>
      </Link>

      <div className={styles.navContainer}>
        {/* Desktop Navigation */}
        {/* <nav className={styles.nav}>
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
      </nav> */}

        {/* Actions */}
        <div className={styles.actions}>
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
          {/* Theme toggle */}
          {themeMounted && (
            <button
              className={styles.iconBtn}
              onClick={toggleTheme}
              aria-label="Toggle theme"
              title={theme === 'dark' ? t('settings.light') : t('settings.dark')}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
          )}

          {/* Language toggle */}
          {localeMounted && (
            <button
              className={`${styles.iconBtn} ${styles.langToggle}`}
              onClick={toggleLocale}
              aria-label="Toggle language"
            >
              {locale === 'tr' ? 'TR' : 'EN'}
            </button>
          )}

          {/* Auth state */}
          {isAuthenticated && user ? (
            <>
              {user.role === 'Admin' && (
                <Link href="/admin">
                  <button className={styles.iconBtn} title="Admin Panel" aria-label="Admin Panel">
                    <ShieldIcon />
                  </button>
                </Link>
              )}
              <Link href={routes.profile(user.username)} className={styles.avatar} title={user.username}>
                {user.firstName.charAt(0).toUpperCase()}
              </Link>

              {/* <Link href="/settings">
                  <button className={styles.iconBtn} title={t('nav.settings') || 'Settings'} aria-label="Settings">
                    <SettingsIcon />
                  </button>
                </Link> */}

              <button className={styles.iconBtn} onClick={handleLogout} title={t('nav.logout')} aria-label="Log Out">
                <LogOutIcon />
              </button>
            </>
          ) : (
            <>
              <Link href={routes.login}>
                <button className={styles.iconBtn} title={t('nav.login')} aria-label="Log In">
                  <UserIcon />
                </button>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>

  );
}
