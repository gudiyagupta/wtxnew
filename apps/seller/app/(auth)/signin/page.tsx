import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import SignInControl from "./signin-control";

export const metadata: Metadata = {
  title: `Sign In - ${PAGE_TITLE}`,
  description: '',
};

const SignIn = () => {
  return (
    <SignInControl />
  );
}

export default SignIn;