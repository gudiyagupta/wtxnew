const items = require('./../../data/admin_menu.json');

export function AdminMenu() {
  return (
    <div className='simplebar-content' style={{ padding: '0px' }}>
      <ul className='navbar-nav flex-column'>
        {
          items && items.map((item: any, index: number) => {
            return (
              <li className='nav-item' key={index}>
                <a className='nav-link' href={item.href}>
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
        <li className='nav-item' >
        <a className='nav-link' href="#">
            <div className='d-flex align-items-center'>
              <span className='nav-link-icon'>
                <i className={`bi bi-box-arrow-left`} />
              </span>
              <span className='nav-link-text'>Logout</span>
            </div>
            </a>
        </li>
      </ul>
    </div >
  );
}

export default AdminMenu;