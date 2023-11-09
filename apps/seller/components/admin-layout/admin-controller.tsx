'use client';
import { usePathname } from 'next/navigation';
const items = require('./../../data/admin_menu.json');


const AdminController = () => {
  const pathname = usePathname();


  return (
    <div className='simplebar-content' style={{ padding: '0px' }}>
    <ul className='navbar-nav flex-column'>
      {
        items && items.map((item: any, index: number) => {
          return (
            <li className='nav-item' key={index}>
              <a className={`nav-link ${item.href == pathname ? 'active' : ''}`} href={item.href}>
                <div className='d-flex align-items-center'>
                  <span className='nav-link-icon'>
                    <i className={`bi bi-${item.icon}`} />
                  </span>
                  <span className='nav-link-text'>{item.name}</span>
                </div>
              </a>
            </li>
          )
        })
      }
    </ul>
  </div>
  )
}

export default AdminController
