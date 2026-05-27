'use client';

import { useState, useCallback } from 'react';

interface ModalState {
  isOpen: boolean;
  type: 'warning' | 'danger' | 'info' | 'success' | 'error';
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  errorCode?: string;
  autoClose?: number;
  onConfirm?: () => void | Promise<void>;
}

const initialState: ModalState = {
  isOpen: false,
  type: 'info',
  title: '',
  message: '',
};

export function useModal() {
  const [modalState, setModalState] = useState<ModalState>(initialState);
  const [loading, setLoading] = useState(false);

  const closeModal = useCallback(() => {
    setModalState(prev => ({ ...prev, isOpen: false }));
    setLoading(false);
  }, []);

  const showConfirm = useCallback((options: {
    title: string;
    message: string;
    type?: 'warning' | 'danger';
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void | Promise<void>;
  }) => {
    setModalState({
      isOpen: true,
      type: options.type || 'warning',
      title: options.title,
      message: options.message,
      confirmText: options.confirmText,
      cancelText: options.cancelText,
      onConfirm: options.onConfirm,
    });
  }, []);

  const showSuccess = useCallback((message: string, title?: string) => {
    setModalState({
      isOpen: true,
      type: 'success',
      title: title || 'Başarılı',
      message,
      autoClose: 2500,
    });
  }, []);

  const showError = useCallback((message: string, errorCode?: string) => {
    setModalState({
      isOpen: true,
      type: 'error',
      title: 'Hata',
      message,
      errorCode,
    });
  }, []);

  const handleConfirm = useCallback(async () => {
    if (!modalState.onConfirm) return;
    setLoading(true);
    try {
      await modalState.onConfirm();
    } catch (err: any) {
      const errorMessage = err?.response?.data?.error || err?.message || 'Bir hata oluştu';
      const errorCode = err?.response?.status?.toString();
      closeModal();
      // Show error after closing confirm modal
      setTimeout(() => {
        setModalState({
          isOpen: true,
          type: 'error',
          title: 'Hata',
          message: errorMessage,
          errorCode,
        });
      }, 250);
      return;
    }
    setLoading(false);
    closeModal();
  }, [modalState.onConfirm, closeModal]);

  return {
    modalState,
    loading,
    closeModal,
    showConfirm,
    showSuccess,
    showError,
    handleConfirm,
  };
}
