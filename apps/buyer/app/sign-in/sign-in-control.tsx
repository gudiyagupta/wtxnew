"use client";

import { Authenticator } from "@aws-amplify/ui-react";

export function SignInControl() {
  return (
    <div className="container-fluid">
      <div className="row">
      <div className="col-12 col-md-6 col-xl-4 my-5 offset-md-3 offset-xl-4">
        <Authenticator initialState='signIn'>
          {
            ({ signOut, user }) => {
              if (user) {
                window.location.href = '/'
              }
              return <></>
            }
          }
        </Authenticator>
        <p className="text-center">Don't Have an Account? <a href="/sign-up">Sign-up</a> </p>
      </div>
    </div>
    </div>
  );
}

export default SignInControl;