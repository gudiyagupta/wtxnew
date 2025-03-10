'use client';
import Link from 'next/link';

export interface AdminPageHeaderProps {
  name?: string
  buttonName?: string
  link?: string
  subButton?: string
  handleSubButton?: () => void
}

export function AdminPageHeader(props: AdminPageHeaderProps) {
  return (
    <div className="row mb-3 px-5">
      <div className="col-md-12">
        <div className="d-md-flex justify-content-between align-items-center">
          <div>
            <h2>{props.name}</h2>
          </div>
          <div className='d-flex'>
          {
            props?.subButton && <div className='mx-5 cursor-pointer'>
              <button className="btn btn-outline-secondary sub_button cursor-pointer" onClick={props?.handleSubButton}>{props?.subButton}</button>
            </div>
          }
          {
            props.buttonName && <div>
              <Link href={(props?.link as string)} className="btn btn-dark mb-1">{props.buttonName}</Link>
            </div>
          }
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminPageHeader;