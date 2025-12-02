import React from 'react';
import clsx from 'clsx';
import styles from './profile.module.css';

interface ProfileCardProps {
  title?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  title,
  actions,
  children,
  className,
  bodyClassName,
}) => (
  <section className={clsx(styles.card, className)}>
    {(title || actions) && (
      <header className={styles.cardHeader}>
        {title ? <h3 className={styles.cardTitle}>{title}</h3> : <span />}
        {actions ? <div className={styles.cardActions}>{actions}</div> : null}
      </header>
    )}
    <div className={clsx(styles.cardBody, bodyClassName)}>{children}</div>
  </section>
);

export interface ProfileField {
  label: string;
  value: React.ReactNode;
}

interface ProfileInfoGridProps {
  fields: ProfileField[];
  columns?: 1 | 2;
  layout?: 'stack' | 'inline';
}

export const ProfileInfoGrid: React.FC<ProfileInfoGridProps> = ({
  fields,
  columns = 2,
  layout = 'stack',
}) => {
  const containerClasses = [styles.infoGrid];
  if (layout === 'inline') {
    containerClasses.push(styles.inlineGrid);
  } else {
    containerClasses.push(columns === 1 ? styles.cols1 : styles.cols2);
  }

  return (
    <dl className={clsx(containerClasses)}>
      {fields.map((field, index) => (
        <div
          className={clsx(
            styles.field,
            layout === 'inline' && styles.fieldInline
          )}
          key={`${field.label}-${index}`}
        >
          <dt>{field.label}</dt>
          <dd>{field.value ?? 'N/A'}</dd>
        </div>
      ))}
    </dl>
  );
};

