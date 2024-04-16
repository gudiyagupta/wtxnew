import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import LoginControl from './index';

export const metadata: Metadata = {
  title: `WorldTradeX - ${PAGE_TITLE}`,
  description: '',
};

const LoginPage = () => {
  return (
    <LoginControl />
  );
}

export default LoginPage;