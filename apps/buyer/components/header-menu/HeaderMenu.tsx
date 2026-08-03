'use client';
import { useState, useEffect, useRef } from 'react';
import { CategoryDropdown } from './CategoryDropdown';
import { FeaturedSection } from './FeaturedSection';
import { TradeAssurance } from './TradeAssurance';
import { BuyerCentral } from './BuyerCentral';
import { BecomeSupplier } from './BecomeSupplier';
import { HelpCenter } from './HelpCenter';
import { GetApp } from './GetApp';
import Gox from './Gox';
import Ppd from './Ppd';
import AskAi from './AskAi';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_PRODUCT_CATEGORY_VIEW } from 'apps/buyer/constants/mix_panel_constant';
import { ShowHeaderMenu } from 'apps/buyer/utils/constants';
import { usePathname } from 'next/navigation';
import Cookies from 'js-cookie';
import PayX from './Payx';


interface HeaderMenuProps {
  /** Mobile-only: whether the hamburger-collapsed menu is expanded. */
  isMobileOpen?: boolean;
}

export function HeaderMenu({ isMobileOpen = false }: HeaderMenuProps) {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const handleDropdownToggle = (dropdownName: string) => {
    setActiveDropdown((prevActive) =>
      prevActive === dropdownName ? null : dropdownName
    );
  };
  const getLoggedUser = () => {
    return Cookies.get('accessToken') || '';
  };
  const token = getLoggedUser()
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    // Collapsing the mobile menu also closes whichever dropdown was expanded
    if (!isMobileOpen) {
      setActiveDropdown(null);
    }
  }, [isMobileOpen]);

  return (
    <nav className={`navbar navbar-expand navbar-light bg-white py-1 ${pathname === '/' ? 'mt-2' : 'mt-0 mt-md-4'} border-top shadow-sm d-flex justify-content-center p-0 new-header-menu-css buyer-header-menu ${isMobileOpen ? 'buyer-header-menu--open' : ''}`}>
      <div className="container-fluid px-3">
        <div
          className="d-flex align-items-center justify-content-center w-100 buyer-header-menu-inner"
          ref={menuRef}
        >
          <div className="me-3 category-dropdown-container buyer-header-menu-category">
            <CategoryDropdown
              isOpen={activeDropdown === 'category'}
              onToggle={() => {
                handleDropdownToggle('category');
                // trackMixpanelEvent(BUYER_PRODUCT_CATEGORY_VIEW)
              }}
            />
          </div>

          <div className="d-flex flex-row menu-items-container">
            <div className={`nav-item ${pathname === '/' ? 'menu-home' : ShowHeaderMenu(pathname) ? 'menu-inner' : ''} mx-1`}>
              <FeaturedSection
                isOpen={activeDropdown === 'featured'}
                onToggle={() => handleDropdownToggle('featured')}
              />
            </div>
            <div className={`nav-item ${pathname === '/' ? 'menu-home' : ShowHeaderMenu(pathname) ? 'menu-inner' : ''} mx-1`}>
              <TradeAssurance
                isOpen={activeDropdown === 'trade'}
                onToggle={() => handleDropdownToggle('trade')}
              />
            </div>
            <div className={`nav-item ${pathname === '/' ? 'menu-home' : ShowHeaderMenu(pathname) ? 'menu-inner' : ''} mx-1`}>
              <BuyerCentral
                isOpen={activeDropdown === 'buyer'}
                onToggle={() => handleDropdownToggle('buyer')}
              />
            </div>
            <div className="nav-item mx-1">
              <BecomeSupplier
                isOpen={activeDropdown === 'supplier'}
                onToggle={() => handleDropdownToggle('supplier')}
              />
            </div>
            <div className="nav-item mx-1">
              <Ppd isOpen={activeDropdown === 'ppd'} />
            </div>
            <div className="nav-item mx-1">
              <Gox
                isOpen={activeDropdown === 'gox'}
              // onToggle={() => handleDropdownToggle('gox')}
              />
            </div>
            <div className="nav-item mx-1">
              <PayX isOpen={activeDropdown === 'payx'} />
            </div>
            <div className="nav-item mx-1">
              <AskAi isOpen={activeDropdown === 'askai'} />
            </div>
            {
              token &&
              <div className={`nav-item ${pathname === '/' ? 'menu-home' : ShowHeaderMenu(pathname) ? 'menu-inner' : ''} mx-1`}>
                <HelpCenter
                  isOpen={activeDropdown === 'help'}
                  onToggle={() => handleDropdownToggle('help')}
                />
              </div>
            }
            {/* <div className="nav-item mx-1">
              <GetApp
                isOpen={activeDropdown === 'app'}
                onToggle={() => handleDropdownToggle('app')}
              />
            </div> */}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default HeaderMenu;
