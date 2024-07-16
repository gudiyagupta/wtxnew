import React from 'react';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { GET_NOTIFICATIONS } from 'apps/ppd/graphql/queries';
import notificationIcon from '../../../assets/bell_icon.png';

const Notification = () => {
  // const { data, loading } = useQuery(GET_NOTIFICATIONS);
  const list:any = [];
 
  return (
    <div className="container mt-5">
      <div className="row">
        <div className="col">
          <div className="card p-0 ">
            <div className="border-bottom text-end">
            {list.length &&  <button className="bg-transparent border-0 " type="button">
                <h6 className="see-all mb-0 p-3 ">Mark All As Read</h6>
              </button> }
            </div>

            {list.length ? list?.map((item: any, index: number) => (
              <div
              key={index}
              className={`d-flex align-items-center p-3 ${
                index < 4 ? 'bg-light-blue' : ''
              } ${
                index !== list?.length - 1 ? 'custom-border-bottom' : ''
              } ${
                index === list?.length - 1 ? 'mb-12' : ''
              } ${
                index === 0 ? 'mt-3' : ''
              }`}
              >
                <img
                  src={notificationIcon?.src}
                  alt="bell_icon"
                  width={32}
                  className="me-2"
                />
                <div className="flex-grow-1 me-2">{item.content}</div>
                <div className="text-end">{moment(item?.createdAt)?.format('lll')}</div>
              </div>
              
            )): 
            <div>No notification found!</div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notification;
