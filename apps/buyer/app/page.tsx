"use client"
import styles from './page.module.css';
import { useEffect } from 'react';
import bg from '../public/splash-bg.jpg'
import Image from 'next/image';

export default async function Index() {


     useEffect(() => {
      setTimeout(() =>{
        if (typeof window !== 'undefined') {
          const globalLoader = document.getElementById('globalLoader');
          if (globalLoader) {
            globalLoader.style.display = 'none';
          }
        }
      }, 3000)
     }, []);
  return (
    <div style={{width: "100vw", height:"100vh"}}>
      <Image src={bg.src} alt='WTX BG' fill={true}/>
    </div>
  );
}
