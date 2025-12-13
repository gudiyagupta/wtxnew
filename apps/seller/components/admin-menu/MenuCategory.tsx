'use client';
import styles from './MenuCategory.module.css';
import MenuItem from './MenuItem';

interface MenuItemData {
  name: string;
  href: string;
  icon: string;
  badge?: number | null;
}

interface MenuCategoryProps {
  title: string;
  items: MenuItemData[];
  onItemClick?: () => void;
}

export default function MenuCategory({
  title,
  items,
  onItemClick,
}: MenuCategoryProps) {
  return (
    <div className={styles.menuCategory}>
      <div className={styles.menuCategoryTitle}>{title}</div>
      <ul className={styles.navbarNav}>
        {items.map((item, index) => (
          <MenuItem
            key={index}
            name={item.name}
            href={item.href}
            icon={item.icon}
            badge={item.badge}
            onClick={onItemClick}
          />
        ))}
      </ul>
    </div>
  );
}

