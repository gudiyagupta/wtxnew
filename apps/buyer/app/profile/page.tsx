/* eslint-disable*/
import Layout from 'apps/buyer/components/layout/layout';
import styles from './page.module.css';


export interface ProfileProps { }

export function Profile(props: ProfileProps) {
  return (
    <div className={styles['container']}>
      <Layout>  <div className="row mt-5">
        <div className="col-lg-12 col-12">
          {/* card */}
          <div className="card mb-6 shadow border-0">
            {/* card body */}
            <div className="card-body p-6 ">
              <h4 className="mb-5 h5">Profile Image</h4>
              <div className="mb-4 d-flex">
                <div className="position-relative">
                  <img className="image  icon-shape icon-xxxl bg-light rounded-4" src="https://freshcart.codescandy.com/assets/images/icons/bakery.svg" alt="Image" />
                  <div className="file-upload position-absolute end-0 top-0 mt-n2 me-n1">
                    <input type="file" className="file-input " />
                    <span className="icon-shape icon-sm rounded-circle bg-white">
                      <svg xmlns="http://www.w3.org/2000/svg" width={12} height={12} fill="currentColor" className="bi bi-pencil-fill text-muted" viewBox="0 0 16 16">
                        <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.499.499 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11l.178-.178z" />
                      </svg>
                    </span>
                  </div>
                </div>
              </div>
              <h4 className="mb-4 h5 mt-5">Profile Information</h4>
              <div className="row">
                <div className="mb-3 col-lg-12">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-control" placeholder="Full Name" required />
                </div>
                <div className="mb-3 col-lg-12">
                  <label className="form-label">Phone number</label>
                  <input type="email" className="form-control" placeholder="Enter Phone number With Countrty Code" required />
                </div>
                <div className="mb-3 col-lg-12">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" placeholder="Enter Email" required />
                </div>
                <h4 className="h5 mt-3 mb-4">Add Address</h4>
                <div className="mb-3 col-lg-6">
                  <label className="form-label">Line 1</label>
                  <input type="text" className="form-control" placeholder="Enter Line 1" required />
                </div>
                <div className="mb-3 col-lg-6">
                  <label className="form-label">Line 2</label>
                  <input type="text" className="form-control" placeholder="Enter Line 2" required />
                </div>
                <div className="mb-3 col-lg-6">
                  <label className="form-label">City</label>
                  <input type="text" className="form-control" placeholder="Enter CIty" required />
                </div>
                <div className="mb-3 col-lg-6">
                  <label className="form-label">State</label>
                  <input type="text" className="form-control" placeholder="Enter Email" required />
                </div>
                <div className="mb-3 col-lg-6">
                  <label className="form-label">Postal code</label>
                  <input type="text" className="form-control" placeholder="Enter Postal Code" required />
                </div>
                <div>
                </div>
                {/* input */}

                <div className="col-lg-12 d-flex justify-content-end mt-3">
                  <button className="btn btn-primary">
                    Update
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div></Layout>

    </div>
  );
}

export default Profile;
