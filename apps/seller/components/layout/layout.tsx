/* eslint-disable */
import { Amplify } from 'aws-amplify';
import LeftNav from '../../../../libs/shared/ui/src/components/left-nav/left-nav';
import TopNav from '../../../../libs/shared/ui/src/components/top-nav/top-nav';
import awsExports from 'src/aws-exports';
import leftNavData from '../data/sideMenu.json'

export interface LayoutProps {
  children: React.ReactNode;
}

export function Layout(props: LayoutProps) {
  Amplify.configure(awsExports);
  return (
    <div className='p-0 m-0'>
      <TopNav />
      <div className="main-wrapper">
        <LeftNav SideNav={leftNavData} />
        <main className="main-content-wrapper">
          <section className="container">{props.children}</section>
        </main>
      </div>
    </div>
  );
}

export default Layout;
