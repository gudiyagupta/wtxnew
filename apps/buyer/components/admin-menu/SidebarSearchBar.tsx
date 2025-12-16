'use client';
import { useRouter } from 'next/navigation';
import styles from './SidebarSearchBar.module.css';

export default function SidebarSearchBar() {
  const router = useRouter();

  const handleSearchClick = () => {
    window.location.href = '/search-page';
    // Navigate to product search page or open search modal
  };

  return (
    <div className={styles.searchBarContainer}>
      <button
        type="button"
        className={styles.searchButton}
        onClick={handleSearchClick}
        aria-label="Find Products"
      >
        <i className={`bi bi-search ${styles.searchIcon}`}></i>
        <span className={styles.searchText}>Find Products</span>
      </button>
    </div>
  );
}

