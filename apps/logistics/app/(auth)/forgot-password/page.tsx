import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import LoginControl from './forgot-variant';

export const metadata: Metadata = {
  title: `Forgot Password - ${PAGE_TITLE}`,
  description: '',
};

const LoginPage = () => {
  return (
    <LoginControl />
  );
}

export default LoginPage;