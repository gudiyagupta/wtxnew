import AdminLayout from 'apps/seller/components/admin-layout/admin-layout';
import UserController from './user-controller';

/* eslint-disable-next-line */

function Users() {

  return (
    <AdminLayout>
      <div className={'container p-0 m-0'}>
        <div className={'container'}>
          <div className="row mb-8">
            <div className="col-md-12">
              <div className="d-md-flex justify-content-between align-items-center">
                <div>
                  <h2>Users</h2>
                </div>
                <div>
                  <a className={`btn btn-dark`} href={'/users/invite'}>
                    Invite User
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            <div className="card h-100 card-lg">
              <div className="px-6 py-6 ">
                {/* <div className="d-flex justify-content-between" role="search">
                  <div className="col-lg-4 col-md-6 col-12 mb-2 mb-lg-0">
                    <input className="form-control" type="search" placeholder='Search User By Name' aria-label="Search" value={search} onChange={(e) => { handleSearch(e) }} />
                  </div>
                  <div className='dropdown'>
                    <a className='dropdown-ellipses' role='button' data-bs-toggle='dropdown' aria-haspopup='true' aria-expanded='true'>
                      <button className='btn btn-gray border dropdown-toggle'>{filter ? <>Status: {filter}</> : <>Select Status</>}</button>
                    </a>
                    <div className='dropdown-menu' aria-labelledby='dropdownMenuLink'>
                      <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'OWNER', null, true); setFilter('OWNER') }}>
                        Owner
                      </div>
                      <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'EDITOR', null, true); setFilter('EDITOR') }}>
                        Editor
                      </div>
                      <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, 'VIEWER', null, true); setFilter('VIEWER') }}>
                        Viewer
                      </div>
                      <div className='dropdown-item cursor-pointer' onClick={() => { handelSearchFilter(search, '', null, true); setFilter('') }}>
                        Clear Filter
                      </div>
                    </div>
                  </div>
                </div> */}
              </div>
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-centered table-hover text-nowrap table-borderless mb-0">
                    <thead className="bg-light">
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th className='text-center'>Role</th>
                        <th >Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      <UserController />
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default Users;
