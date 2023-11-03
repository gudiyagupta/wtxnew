/* eslint-disable @nx/enforce-module-boundaries */
'use client';
import Layout from 'apps/buyer/components/PublicLayout/PublicLayout';
import { usePathname } from 'next/navigation';
import { useRouter } from 'next/navigation';

const AccountLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <Layout>
      <div className=" row gx-10">
        <aside className="col-lg-3 col-md-12 mb-6 mb-md-0">
          <div className="d-flex flex-column gap-2 mt-8">
          <button
              className={`btn ${
                pathname === '/profile' ? 'btn-primary' : 'btn-light'
              } w-100`}
              onClick={() => router.push('/profile')}
            >
              Edit Buyer Profile
            </button>
            <button
              className={`btn ${
                pathname === '/personal-profile' ? 'btn-primary' : 'btn-light'
              } w-100`}
              onClick={() => router.push('/personal-profile')}
            >
              Edit Personal Profile
            </button>
            <button
              className={`btn ${
                pathname.includes('/orders') ? 'btn-primary' : 'btn-light'
              } w-100`}
              onClick={() => router.push('/orders')}
            >
              Orders
            </button>
            <button
              className={`btn ${
                pathname === '/savedAddresses' ? 'btn-primary' : 'btn-light'
              } w-100`}
            >
              Saved Addresses
            </button>
            {/* <button
              className={`btn ${
                pathname === '/privacyAndSecurity' ? 'btn-primary' : 'btn-light'
              } w-100`}
            >
              Privacy and Security
            </button>
            <button className={`btn btn-light w-100`}>Help and Support</button>
            <button className={`btn btn-light w-100`}>Logout</button>
            <button
              className={`btn btn-danger w-100`}
              data-bs-toggle="modal"
              data-bs-target="#deleteAccount"
            >
              Delete Account
            </button> */}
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
    </Layout>
  );
};

export default AccountLayout;
