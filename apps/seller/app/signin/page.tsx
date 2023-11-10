'use client';
import { Authenticator } from '@aws-amplify/ui-react';
import 'react-toastify/dist/ReactToastify.css';
import AuthLayout from '../../components/admin-layout/admin-layout';

export default async function SignIn() {
  return (
    <section>
      <AuthLayout type="auth">
        <div className="col-12 col-md-5 col-xl-4 order-md-1 my-5">
          <div className="text-center">
            <h1 className="display-4 text-dark mb-3">Sign in</h1>
            <img
              src="https://cdn.worldtradex.com/img/logo.png"
              width={200}
              alt=""
            />
            <p className="text-muted mb-5">Free access to our dashboard.</p>
          </div>
          <Authenticator initialState="signIn" className="login">
            {({ user }) => {
              if (user) {
                window.location.href = '/dashboard';
              }
              return <></>;
            }}
          </Authenticator>
          <div className="text-muted text-center fs-6">
            Don't have an account yet?{' '}
            <span
              onClick={() => (window.location.href = '/signup')}
              className="text-blue cursor-pointer fs-6"
            >
              Sign up
            </span>
            .
          </div>
        </div>
      </AuthLayout>
    </section>
  );
}
