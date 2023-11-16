'use client';

export interface AdminPageHeaderProps {
  name?: string
  buttonName?: string
  link?: string
}

export function AdminPageHeader(props: AdminPageHeaderProps) {
  return (
    <div className="row mb-3">
      <div className="col-md-12">
        <div className="d-md-flex justify-content-between align-items-center">
          <div>
            <h2>{props.name}</h2>
            {/* <nav aria-label="breadcrumb">
              <ol className="breadcrumb mb-0">
                <li className="breadcrumb-item"><a href="#" className="text-inherit">Dashboard</a></li>
                <li className="breadcrumb-item active" aria-current="page">Products</li>
              </ol>
            </nav> */}
          </div>
          {
            props.buttonName && <div>
              <a href={props?.link} className="btn btn-primary">{props.buttonName}</a>
            </div>
          }
        </div>
      </div>
    </div>
  );
}

export default AdminPageHeader;