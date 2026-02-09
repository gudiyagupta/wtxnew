import dashboardBlack from '../assets/dashboardBlack.png';
import dashboardWhite from '../assets/dashboardWhite.png';
import paymentBlack from '../assets/paymentBlack.png';
import paymentWhite from '../assets/paymentWhite.png';
import orderBlack from '../assets/orderBlack.png';
import orderWhite from '../assets/orderWhite.png';
import rfqBlack from '../assets/rfqBlack.png';
import rfqWhite from '../assets/rfqWhite.png';
import messagesBlack from '../assets/messagesBlack.png';
import messagesWhite from '../assets/messagesWhite.png';
import disputeBlack from '../assets/disputeBlack.png';
import disputeWhite from '../assets/disputeWhite.png';

const items = [
  {
    name: 'Dashboard',
    iconBlack: dashboardBlack,
    iconWhite: dashboardWhite,
    href: '/app/dashboard',
  },
  {
    name: 'RFQ & PO',
    iconBlack: rfqBlack,
    iconWhite: rfqWhite,
    href: '/app/rfq',
  },
  {
    name: 'Order History',
    iconBlack: orderBlack,
    iconWhite: orderWhite,
    href: '/app/order-history',
  },
  {
    name: 'Tracker Manager',
    iconBlack: orderBlack,
    iconWhite: orderWhite,
    href: '/app/tracker-manager',
  },
  {
    name: 'Training Resources',
    iconBlack: rfqBlack,
    iconWhite: rfqWhite,
    href: '/app/training',
  },
  {
    name: 'Transactions',
    iconBlack: paymentBlack,
    iconWhite: paymentWhite,
    href: '/app/transactions',
  },
  {
    name: 'Messages',
    iconBlack: messagesBlack,
    iconWhite: messagesWhite,
    href: '/app/message',
  },
  {
    name: 'Disputes',
    iconBlack: disputeBlack,
    iconWhite: disputeWhite,
    href: '/app/disputes',
  },
];

export default items;
