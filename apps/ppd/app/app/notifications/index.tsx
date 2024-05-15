import React from 'react';
import notificationIcon from '../../../assets/bell_icon.png';

const Notification = () => {
  const data = [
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
              <button className="bg-transparent border-0 " type="button">
                <h6 className="see-all mb-0 p-3 ">Mark All As Read</h6>
              </button>
            </div>

            {data?.map((item: any, index: number) => (
              <div
              className={`d-flex align-items-center p-3 ${
                index < 4 ? 'bg-light-blue' : ''
              } ${
                index !== data.length - 1 ? 'custom-border-bottom' : ''
              } ${
                index === data?.length - 1 ? 'mb-12' : ''
              } ${
                index === 0 ? 'mt-3' : ''
              }`}
                key={index}
              >
                <img
                  src={notificationIcon?.src}
                  alt="bell_icon"
                  width={32}
                  className="me-2"
                />
                <div className="flex-grow-1 me-2">{item.text}</div>
                <div className="text-end">{item.time}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Notification;
