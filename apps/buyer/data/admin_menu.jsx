import dashboardBlack from '../assets/dashboardBlack.png';
import dashboardWhite from '../assets/dashboardWhite.png';
import disputeBlack from '../assets/disputeBlack.png';
import disputeWhite from '../assets/disputeWhite.png';
import paymentBlack from '../assets/paymentBlack.png';
import paymentWhite from '../assets/paymentWhite.png';
import orderBlack from '../assets/orderBlack.png';
import orderWhite from '../assets/orderWhite.png';
import rfqBlack from '../assets/rfqBlack.png';
import rfqWhite from '../assets/rfqWhite.png';
import { SEARCH_ICON } from '../assets';

const items = [
  {
    name: 'Dashboard',
    iconBlack: dashboardBlack,
    iconWhite: dashboardWhite,
    href: '/app/dashboard',
  },
  {
    name: 'New RFQ',
    iconBlack: rfqBlack,
    iconWhite: rfqWhite,
    href: '/app/new-rfq',
  },
  {
    name: 'RFQ & PO',
    iconBlack: rfqBlack,
    iconWhite: rfqWhite,
    href: '/app/rfq',
  },
  {
    name: 'Search products',
    iconBlack: SEARCH_ICON,
    iconWhite: SEARCH_ICON,
    href: '/search-page',
  },
  {
    name: 'Order History',
    iconBlack: orderBlack,
    iconWhite: orderWhite,
    href: '/app/active-order',
  },
  {
    name: 'Training Resources',
    iconBlack: rfqBlack,
    iconWhite: rfqWhite,
    href: '/app/training',
  },
  {
    name: 'Transaction History',
    iconBlack: paymentBlack,
    iconWhite: paymentWhite,
    href: '/app/transactions',
  },
  {
    name: 'Disputes',
    id: 'Disputes',
    iconBlack: disputeBlack,
    iconWhite: disputeWhite,
    href: '/app/disputes',
  },
];

export default items;
