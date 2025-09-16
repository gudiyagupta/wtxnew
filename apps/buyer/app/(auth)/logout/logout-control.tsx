'use client';

import { Spinner } from '@wtx/shared/ui';
import { clearAllCookies, clearUserData } from 'apps/buyer/utils/functions';
import { Auth } from 'aws-amplify';
import Cookies from 'js-cookie';
import { useEffect } from 'react';

export default function LogoutControl() {
  useEffect(() => {
    const pageLoad = () => {
      Auth.currentAuthenticatedUser()
        .then((user: any) => {
          Auth.signOut();
        })
        .finally(() => {
          window.localStorage.clear();
          clearAllCookies();
          clearUserData();
          window.location.href = '/';
        });
    };
    pageLoad();
  }, []);

  return (
    <section className="row">
      <div className="col-12 col-md-6 col-xl-4 my-5 offset-md-3 offset-xl-4">
        <Spinner show={true}>Please Wait</Spinner>
      </div>
    </section>
  );
}
