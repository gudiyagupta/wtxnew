"use client";

import React, { useEffect} from 'react'
import { useRouter } from 'next/navigation';
import Header from '../components/header/header';
import Footer from '../components/footer/footer';

const Dashboard = () => {
  const router = useRouter();

  const validateAuth = () => {
    const loggedIn = localStorage.getItem("accessToken")
    return loggedIn;
  }

  // useEffect(() => {
  //   if(!validateAuth()){
  //     router.push("/login")
  //   }
  // }, [])
  return (
    <>
      <Header />
      <div className='d-flex justify-content-center align-items-center' style={{ height:"80vh"}}>Coming Soon</div>
      <Footer />
    </>
  )
}

export default Dashboard