"use client"
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutBtn from "../../components/logout/Logout";

export function AdminMenu({items}:any) {
  const pathname = usePathname();
  return (
    <div className='simplebar-content' style={{ padding: '0px' }}>
      <ul className='navbar-nav flex-column'>
        {
          items && items.map((item: any, index: number) => {
            return (
              <li className={`nav-item ${pathname === item?.href && 'bg-primary-subtle rounded'}`} key={index}>
                <Link className='nav-link' href={item.href}>
                  <div className='d-flex align-items-center'>
                    <span className='nav-link-icon'>
                      <i className={`bi bi-${item.icon}`} />
                    </span>
                    <span className='nav-link-text'>{item.name}</span>
                  </div>
                </Link>
              </li>
            )
          })
        }
        <LogoutBtn/>
      </ul>
    </div >
  );
}

export default AdminMenu;