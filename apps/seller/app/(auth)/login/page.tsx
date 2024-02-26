import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import LoginControl from './onboarding-variant';

export const metadata: Metadata = {
  title: `Sign In - ${PAGE_TITLE}`,
  description: '',
};

const LoginPage = () => {
  return (
    <LoginControl />
  );
}

export default LoginPage;