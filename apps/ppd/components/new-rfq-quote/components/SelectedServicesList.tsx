'use client';

import React, { useEffect, useRef, useState } from 'react';
import styles from './selected-services-list.module.css';

type SelectedService = {
  id: string;
  title: string;
  shortDescription?: string;
  thumbnailUrl?: string;
};

type SelectedServicesListProps = {
  services: SelectedService[];
  onRemove: (id: string) => void;
};

const SelectedServicesList = ({ services, onRemove }: SelectedServicesListProps) => {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!services.length) return null;

  return (
    <div className={styles.list} ref={containerRef}>
      {services.map((service) => (
        <div key={service.id} className={styles.item}>
          <div className={styles.card}>
            <div className={styles.details}>
              <div className={styles.thumb}>
                {service.thumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={service.thumbnailUrl} alt={service.title} />
                ) : null}
              </div>
              <div>
                <div className={styles.textTitle}>{service.title}</div>
                {service.shortDescription && (
                  <div className={styles.textSubtitle}>{service.shortDescription}</div>
                )}
              </div>
            </div>
            <div className={styles.menuWrap}>
              <button
                type="button"
                className={styles.menuButton}
                onClick={() => setOpenMenuId((prev) => (prev === service.id ? null : service.id))}
              >
                <i className="bi bi-three-dots-vertical"></i>
              </button>
              {openMenuId === service.id && (
                <div className={styles.menu}>
                  <button
                    type="button"
                    className={styles.menuItem}
                    onClick={() => {
                      onRemove(service.id);
                      setOpenMenuId(null);
                    }}
                  >
                    Remove Service
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SelectedServicesList;
