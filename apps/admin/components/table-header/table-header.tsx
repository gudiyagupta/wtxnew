import styles from './table-header.module.css';

/* eslint-disable-next-line */
export interface TableHeaderProps {
  searchPlaceholder?: string;
  statusOptions: string[];
}

export function TableHeader(props: TableHeaderProps) {

  return (
    <div className={styles['container']}>
      <div className="px-6 py-6 ">
        <div className="row justify-content-between">
          {/* form */}
          <div className="col-lg-4 col-md-6 col-12 mb-2 mb-lg-0">
            <form className="d-flex" role="search">
              <input className="form-control" type="search" placeholder={props.searchPlaceholder} aria-label="Search"/>
            </form>
          </div>
          {/* select option */}
          <div className="col-lg-2 col-md-4 col-12">
            <select className="form-select">
              <option selected>Status</option>
              {props.statusOptions.map((option) => (
                <option key={option} value={option.toLowerCase()}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TableHeader;
