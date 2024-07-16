import React from 'react';
import notificationIcon from '../../../assets/bell_icon.png';
import { useQuery } from '@apollo/client';
import { GET_NOTIFICATIONS } from 'apps/ppd/graphql/queries';
import moment from 'moment';

const Notification = () => {
  const { data, loading } = useQuery(GET_NOTIFICATIONS);
  const list = data?.listNotifications?.items;
  const data1 = [
    {
      text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus at arcu dignissim,',
      time: 'Today 11:35 AM',
    },
    {
      text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus at arcu dignissim,',
      time: 'Today 11:35 AM',
    },
    {
      text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus at arcu dignissim,',
      time: 'Today 11:35 AM',
    },
    {
      text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus at arcu dignissim,',
      time: 'Today 11:35 AM',
    },
    {
      text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus at arcu dignissim,',
      time: 'Today 11:35 AM',
    },
    {
      text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus at arcu dignissim,',
      time: 'Today 11:35 AM',
    },
    {
      text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus at arcu dignissim,',
      time: 'Today 11:35 AM',
    },
    {
      text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus at arcu dignissim,',
      time: 'Today 11:35 AM',
    },
    {
      text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus at arcu dignissim,',
      time: 'Today 11:35 AM',
    },
  ];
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
              key={item?.typeId}
              className={`d-flex align-items-center p-3 ${
                index < 4 ? 'bg-light-blue' : ''
              } ${
                index !== data.length - 1 ? 'custom-border-bottom' : ''
              } ${
                index === data?.length - 1 ? 'mb-12' : ''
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
