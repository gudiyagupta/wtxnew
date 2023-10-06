"use client"
/* eslint-disable */
import '@aws-amplify/ui-react/styles.css';
import { ToastContainer } from 'react-toastify';
import Register from '../auth/signup';

export default async function Index() {

    return (
        <>
            <Register />
            <ToastContainer />
        </>
    );
}
