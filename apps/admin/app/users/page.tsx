/* eslint-disable */
"use client"

import styles from './page.module.css';


export interface UsersProps {}

export function Users(props: UsersProps) {
  return (
    <div className={styles['container']}>
      <h1>Welcome to Users!</h1>
    </div>
  );
}

export default Users;
