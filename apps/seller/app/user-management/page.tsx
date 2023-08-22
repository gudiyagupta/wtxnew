import styles from './page.module.css';

/* eslint-disable-next-line */
export interface UserManagementProps {}

export function UserManagement(props: UserManagementProps) {
  return (
    <div className={styles['container']}>
      <h1>Welcome to UserManagement!</h1>
    </div>
  );
}

export default UserManagement;
