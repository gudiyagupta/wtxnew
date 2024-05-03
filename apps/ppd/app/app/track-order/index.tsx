'use client';
import React from 'react';
import { TableHeader } from '@wtx/shared/ui';
import Tick from '../../../assets/tick.png';
import Pending from '../../../assets/pending.png';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import BackIcon from '../../../assets/Chevron-left.png';
import greenTickIcon from '../../../assets/greenTick.png';
import whiteTraingle from '../../../assets/whiteTriangle.png';
import '../../../styles/stepper.css';

const TrackOrder = () => {
  const router = useRouter();

  return (
    <div className="container mt-5">
      <div className="row">
        <div className="card">
          <div className="d-flex align-items-center mt-5">
            <img
              className="cursor-pointer"
              src={BackIcon?.src}
              alt="close"
              onClick={() => router.back()}
              width={24}
              height={24}
            />
            <h4 className="mb-0">Track Order</h4>
          </div>
          <TableHeader isCalendar={false} />
          <div className="ps-3">
            <p className="mb-1 text-dark" style={{ fontSize: '20px' }}>
              Order Status: Delivered
            </p>
            <p className="mb-1 text-dark" style={{ fontSize: '20px' }}>
              Estimated Delivery: July 20, 2024
            </p>
          </div>

          <ol className="stepper">
            <li className="active">
              <span>
                Order <br />
                Confirmed <br /> 04-08-2024 <br /> 15:00 (GMT+8)
              </span>{' '}
            </li>
            <li className="active">
              <span>
                Picked Up <br /> 04-12-2024 <br />
                17:00 (GMT+8)
              </span>
            </li>
            <li className="active">
              <span>
                In Transit <br />
                <br />
              </span>
            </li>
            <li className="active">
              <span>
                Processing <br />
                <br />
              </span>
            </li>

            <li className="active">
              <span>
                Ready for <br />
                Pickup <br />
                (Logistics)
                <br />
              </span>
            </li>

            <li className="active">
              <span>
                In Transit <br />
                <br />
              </span>
            </li>

            <li>
              <span>
                Delivered <br />
                <br />
              </span>
            </li>
          </ol>

          <div className="ps-3 mt-4 mb-4">
            <h3>Real Time Location</h3>
            {/* map here */}
            <p>Map Integration Left here</p>
          </div>

          <div className="d-flex justify-content-between align-items-center p-3">
            <div>
              <h3>Temperature Monitoring</h3>
            </div>
            <div className="d-flex align-items-center">
              <p className="mb-0 me-2">Set Alert (degree celsius)</p>
              <input type="text" />
              <button className="status-box">Edit</button>
            </div>
          </div>

          <div className="mt-5 p-3">Graph Integration Here</div>

          <div className="row text-center ">
            <div className="col-4 border">
              <h5 className="mt-4">0</h5>
              <p>Cargo alert</p>
            </div>
            <div className="col-4 border">
              <h5 className="mt-4">19.3&deg;C</h5>
              <p>Cargo temperature (max)</p>
            </div>
            <div className="col-4 border">
              <h5 className="mt-4">3.6&deg;C</h5>
              <p>Cargo temperature (min)</p>
            </div>
            <div className="row">
              <div className="col border col-lg-10 col-md-6 col-sm-12">
                <table className="table ">
                  <thead>
                    <tr>
                      <th className="text-start bg-secondary text-white  ">
                        Timestamp
                      </th>
                      <th className="text-end bg-secondary text-white  ">
                        Cargo temperature
                      </th>
                      <th className="text-end bg-secondary text-white ">
                        Temperature threshold
                      </th>
                      <th className="text-end bg-secondary text-white ">
                        Cargo alert{' '}
                      </th>
                      <th className="text-end bg-secondary">
                        <img
                          src={whiteTraingle?.src}
                          alt="traingle"
                          width={18}
                          height={18}
                        />
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="custom-row">
                      <th scope="row" className="font-normal text-start">
                        2021/05/28 00:00
                      </th>
                      <td className="text-end font-weight-bold">9.0&deg;C</td>
                      <td className="text-end">5.0&deg;C</td>
                      <td className="text-end">No</td>
                      <td className="text-end">
                        <img
                          src={greenTickIcon?.src}
                          alt="tick"
                          width={18}
                          height={18}
                        />
                      </td>
                    </tr>
                    <tr className="table-secondary custom-row text-start">
                      <th scope="row" className="font-normal">
                        2021/05/28 00:07
                      </th>
                      <td className="text-end">9.0&deg;C</td>
                      <td className="text-end">5.0&deg;C</td>
                      <td className="text-end">No</td>
                      <td className="text-end">
                        <img
                          src={greenTickIcon?.src}
                          alt="tick"
                          width={18}
                          height={18}
                        />
                      </td>
                    </tr>
                    <tr className="custom-row">
                      <th scope="row" className="font-normal text-start">
                        2021/05/28 00:12
                      </th>
                      <td className="text-end">9.1&deg;C</td>
                      <td className="text-end">5.0&deg;C</td>
                      <td className="text-end">No</td>
                      <td className="text-end">
                        <img
                          src={greenTickIcon?.src}
                          alt="tick"
                          width={18}
                          height={18}
                        />
                      </td>
                    </tr>
                    <tr className="table-secondary custom-row text-start">
                      <th scope="row" className="font-normal">
                        2021/05/28 00:22
                      </th>
                      <td className="text-end">9.1&deg;C</td>
                      <td className="text-end">5.0&deg;C</td>
                      <td className="text-end">No</td>
                      <td className="text-end">
                        <img
                          src={greenTickIcon?.src}
                          alt="tick"
                          width={18}
                          height={18}
                        />
                      </td>
                    </tr>
                    <tr className=" custom-row">
                      <th scope="row" className="font-normal text-start">
                        2021/05/28 00:27
                      </th>
                      <td className="text-end">9.2&deg;C</td>
                      <td className="text-end">5.0&deg;C</td>
                      <td className="text-end">No</td>
                      <td className="text-end">
                        <img
                          src={greenTickIcon?.src}
                          alt="tick"
                          width={18}
                          height={18}
                        />
                      </td>
                    </tr>
                    <tr className="table-secondary custom-row">
                      <th scope="row" className="font-normal text-start">
                        2021/05/28 00:47
                      </th>
                      <td className="text-end">9.2&deg;C</td>
                      <td className="text-end">5.0&deg;C</td>
                      <td className="text-end">No</td>
                      <td className="text-end">
                        <img
                          src={greenTickIcon?.src}
                          alt="tick"
                          width={18}
                          height={18}
                        />
                      </td>
                    </tr>
                    <tr className="custom-row">
                      <th
                        scope="row"
                        className="font-normal text-start border-0"
                      >
                        2021/05/28 00:52
                      </th>
                      <td className="text-end">9.3&deg;C</td>
                      <td className="text-end">5.0&deg;C</td>
                      <td className="text-end">No</td>
                      <td className="text-end">
                        <img
                          src={greenTickIcon?.src}
                          alt="tick"
                          width={18}
                          height={18}
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackOrder;
