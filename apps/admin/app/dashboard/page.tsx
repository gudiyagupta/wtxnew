import Layout from 'apps/admin/components/layout/layout';
import styles from './page.module.css';

/* eslint-disable-next-line */
export interface DashboardProps {}

export function Dashboard(props: DashboardProps) {
  return (
    <Layout>
      <div className={styles['container']}>
        <h1>Welcome to Dashboard!</h1>
      </div>
    </Layout>
  );
}

export default Dashboard;