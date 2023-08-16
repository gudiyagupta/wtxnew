import styles from './page.module.css';

/* eslint-disable-next-line */
export interface IdProps {}

export function Id(props: IdProps) {
  return (
    <div className={styles['container']}>
      <h1>Welcome to Id!</h1>
    </div>
  );
}

export default Id;
