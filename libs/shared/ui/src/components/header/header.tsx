
import styles from './header.module.css';
/* eslint-disable-next-line */
export interface HeaderProps {
  heading: string;
  activePage?: string;
  btnName?: string;
  url?: string;
  btnClass?: string;
}

export function Header(props: HeaderProps) {
 
  return (
    <div className={styles['container']}>
      <div className="row mb-8">
        <div className="col-md-12">
          <div className="d-md-flex justify-content-between align-items-center">
            <div>
              <h2>{props.heading}</h2>
                          </div>
            {props.btnName &&
              <div>
                <a href={props.url} className={`btn btn-${props.btnClass}`}>
                  {props.btnName}
                </a>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  );
}

export default Header;
