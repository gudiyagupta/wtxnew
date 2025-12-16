import styles from './no-result.module.css';
export const NoResult = ({ title }: { title: string }) => {
  return (
    <div className={styles.emptyResult}>
      <h2 className={styles.emptyResultTitle}>{title}</h2>
    </div>
  );
};