/* eslint-disable */
import styles from './page.module.css';
import Layout from '../../../../libs/shared/ui/src/components/layout/layout';
import Header from '../../../../libs/shared/ui/src/components/header/header';
import Table from 'apps/admin/components/table/table';
import TableHeader from 'apps/admin/components/table-header/table-header';
import rows from "../../public/data/Table/categories.json"


export interface CategoriesProps {
   

 }

export function Categories(props: CategoriesProps) {
  const column = ['Image', 'Category Name', 'Products', 'Status', 'Subcategories', 'Registered On', "Action"];
  const options = ["Active", "Deactive", "On Hold"]
  return (
    <Layout>
      <div className={styles['container']}>
        <Header heading='Categories' activePage='Categories' btnName='Add Categories' url='/add-categories' btnClass='primary' />
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            {/* card */}
            <div className="card h-100 card-lg">

              <TableHeader statusOptions={options} searchPlaceholder='Search Categories' />
              {/* card body */}
              <Table rows={rows} columns={column} />
              <div className=" border-top d-md-flex justify-content-between align-items-center px-6 py-6">
                <span>Showing 1 to 8 of 12 entries</span>
                <nav className="mt-2 mt-md-0">
                  <ul className="pagination mb-0 ">
                    <li className="page-item disabled"><a className="page-link " href="#!">Previous</a></li>
                    <li className="page-item"><a className="page-link active" href="#!">1</a></li>
                    <li className="page-item"><a className="page-link" href="#!">2</a></li>
                    <li className="page-item"><a className="page-link" href="#!">3</a></li>
                    <li className="page-item"><a className="page-link" href="#!">Next</a></li>
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default Categories;
