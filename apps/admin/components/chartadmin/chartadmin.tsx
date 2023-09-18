/* eslint-disable */
import { useState } from 'react';
import styles from './chartadmin.module.css';
import dynamic from 'next/dynamic'
const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

export interface ChartProps {}

export function Chartadmin(props: ChartProps) {
  let apexData: any = {
    options: {
      chart: {
        id: "basic-bar"
      },
      xaxis: {
        categories: [1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999]
      }
    },
    series: [
      {
        name: "series-1",
        data: [30, 40, 45, 50, 49, 60, 70, 91]
      }
    ]
  };
  let doughnutData: any = {
    options: {
      labels: ["Category 1", "Category 2", "Category 3", "Category 4", "Category 5"],
      colors: ['#F44336', '#E91E63', '#9C27B0', '#2196F3', '#4CAF50'],
      legend: {
        show: true,
        position: 'bottom'
      },
      responsive: [{
        breakpoint: 480,
        options: {
          chart: {
            width: 200
          },
          legend: {
            position: 'bottom'
          }
        }
      }]
    },
    series: [44, 55, 13, 43, 22] // Replace this with your actual data
  };
  const [selectedOption, setSelectedOption] = useState<string>('Seller');
  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedOption(event.target.value);
  };
  return (
    <div className={styles['container']}>
<div className="row">
          <div className="col-xl-8 col-lg-6 col-md-12 col-12 mb-6">
            <div className="card h-100 card-lg">
              <div className="card-body p-6">
                <div className="d-flex justify-content-between">
                  <div>
                    <h3 className="mb-1 fs-5">{selectedOption} </h3>
                    <small>(+63%) than last year)</small>
                  </div>
                  <div>
                    {/* select option */}
                    <select className="form-select " onChange={handleChange}>
                      <option value="Seller">Seller</option>
                      <option value="Buyer">Buyer</option>
                      <option value="Products">Products</option>
                      <option value="Orders">Orders</option>
                      <option value="Earnings">Earnings</option>
                      <option value="Support">Support</option>
                    </select>
                  </div>
                </div>
                <div className='d-flex mt-4'>
                  <button className='btn btn-primary me-3'>Daily</button>
                  <button className='btn btn-primary me-3'>Weekly</button>
                  <button className='btn btn-primary me-3'>Monthly</button>
                  <button className='btn btn-primary me-3'>Yearly</button>
                </div>
                <Chart
                  options={apexData.options}
                  series={apexData.series}
                  type="line"
                  width="100%"
                  className="mt-5" />
              </div>
            </div>
          </div>
          <div className="col-xl-4 col-lg-6 col-12 mb-6">
            <div className="card h-100 card-lg">
              <div className="card-body p-6">
                <h3 className="mb-0 fs-5">Total Sales </h3>
                <Chart
                  options={doughnutData.options}
                  series={doughnutData.series}
                  type="donut"
                  width="100%"
                  height={600}
                />
              </div>
            </div>
          </div>
        </div>
    </div>
  );
}

export default Chartadmin;
