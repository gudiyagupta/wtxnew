"use client";

import { Authenticator } from "@aws-amplify/ui-react";

export function SignInControl() {
  return (
    <div className="row">
      <div className="col-md-6 offset-md-3">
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
  );
}

export default SignInControl;