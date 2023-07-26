import styles from './left-nav.module.css';

/* eslint-disable-next-line */
export interface LeftNavProps {}

export function LeftNav(props: LeftNavProps) {
  return (
    <nav className="navbar-vertical-nav d-none d-xl-block ">
      <div className="navbar-vertical">
        <div className="px-4 py-5">
          <a href="../index.html" className="navbar-brand">
            <img src="../assets/images/logo/freshcart-logo.svg" alt="" />
          </a>
        </div>
        <div className="navbar-vertical-content flex-grow-1 simplebar-scrollable-y"></div>
      </div>
    </nav>
  );
}

export default LeftNav;
