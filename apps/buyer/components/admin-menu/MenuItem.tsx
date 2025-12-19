'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './MenuItem.module.css';

interface MenuItemProps {
  name: string;
  href: string;
  icon: any;
  badge?: number | null;
  onClick?: () => void;
}

export default function MenuItem({
  name,
  href,
  icon,
  badge,
  onClick,
}: MenuItemProps) {
  const pathname = usePathname();
  const isActive =
    pathname === href ||
    pathname.startsWith(href + '/') ||
    (href.includes('?') && pathname.includes(href.split('?')[0]));

  return (
    <li
      className={`${styles.navItem} ${isActive ? styles.active : ''}`}
      data-bs-dismiss="offcanvas"
    >
      <Link className={styles.navLink} href={href} onClick={onClick}>
        <div className={styles.navLinkContent}>
          <span className={styles.navLinkIcon}>
            <img src={icon.src} alt={name} width={24} height={24} />
            {/* <i className={`bi bi-${icon}`}></i> */}
          </span>
          <span className={styles.navLinkText}>{name}</span>
        </div>
        {badge !== null && badge !== undefined && badge > 0 && (
          <span className={`${styles.badge} ${badge > 9 ? styles.badgeDouble : ''}`}>
            {badge > 99 ? '99+' : badge}
          </span>
        )}
      </Link>
    </li>
  );
}

