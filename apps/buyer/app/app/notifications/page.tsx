"use client"
import Layout from 'apps/buyer/components/PublicLayout/PublicLayout'
import './page.css'
import { useRouter } from 'next/navigation';

/* eslint-disable-next-line */

const notifications = [
  {
    id: 1,
    imageSrc: 'https://freshcart.codescandy.com/assets/images/avatar/avatar-1.jpg',
    name: 'Jane Doe',
    action: 'reacted to your post',
    description: 'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Unde, dolorem.',
    timeAgo: '10 mins ago',
    featureImage: 'https://i.imgur.com/AbZqFnR.jpg',
  },
  {
    id: 2,
    imageSrc: 'https://freshcart.codescandy.com/assets/images/avatar/avatar-5.jpg',
    name: 'Jitu Chauhan',
    action: 'liked your post',
    description: 'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Unde, dolorem.',
    timeAgo: '10 mins ago',
    featureImage: 'https://i.imgur.com/AbZqFnR.jpg',
  },
  {
    id: 3,
    imageSrc: 'https://freshcart.codescandy.com/assets/images/avatar/avatar-3.jpg',
    name: 'Briana Cumin',
    action: 'reacted to your post',
    description: 'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Unde, dolorem.',
    timeAgo: '10 mins ago',
    featureImage: 'https://i.imgur.com/bpBpAlH.jpg',
  },
  {
    id: 4,
    imageSrc: 'https://freshcart.codescandy.com/assets/images/avatar/avatar-4.jpg',
    name: 'Lance Bogrol',
    action: 'reacted to your post',
    description: 'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Unde, dolorem.',
    timeAgo: '10 mins ago',
    featureImage: 'https://i.imgur.com/iIhftMJ.jpg',
  },
  {
    id: 5,
    imageSrc: 'https://freshcart.codescandy.com/assets/images/avatar/avatar-7.jpg',
    name: 'Parsley Montana',
    action: 'reacted to your post',
    description: 'Lorem ipsum dolor sit amet consectetur, adipisicing elit. Unde, dolorem.',
    timeAgo: '10 mins ago',
    featureImage: 'https://i.imgur.com/bpBpAlH.jpg',
  },
  // Add more notification objects here
];



interface NotificationsProps {
  id: any;
  imageSrc: string;
  name: string;
  action: string;
  description: string;
  timeAgo: string;
  featureImage: string;
 }

function Notifications() {

  return (
    <Layout>
      <h1 className='m-10'>Notifications</h1>
      <div className='row m-10'>
        <div className="notification-ui_dd-content">
          {notifications.map((notification, index) => (
            // <NotificationCard key={index} {...notification} />
            <></>
          ))}
        </div>
        <div className="text-center">
          <a href="#!" className="dark-link">Load more activity</a>
        </div>
      </div>

    </Layout>

  );
}

const NotificationCard = ({ id, imageSrc, name, action, description, timeAgo, featureImage } : NotificationsProps) => {
  const router = useRouter();

  const handleClick = (id:any) => {
      router.push(`/notifications/${id}`)
      
  }
  
  return(
  <div className="notification-list notification-list--unread" style={{cursor: 'pointer'}} onClick={()=>handleClick(id)}>
    <div className="notification-list_content">
      <div className="notification-list_img">
        <img src={imageSrc} alt="user" />
      </div>
      <div className="notification-list_detail">
        <p><b>{name}</b> {action}</p>
        <p className="text-muted">{description}</p>
        <p className="text-muted"><small>{timeAgo}</small></p>
      </div>
    </div>
    <div className="notification-list_feature-img">
      <img src={featureImage} alt="Feature image" />
    </div>
  </div>
)};

export default Notifications;
