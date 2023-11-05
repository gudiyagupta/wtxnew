'use client';

import { Auth } from 'aws-amplify';
import { usePathname, useRouter } from 'next/navigation';

const AccountLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await Auth.signOut();
    window.location.href = "/";
  }

  return (
    <div className='container-fluid'>
      <div className='row mx-1'>
        <aside className="col-lg-3 col-md-12 mb-6 mb-md-0 border-end">
          <div className="d-flex flex-column gap-2 mt-8">
            <ul className="nav flex-column nav-pills nav-pills-dark row gx-10">
              <li className="nav-item">
                <a className={`nav-link ${pathname === '/orders' ? 'active' : ''} cursor-pointer`} href='/orders'>
                  <i className="feather-icon icon-bell me-2"></i> My Orders
                </a>
              </li>
              <li className="nav-item">
                <a className={`nav-link ${pathname === '/profile' ? 'active' : ''} cursor-pointer`} href='/profile'>
                  <i className="feather-icon icon-shopping-bag me-2"></i> Buyers Profile
                </a>
              </li>
              <li className="nav-item">
                <a className={`nav-link ${pathname === '/personal-profile' ? 'active' : ''} cursor-pointer`} href='/personal-profile'>
                  <i className="feather-icon icon-settings me-2"></i>My Profile
                </a>
              </li>
              <li className="nav-item">
                <a className={`nav-link ${pathname === '/setting' ? 'active' : ''} cursor-pointer`} href='/setting'>
                  <i className="feather-icon icon-credit-card me-2"></i>Settings
                </a>
              </li>
              <li className="nav-item">
                <a className={`nav-link ${pathname === '/address' ? 'active' : ''} cursor-pointer`} href='/address'>
                  <i className="feather-icon icon-map-pin me-2"></i>Address
                </a>
              </li>
              <li className="nav-item">
                <a className={`nav-link ${pathname === '/notification' ? 'active' : ''} cursor-pointer`} href='/notification'>
                  <i className="feather-icon icon-bell me-2"></i>Notification
                </a>
              </li>
              <li className="nav-item">
                <hr></hr>
              </li>
              <li className="nav-item">
                <button className="nav-link " onClick={() => handleLogout()}>
                  <i className="feather-icon icon-log-out me-2"></i>Log out
                </button>
              </li>
            </ul>
          </div>
      </aside>
      <section className="col-lg-9 col-md-12">{children}</section>
      </div>
      
      {/* Modal for Delete Account */}
      <div>
        <div
          className="modal fade"
          id="deleteAccount"
          tabIndex={-1}
          role="dialog"
          aria-labelledby="deleteAccountTitle"
          aria-hidden="true"
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title" id="deleteAccountTitle">
                  Confirm to Delete Account
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  data-bs-dismiss="modal"
                  aria-label="Close"
                ></button>
              </div>
              <div className="modal-body">
                Are you sure you want to delete this account?
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-success"
                  data-bs-dismiss="modal"
                >
                  No
                </button>
                <button type="button" className="btn btn-danger">
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountLayout;
