'use client';
import { Authenticator } from "@aws-amplify/ui-react";


const page = () => {
  return (
    <div className="row">
    <div className="col-md-6 offset-md-3">
      <Authenticator initialState='signUp'>
        {
          ({ signOut, user }) => {
            if (user) {
              console.log('user', user)
            }
            return <>

            </>
          }
        }
      </Authenticator>
    </div>
  </div>
  )
}

export default page