import dashboardBlack from '../assets/dashboardBlack.png';
import dashboardWhite from '../assets/dashboardWhite.png';
import productBlack from '../assets/productBlack.png';
import productWhite from '../assets/productWhite.png';
import paymentBlack from '../assets/paymentBlack.png';
import paymentWhite from '../assets/paymentWhite.png';
import orderBlack from '../assets/orderBlack.png';
import orderWhite from '../assets/orderWhite.png';
import rfqBlack from '../assets/rfqBlack.png';
import rfqWhite from '../assets/rfqWhite.png';
import reviewBlack from '../assets/reviewBlack.png';
import revieWhite from '../assets/reviewWhite.png';
import messagesBlack from '../assets/messagesBlack.png';
import messagesWhite from '../assets/messagesWhite.png';
import profileBlack from '../assets/profileBlack.png';
import profileWhite from '../assets/profileWhite.png';
import disputeBlack from '../assets/disputeBlack.png';
import disputeWhite from '../assets/disputeWhite.png';

const data = [
  {
    name: 'Dashboard',
    iconBlack: dashboardBlack,
    iconWhite: dashboardWhite,
    href: '/app/dashboard',
  },
  {
    name: 'Products',
    iconBlack: productBlack,
    iconWhite: productWhite,
    href: '/app/product',
  },
  {
    name: 'Payments',
    iconBlack: paymentBlack,
    iconWhite: paymentWhite,
    href: '/app/payment',
  },
  // {
  //   name: 'Orders',
  //   iconBlack: orderBlack,
  //   iconWhite: orderWhite,
  //   href: '/app/order',
  // },
  {
    name: 'Active Orders',
    iconBlack: orderBlack,
    iconWhite: orderWhite,
    href: '/app/active-order',
  },
  {
    name: 'Cancelled & Disputed Orders',
    iconBlack: orderBlack,
    iconWhite: orderWhite,
    href: '/app/cancel-dispute-order',
  },
  // {
  //   name: 'RFQ & PO',
  //   iconBlack: rfqBlack,
  //   iconWhite: rfqWhite,
  //   href: '/app/rfq',
  // },
  {
    name: 'New RFQs',
    iconBlack: rfqBlack,
    iconWhite: rfqWhite,
    href: '/app/new-rfq',
  },
  {
    name: 'Training Resources',
    iconBlack: rfqBlack,
    iconWhite: rfqWhite,
    href: '/app/training',
  },
  {
    name: 'Reviews',
    iconBlack: reviewBlack,
    iconWhite: revieWhite,
    href: '/app/review',
  },
  {
    name: 'Messages',
    iconBlack: messagesBlack,
    iconWhite: messagesWhite,
    href: '/app/message',
  },
  {
    name: 'Profile',
    iconBlack: profileBlack,
    iconWhite: profileWhite,
    href: '/app/profile',
  },
  {
    name: 'Disputes',
    iconBlack: disputeBlack,
    iconWhite: disputeWhite,
    href: '/app/disputes',
  },
  {
    name: 'Tracker Manager',
    iconBlack: orderBlack,
    iconWhite: orderWhite,
    href: '/app/tracker-manager',
  },
];

export default data;
