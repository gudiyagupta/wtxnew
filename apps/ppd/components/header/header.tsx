'use client';
import Link from 'next/link';
import AuthControl from '../auth-control/auth-control';
import HeaderCartCounter from './headerCartCounter';

function Header() {
  return (
    <div className="border-bottom sticky-top bg-white">
      <div className="container-fluid px-4 px-lg-5">
        <div className="d-flex align-items-center justify-content-between" style={{ height: 64 }}>
          {/* Logo */}
          <Link className="navbar-brand mb-0 flex-shrink-0" href="/">
            <img
              src="https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png"
              alt="WTX-Logo"
              width={150}
              className="ppd-header-logo"
            />
          </Link>

          {/* Nav links — desktop only, centred between logo and auth */}
          <nav className="d-none d-lg-flex align-items-center gap-4 mx-auto">
            <a href="#problem" className="ppd-header-nav-link">Problem</a>
            <a href="#how" className="ppd-header-nav-link">How It Works</a>
            <a href="#connect" className="ppd-header-nav-link">Connect Order</a>
            <a href="#trust" className="ppd-header-nav-link">Trust</a>
          </nav>

          {/* Auth controls */}
          <div className="d-flex align-items-center flex-shrink-0">
            <HeaderCartCounter />
            <AuthControl />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Header;
