'use client'

import React, { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import Cookies from 'js-cookie'
import items from '../../data/admin_menu'
import './admin.css'

export function AdminMenu(): JSX.Element {
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    const onBoardingStatus = Cookies.get('onboardedStatus') || null
    if (onBoardingStatus === 'false') {
      window.location.href = '/onboarding'
    }
  }, [])

  return (
    <div className="simplebar-content" style={{ padding: '0px' }}>
      <ul className="navbar-nav flex-column">
        <div>
          {items &&
            items.map((item: any, index: number) => {
              const isActive = pathname === item?.href
              return (
                <li
                  className={`nav-item ${isActive ? 'menu-background rounded' : ''}`}
                  key={index}
                >
                  {/* Use Link for prefetching but render an <a> so we can intercept click */}
                  <li className="nav-item" data-bs-dismiss="offcanvas">
                  <Link href={item.href} legacyBehavior>
                    <a
                      className="nav-link"
                      href={item.href}
                    >
                      <div className="d-flex align-items-center">
                        <span className="nav-link-icon">
                          <img
                            src={item?.iconBlack?.src ?? item?.icon?.src ?? ''}
                            alt={item?.name ?? 'icon'}
                            width={20}
                            height={20}
                          />
                        </span>
                        <span className={`nav-link-text ${isActive ? 'menu-active' : ''}`}>
                          {item.name}
                        </span>
                      </div>
                    </a>
                  </Link>
                  </li>
                </li>
              )
            })}
        </div>

        <div className="mt-5">
          <li className="nav-item">
            <a
              className="nav-link"
              target="_blank"
              rel="noreferrer"
              href="https://testflight.apple.com/join/Lqom7mZE"
            >
              <div className="d-flex align-items-center">
                <span className="nav-link-icon">
                  <i className="bi bi-apple" />
                </span>
                <span className="nav-link-text">Apple Store</span>
              </div>
            </a>
          </li>

          <li className="nav-item">
            <a
              className="nav-link"
              target="_blank"
              rel="noreferrer"
              href="https://appdistribution.firebase.google.com/pub/i/4f8391a88051acde"
            >
              <div className="d-flex align-items-center">
                <span className="nav-link-icon">
                  <i className="bi bi-google-play" />
                </span>
                <span className="nav-link-text">Google Play Store</span>
              </div>
            </a>
          </li>
        </div>
      </ul>
    </div>
  )
}

export default AdminMenu
