"use client"

import React from 'react'
import { Authenticator } from '@aws-amplify/ui-react';
import { Auth } from 'aws-amplify';
import { useRouter } from 'next/navigation';
import { ToastContainer, toast } from 'react-toastify';





const page = () => {
    const router = useRouter();


    const handelLogin = async (user: any) => {
        try {
            if(user){
                router.push("/dashboard");
            }else{

                toast.error("Incorrect Password Or Email")
                Auth.signOut();
            }
        } catch (err) {
            console.log(err)
        }

    }


  return (
    <Authenticator initialState='signIn'>
                            {({ user }) => { handelLogin(user);; return <></> }}
                        </Authenticator>
  )
}

export default page