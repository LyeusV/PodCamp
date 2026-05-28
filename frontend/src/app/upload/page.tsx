'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/ui/Button';
import { Input, TextArea } from '@/components/ui/Input';
import { useLocale } from '@/hooks/useLocale';
import { useAuthStore } from '@/store/authStore';
import { podcastService, categoryService } from '@/services/podcastService';
import { Category } from '@/types';
import { config } from '@/constants/config';
import { routes } from '@/constants/routes';
import { MicrophoneIcon } from '@/components/ui/Icons/icons';
import styles from './upload.module.css';

export default function UploadPage() {
  const router = useRouter();
  const { t, mounted } = useLocale();
  const { isAuthenticated, loadUser } = useAuthStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    if (mounted && !isAuthenticated) {
      router.push(routes.login);
    }
  }, [mounted, isAuthenticated, router]);

  useEffect(() => {
    categoryService.getAll().then(setCategories).catch(() => {});
  }, []);

  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > config.maxFileSize) {
      setError(t('podcast.maxSize'));
      return;
    }

    setAudioFile(file);
    setError('');

    const audio = new Audio();
    audio.src = URL.createObjectURL(file);
    audio.addEventListener('loadedmetadata', () => {
      let dur = audio.duration;
      if (!isFinite(dur) || isNaN(dur)) dur = 0;
      setDuration(Math.floor(dur));
      URL.revokeObjectURL(audio.src);
    });
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioFile || !title || !categoryId) return;

    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('Title', title);
    formData.append('Description', description);
    formData.append('CategoryId', categoryId);
    formData.append('Duration', duration.toString());
    formData.append('AudioFile', audioFile);
    if (coverFile) {
      formData.append('CoverImage', coverFile);
    }

    try {
      await podcastService.create(formData, (val) => setProgress(val));
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  if (!mounted) return null;

  if (success) {
    return (
      <>
        <main className={styles.page}>
          <div className={styles.container}>
            <div className={styles.successCard}>
              <div className={styles.successIcon}>🎉</div>
              <h2 className={styles.successTitle}>{t('podcast.uploadSuccess')}</h2>
              <p className={styles.successText}>{title}</p>
              <div className={styles.successActions}>
                <Button variant="gradient" onClick={() => router.push(routes.explore)}>
                  {t('nav.explore')}
                </Button>
                <Button variant="secondary" onClick={() => {
                  setSuccess(false);
                  setTitle('');
                  setDescription('');
                  setAudioFile(null);
                  setCoverFile(null);
                  setCoverPreview(null);
                }}>
                  {t('podcast.upload')}
                </Button>
              </div>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <main className={styles.page}>
        <div className={styles.container}>
          <div className={styles.header}>
            <h1 className={styles.title}>📤 {t('podcast.upload')}</h1>
            <p className={styles.subtitle}>{t('podcast.maxSize')}</p>
          </div>

          <form className={styles.form} onSubmit={handleSubmit}>
            {error && (
              <div style={{ padding: '12px', background: 'var(--color-error-light)', color: 'var(--color-error)', borderRadius: '10px', fontSize: '14px' }}>
                {error}
              </div>
            )}

            {/* Audio file upload */}
            <div className={`${styles.uploadZone} ${audioFile ? styles.hasFile : ''}`}>
              <input
                type="file"
                accept=".mp3,.wav,.ogg"
                onChange={handleAudioChange}
                className={styles.fileInput}
              />
              <div className={styles.uploadIcon}>{audioFile ? '✅' : '🎵'}</div>
              <div className={styles.uploadText}>
                {audioFile ? audioFile.name : t('podcast.file')}
              </div>
              <div className={styles.uploadHint}>
                MP3, WAV, OGG — Max 150MB
              </div>
              {audioFile && (
                <div className={styles.fileName}>
                  📁 {(audioFile.size / (1024 * 1024)).toFixed(1)} MB
                  {duration > 0 && ` — ${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, '0')}`}
                </div>
              )}
            </div>

            {/* Cover + fields */}
            <div className={styles.coverUpload}>
              <div className={styles.coverPreview}>
                {coverPreview ? <img src={coverPreview} alt="Cover" /> : <MicrophoneIcon />}
              </div>
              <div className={styles.coverRight}>
                <div className={`${styles.uploadZone} ${coverFile ? styles.hasFile : ''}`} style={{ padding: 'var(--spacing-lg)' }}>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={handleCoverChange}
                    className={styles.fileInput}
                  />
                  <div className={styles.uploadText} style={{ fontSize: '14px' }}>
                    {coverFile ? coverFile.name : t('podcast.cover')}
                  </div>
                  <div className={styles.uploadHint}>JPG, PNG, WebP</div>
                </div>
              </div>
            </div>

            {/* Title */}
            <Input
              label={t('podcast.title')}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('podcast.title')}
              required
            />

            {/* Description */}
            <TextArea
              label={t('podcast.description')}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('podcast.description')}
              rows={4}
            />

            {/* Category */}
            <div className={styles.fieldGroup}>
              <label className={styles.label}>{t('podcast.category')}</label>
              <select
                className={styles.select}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
              >
                <option value="">{t('podcast.category')}...</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            {/* Upload progress */}
            {uploading && (
              <div className={styles.progressWrapper}>
                <div className={styles.progressBar}>
                  <div className={styles.progressFill} style={{ width: `${progress}%` }} />
                </div>
                <div className={styles.progressText}>{t('podcast.uploading')}</div>
              </div>
            )}

            {/* Submit */}
            <Button
              type="submit"
              variant="gradient"
              size="xl"
              fullWidth
              loading={uploading}
              disabled={!audioFile || !title || !categoryId}
            >
              📤 {t('podcast.upload')}
            </Button>
          </form>
        </div>
      </main>
    </>
  );
}
