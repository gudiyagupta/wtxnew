'use client';

import { useQuery } from '@apollo/client';
import moment from 'moment';

import { GET_NOTIFICATIONS } from '../../../graphql/queries';

const Notification = () => {
  const { data, loading } = useQuery(GET_NOTIFICATIONS);
  const list = data?.listNotifications?.items;
  return (
    <div className="">
      <div className="">
        <div className="">
          <div className="p-2 d-flex align-items-center justify-content-between">
            <h2 className="header-main-2">Notifications</h2>
          </div>
          {list?.map((item: any) => (
            <div key={item?.typeId} className="d-flex justify-content-between cursor-pointer nots-container">
              <div className="d-flex w-100">
                {/* <span className="message-dot"></span> */}
                <h2 className="header-main-1-a">
                  {item?.content}
                </h2>
              </div>
              <div className="w-15">
                <span>{moment(item?.createdAt)?.format('lll')}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Notification;
