"use client"
/* eslint-disable */
import '@aws-amplify/ui-react/styles.css';
import LogIn from './auth/login';
import { ToastContainer } from 'react-toastify';

export default async function Index() {

  return (
    <>
      <LogIn />
      <ToastContainer />
    </>
  );
}
