'use client';

import styles from './ServiceUnavailable.module.css';

interface ServiceUnavailableProps {
  title?: string;
  message?: string;
  showButton?: boolean;
  buttonText?: string;
  buttonHref?: string;
}

export const ServiceUnavailable = ({
  title = 'Service Unavailable',
  message = 'The service you are looking for is currently unavailable or has been disabled by the provider.',
  showButton = true,
  buttonText = 'Back to Dashboard',
  buttonHref = '/app/dashboard',
}: ServiceUnavailableProps) => {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.icon}>⚠️</div>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.message}>{message}</p>
        {showButton && (
          <button
            className={styles.button}
            onClick={() => (window.location.href = buttonHref)}
          >
            {buttonText}
          </button>
        )}
      </div>
    </div>
  );
};
