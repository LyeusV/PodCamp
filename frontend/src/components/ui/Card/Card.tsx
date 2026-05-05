'use client';

import React from 'react';
import styles from './Card.module.css';

type CardVariant = 'default' | 'elevated' | 'glass' | 'compact';

interface CardProps {
  variant?: CardVariant;
  hoverable?: boolean;
  clickable?: boolean;
  onClick?: () => void;
  className?: string;
  children: React.ReactNode;
}

export function Card({
  variant = 'default',
  hoverable = false,
  clickable = false,
  onClick,
  className = '',
  children,
}: CardProps) {
  const classNames = [
    styles.card,
    variant !== 'default' ? styles[variant] : '',
    hoverable ? styles.hoverable : '',
    clickable ? styles.clickable : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={classNames} onClick={onClick}>
      {children}
    </div>
  );
}

// Sub-components
export function CardImage({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return <img src={src} alt={alt} className={`${styles.cardImage} ${className}`} />;
}

export function CardBody({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`${styles.cardBody} ${className}`}>{children}</div>;
}

export function CardFooter({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`${styles.cardFooter} ${className}`}>{children}</div>;
}
