import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import SignInControl from './sign-in-control';

export const metadata: Metadata = {
  title: `Sign In - ${PAGE_TITLE}`,
  description: '',
};

function SignIn() {
  return (
    <SignInControl />
  );
}

export default SignIn;