'use client';

import React, { useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import styles from './ConfirmModal.module.css';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void | Promise<void>;
  title: string;
  message: string;
  type?: 'warning' | 'danger' | 'info' | 'success' | 'error';
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
  errorCode?: string;
  autoClose?: number;
}

function ModalIcon({ type }: { type: string }) {
  const iconClass = `${styles.iconWrapper} ${styles[type] || styles.info}`;

  if (type === 'success') {
    return (
      <div className={iconClass}>
        <svg className={styles.iconSvg} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path className={styles.checkPath} d="M5 13l4 4L19 7" />
        </svg>
      </div>
    );
  }

  if (type === 'error' || type === 'danger') {
    return (
      <div className={iconClass}>
        <svg className={styles.iconSvg} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </div>
    );
  }

  if (type === 'warning') {
    return (
      <div className={iconClass}>
        <svg className={styles.iconSvg} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="9" x2="12" y2="13" />
          <circle cx="12" cy="17" r="0.5" fill="currentColor" />
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        </svg>
      </div>
    );
  }

  // info
  return (
    <div className={iconClass}>
      <svg className={styles.iconSvg} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    </div>
  );
}

export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  type = 'warning',
  confirmText = 'Onayla',
  cancelText = 'İptal',
  loading = false,
  errorCode,
  autoClose,
}: ConfirmModalProps) {
  // Auto-close for success type
  useEffect(() => {
    if (isOpen && autoClose && type === 'success') {
      const timer = setTimeout(onClose, autoClose);
      return () => clearTimeout(timer);
    }
  }, [isOpen, autoClose, type, onClose]);

  const isConfirmType = type === 'warning' || type === 'danger' || type === 'info';
  const hasConfirm = isConfirmType && onConfirm;

  const footer = hasConfirm ? (
    <div className={styles.footer}>
      <Button variant="secondary" onClick={onClose} disabled={loading}>
        {cancelText}
      </Button>
      <Button
        variant={type === 'danger' ? 'danger' : 'primary'}
        onClick={onConfirm}
        disabled={loading}
      >
        {loading && <span className={styles.spinner} />}
        {confirmText}
      </Button>
    </div>
  ) : (
    <div className={`${styles.footer} ${styles.centered}`}>
      <Button variant="secondary" onClick={onClose}>
        Kapat
      </Button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={footer}
    >
      <div className={styles.content}>
        <ModalIcon type={type} />
        <p className={styles.message}>{message}</p>
        {errorCode && (
          <span className={styles.errorCode}>Hata Kodu: {errorCode}</span>
        )}
      </div>
    </Modal>
  );
}
