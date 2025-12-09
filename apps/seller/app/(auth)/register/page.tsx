import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';
import { Suspense } from 'react';
import RegisterControl from './register-variant';

export const metadata: Metadata = {
  title: `Create Account - ${PAGE_TITLE}`,
  description: '',
};

const RegisterPage = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <RegisterControl />
    </Suspense>
  );
};

export default RegisterPage;
