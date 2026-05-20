'use client';

import React from 'react';
import styles from './Card.module.css';

type CardVariant = 'default' | 'elevated' | 'glass' | 'compact';

export interface CardProps<T extends React.ElementType = 'div'> {
  as?: T;
  variant?: CardVariant;
  hoverable?: boolean;
  clickable?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Card<T extends React.ElementType = 'div'>({
  as,
  variant = 'default',
  hoverable = false,
  clickable = false,
  className = '',
  children,
  ...props
}: CardProps<T> & Omit<React.ComponentPropsWithoutRef<T>, keyof CardProps<T>>) {
  const Component = as || 'div';
  const classNames = [
    styles.card,
    variant !== 'default' ? styles[variant] : '',
    hoverable ? styles.hoverable : '',
    clickable ? styles.clickable : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <Component className={classNames} {...props}>
      {children}
    </Component>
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
