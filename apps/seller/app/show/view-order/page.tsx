import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import LoginControl from '.';

export const metadata: Metadata = {
  title: `View Order - ${PAGE_TITLE}`,
  description: '',
};

const LoginPage = () => {
  return (
    <LoginControl />
  );
}

export default LoginPage;