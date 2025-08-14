// // import React from 'react';
// // import { motion } from 'framer-motion';
// // import { Button } from './ui/button';
// // import { ArrowRight, CheckCircle } from 'lucide-react';
// // import { Carousel } from 'react-bootstrap';
// // import "./carousel.css"
// // const HeroSection = ({ targetId }: any) => {
// //   const scrollToTarget = () => {
// //     const targetElement = document.getElementById(targetId);

// //     if (targetElement) {
// //       // Add smooth scroll class to html
// //       document.documentElement.classList.add('smooth-scroll');

// //       // Scroll to element
// //       targetElement.scrollIntoView({
// //         behavior: 'smooth',
// //         block: 'center',
// //       });

// //       // Focus the input after scrolling
// //       setTimeout(() => {
// //         const inputElement = targetElement.querySelector('input');
// //         if (inputElement) {
// //           inputElement.focus();
// //         }

// //         // Remove smooth scroll class after animation completes
// //         setTimeout(() => {
// //           document.documentElement.classList.remove('smooth-scroll');
// //         }, 1000);
// //       }, 800);
// //     }
// //   };
// //   return (
// //     <section className="pt-24 pb-12 md:py-28 bg-black text-white">
// //       <div className="container px-4 mx-auto">
// //         <Carousel interval={5000} fade>
// //           <Carousel.Item>
// //             <div className="flex flex-col md:flex-row items-center gap-12 lg:gap-20">
// //               {/* Left content - PayX Card Introduction */}
// //               <motion.div
// //                 className="w-full md:w-1/2"
// //                 initial={{ opacity: 0, y: 20 }}
// //                 animate={{ opacity: 1, y: 0 }}
// //                 transition={{ duration: 0.8 }}
// //               >
// //                 <div className="mb-6">
// //                   <img
// //                     src="/data/payx/payx-logo.png"
// //                     alt="PayX Logo"
// //                     style={{ height: '160px', width: '210px' }}
// //                   />
// //                 </div>

// //                 <h1 className="text-4xl md:text-6xl font-bold mb-6 text-white">
// //                   Introducing the{' '}
// //                   <span className="text-blue-400">PayX Card</span>
// //                 </h1>

// //                 <p className="text-gray-300 text-lg md:text-xl mb-8 md:pr-12">
// //                   Experience the perfect blend of physical convenience and
// //                   digital innovation with our new PayX Card.
// //                 </p>

// //                 <div className="flex flex-col sm:flex-row gap-4 mb-8">
// //                   <Button className="bg-white hover:bg-gray-200 text-black rounded-full text-lg px-8 py-6 shadow-btn flex items-center gap-2">
// //                     Order Your Card <ArrowRight size={18} />
// //                   </Button>
// //                   <Button
// //                     variant="outline"
// //                     className="border-2 border-white text-white bg-white/10 rounded-full text-lg px-8 py-6"
// //                   >
// //                     Learn More
// //                   </Button>
// //                 </div>

// //                 <div className="flex flex-col md:flex-row gap-4 md:gap-8">
// //                   <div className="flex items-center gap-2">
// //                     <CheckCircle className="text-accent" size={20} />
// //                     <span className="text-gray-300 font-medium">
// //                       Global Acceptance
// //                     </span>
// //                   </div>
// //                   <div className="flex items-center gap-2">
// //                     <CheckCircle className="text-accent" size={20} />
// //                     <span className="text-gray-300 font-medium">
// //                       Instant Sync
// //                     </span>
// //                   </div>
// //                   <div className="flex items-center gap-2">
// //                     <CheckCircle className="text-accent" size={20} />
// //                     <span className="text-gray-300 font-medium">
// //                       Extra Security
// //                     </span>
// //                   </div>
// //                 </div>
// //               </motion.div>

// //               {/* Right content - PayX Card Image */}
// //               <motion.div
// //                 className="w-full md:w-1/2 relative"
// //                 initial={{ opacity: 0, scale: 0.9 }}
// //                 animate={{ opacity: 1, scale: 1 }}
// //                 transition={{ duration: 0.8, delay: 0.2 }}
// //               >
// //                 <div className="flex justify-center">
// //                   <motion.div
// //                     animate={{
// //                       rotateY: [0, 15, 0, -15, 0],
// //                       scale: [1, 1.05, 1],
// //                     }}
// //                     transition={{
// //                       repeat: Infinity,
// //                       duration: 8,
// //                       ease: 'easeInOut',
// //                     }}
// //                   >
// //                     <img
// //                       src="/data/payx/payx-card.png"
// //                       alt="PayX Physical Card"
// //                       className="w-full max-w-md h-auto object-contain"
// //                     />
// //                   </motion.div>
// //                 </div>
// //               </motion.div>
// //             </div>
// //           </Carousel.Item>
// //           <Carousel.Item>
// //             <div className="flex flex-col md:flex-row items-center gap-12 lg:gap-20">
// //               {/* Left content */}
// //               <motion.div
// //                 className="w-full md:w-1/2"
// //                 initial={{ opacity: 0, y: 20 }}
// //                 animate={{ opacity: 1, y: 0 }}
// //                 transition={{ duration: 0.8 }}
// //               >
// //                 <div className="ms-10 mb-6">
// //                   <img
// //                     src="/data/payx/payx-logo.png"
// //                     alt="PayX Logo"
// //                     style={{ height: '160px', width: '210px' }}
// //                   />
// //                 </div>

// //                 <p className="text-gray-300 text-lg md:text-xl mb-8 md:pr-12">
// //                   Send, receive, and manage money effortlessly with our secure,
// //                   fast, and intuitive digital payment platform.
// //                 </p>

// //                 <div className="flex flex-col sm:flex-row gap-4 mb-8">
// //                   {/* <Button className="bg-white hover:bg-gray-200 text-black rounded-full text-lg px-8 py-6 shadow-btn flex items-center gap-2">
// //                 Get Started <ArrowRight size={18} />
// //               </Button> */}
// //                   <div>
// //                     <Button
// //                       variant="outline"
// //                       className="border-2 border-white text-white bg-white/10 rounded-full text-lg px-8 py-6"
// //                       onClick={scrollToTarget}
// //                     >
// //                       Learn More
// //                     </Button>
// //                   </div>
// //                 </div>

// //                 {/* App Store Badges */}
// //                 <div className="flex flex-wrap gap-4 mb-10">
// //                   <motion.a
// //                     href="#"
// //                     className="flex items-center rounded-xl"
// //                     whileHover={{ scale: 1.05 }}
// //                     whileTap={{ scale: 0.95 }}
// //                   >
// //                     <img
// //                       src="/data/payx/app-store.png"
// //                       alt="Download on the App Store"
// //                       className="h-12"
// //                     />
// //                   </motion.a>

// //                   <motion.a
// //                     href="#"
// //                     className="flex items-center rounded-xl"
// //                     whileHover={{ scale: 1.05 }}
// //                     whileTap={{ scale: 0.95 }}
// //                   >
// //                     <img
// //                       src="/data/payx/google-store.png"
// //                       alt="Get it on Google Play"
// //                       className="h-12"
// //                     />
// //                   </motion.a>
// //                 </div>

// //                 <div className="flex flex-col md:flex-row gap-4 md:gap-8">
// //                   <div className="flex items-center gap-2">
// //                     <CheckCircle className="text-accent" size={20} />
// //                     <span className="text-gray-300 font-medium">
// //                       Fast & Reliable
// //                     </span>
// //                   </div>
// //                   <div className="flex items-center gap-2">
// //                     <CheckCircle className="text-accent" size={20} />
// //                     <span className="text-gray-300 font-medium">
// //                       Secure & Compliant
// //                     </span>
// //                   </div>
// //                   <div className="flex items-center gap-2">
// //                     <CheckCircle className="text-accent" size={20} />
// //                     <span className="text-gray-300 font-medium">
// //                       Global Reach
// //                     </span>
// //                   </div>
// //                 </div>
// //               </motion.div>

// //               {/* Right content - Realistic iPhone Mockups */}
// //               <motion.div
// //                 className="w-full md:w-1/2 relative"
// //                 initial={{ opacity: 0, scale: 0.9 }}
// //                 animate={{ opacity: 1, scale: 1 }}
// //                 transition={{ duration: 0.8, delay: 0.2 }}
// //               >
// //                 <div className="relative w-full h-full flex justify-center">
// //                   {/* Main iPhone */}
// //                   <motion.div
// //                     className="relative z-30"
// //                     animate={{ y: [0, -10, 0] }}
// //                     transition={{
// //                       repeat: Infinity,
// //                       duration: 4,
// //                       ease: 'easeInOut',
// //                     }}
// //                   >
// //                     <div className="iphone-device">
// //                       {/* iPhone frame */}
// //                       <div className="iphone-frame relative">
// //                         {/* iPhone notch */}
// //                         {/* <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-[35%] h-7 bg-black rounded-b-3xl z-20"></div> */}

// //                         {/* iPhone screen content */}
// //                         <div className="iphone-screen">
// //                           <img
// //                             src="/data/payx/payx-mobile-1.png"
// //                             alt="PayX Mobile App"
// //                             className="w-full h-full object-cover rounded-[32px]"
// //                           />
// //                         </div>

// //                         {/* Home indicator */}
// //                         {/* <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-[40%] h-1 bg-white rounded-full z-20"></div> */}
// //                       </div>
// //                     </div>
// //                   </motion.div>

// //                   {/* Second iPhone - offset to left */}
// //                   <motion.div
// //                     className="absolute left-0 -bottom-10 z-20 hidden md:block"
// //                     animate={{ y: [0, -5, 0] }}
// //                     transition={{
// //                       repeat: Infinity,
// //                       duration: 4.5,
// //                       ease: 'easeInOut',
// //                       delay: 0.5,
// //                     }}
// //                   >
// //                     <div className="iphone-device scale-[0.8]">
// //                       {/* iPhone frame */}
// //                       <div className="iphone-frame relative">
// //                         {/* iPhone notch */}
// //                         {/* <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-[35%] h-7 bg-black rounded-b-3xl z-20"></div> */}

// //                         {/* iPhone screen content */}
// //                         <div className="iphone-screen">
// //                           <img
// //                             src="/data/payx/payx-mobile-2.png"
// //                             alt="PayX Mobile App"
// //                             className="w-full h-full object-cover rounded-[32px]"
// //                           />
// //                         </div>

// //                         {/* Home indicator */}
// //                         {/* <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-[40%] h-1 bg-white rounded-full z-20"></div> */}
// //                       </div>
// //                     </div>
// //                   </motion.div>

// //                   {/* Third iPhone - offset to right */}
// //                   <motion.div
// //                     className="absolute right-0 -bottom-5 z-10 hidden md:block"
// //                     animate={{ y: [0, -8, 0] }}
// //                     transition={{
// //                       repeat: Infinity,
// //                       duration: 5,
// //                       ease: 'easeInOut',
// //                       delay: 1,
// //                     }}
// //                   >
// //                     <div className="iphone-device scale-[0.85]">
// //                       {/* iPhone frame */}
// //                       <div className="iphone-frame relative">
// //                         {/* iPhone notch */}
// //                         {/* <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-[35%] h-7 bg-black rounded-b-3xl z-40"></div> */}

// //                         {/* iPhone screen content */}
// //                         <div className="iphone-screen">
// //                           <img
// //                             src="/data/payx/payx-mobile-3.png"
// //                             alt="PayX Mobile App"
// //                             className="w-full h-full object-cover rounded-[32px]"
// //                           />
// //                         </div>

// //                         {/* Home indicator */}
// //                         {/* <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-[40%] h-1 bg-white rounded-full z-20"></div> */}
// //                       </div>
// //                     </div>
// //                   </motion.div>

// //                   {/* Decorative elements */}
// //                   <motion.div
// //                     className="absolute top-10 left-10 w-20 h-20 bg-accent rounded-full opacity-10 blur-xl"
// //                     animate={{
// //                       scale: [1, 1.2, 1],
// //                       opacity: [0.1, 0.2, 0.1],
// //                     }}
// //                     transition={{
// //                       repeat: Infinity,
// //                       duration: 4,
// //                     }}
// //                   />
// //                   <motion.div
// //                     className="absolute bottom-20 right-10 w-16 h-16 bg-white rounded-full opacity-10 blur-xl"
// //                     animate={{
// //                       scale: [1, 1.3, 1],
// //                       opacity: [0.1, 0.2, 0.1],
// //                     }}
// //                     transition={{
// //                       repeat: Infinity,
// //                       duration: 5,
// //                       delay: 1,
// //                     }}
// //                   />
// //                 </div>
// //               </motion.div>
// //             </div>
// //           </Carousel.Item>
// //         </Carousel>
// //       </div>
// //     </section>
// //   );
// // };

// // export default HeroSection;

// import React, { useEffect, useState } from "react";
// import { motion } from "framer-motion";
// import { Button } from "./ui/button";
// import { ArrowRight, CheckCircle } from "lucide-react";
// import { Carousel } from "react-bootstrap";
// import "./carousel.css";

// const HeroSection = ({ targetId }: any) => {
//   const [imagesLoaded, setImagesLoaded] = useState(false);

//   // Preload all images before showing carousel
//   useEffect(() => {
//     const images = [
//       "/data/payx/payx-logo.png",
//       "/data/payx/payx-card.png",
//       "/data/payx/payx-mobile-1.png",
//       "/data/payx/payx-mobile-2.png",
//       "/data/payx/payx-mobile-3.png",
//     ];
//     let loadedCount = 0;

//     images.forEach((src) => {
//       const img = new Image();
//       img.src = src;
//       img.onload = () => {
//         loadedCount++;
//         if (loadedCount === images.length) {
//           setImagesLoaded(true);
//         }
//       };
//     });
//   }, []);

//   const scrollToTarget = () => {
//     const targetElement = document.getElementById(targetId);
//     if (targetElement) {
//       document.documentElement.classList.add("smooth-scroll");
//       targetElement.scrollIntoView({ behavior: "smooth", block: "center" });

//       setTimeout(() => {
//         const inputElement = targetElement.querySelector("input");
//         if (inputElement) inputElement.focus();

//         setTimeout(() => {
//           document.documentElement.classList.remove("smooth-scroll");
//         }, 1000);
//       }, 800);
//     }
//   };

//   if (!imagesLoaded) {
//     return (
//       <section className="pt-24 pb-12 md:py-28 bg-black text-white flex justify-center items-center">
//         <p>Loading...</p>
//       </section>
//     );
//   }

//   return (
//     <section className="pt-24 pb-12 md:py-28 bg-black text-white">
//       <div className="container px-4 mx-auto">
//         <Carousel interval={5000} fade={false} controls indicators>
//           {/* Slide 1 */}
//           <Carousel.Item>
//             <div className="flex flex-col md:flex-row items-center gap-12 lg:gap-20">
//               {/* Left Content */}
//               <motion.div
//                 className="w-full md:w-1/2 motion-animated"
//                 initial={{ opacity: 0, y: 20 }}
//                 whileInView={{ opacity: 1, y: 0 }}
//                 viewport={{ once: true }}
//                 transition={{ duration: 0.8 }}
//               >
//                 <div className="mb-6">
//                   <img
//                     src="/data/payx/payx-logo.png"
//                     alt="PayX Logo"
//                     style={{ height: "160px", width: "210px" }}
//                   />
//                 </div>

//                 <h1 className="text-4xl md:text-6xl font-bold mb-6 text-white">
//                   Introducing the{" "}
//                   <span className="text-blue-400">PayX Card</span>
//                 </h1>

//                 <p className="text-gray-300 text-lg md:text-xl mb-8 md:pr-12">
//                   Experience the perfect blend of physical convenience and
//                   digital innovation with our new PayX Card.
//                 </p>

//                 <div className="flex flex-col sm:flex-row gap-4 mb-8">
//                   <Button className="bg-white hover:bg-gray-200 text-black rounded-full text-lg px-8 py-6 shadow-btn flex items-center gap-2">
//                     Order Your Card <ArrowRight size={18} />
//                   </Button>
//                   <Button
//                     variant="outline"
//                     className="border-2 border-white text-white bg-white/10 rounded-full text-lg px-8 py-6"
//                   >
//                     Learn More
//                   </Button>
//                 </div>

//                 <div className="flex flex-col md:flex-row gap-4 md:gap-8">
//                   {["Global Acceptance", "Instant Sync", "Extra Security"].map(
//                     (text, i) => (
//                       <div key={i} className="flex items-center gap-2">
//                         <CheckCircle className="text-accent" size={20} />
//                         <span className="text-gray-300 font-medium">{text}</span>
//                       </div>
//                     )
//                   )}
//                 </div>
//               </motion.div>

//               {/* Right Content */}
//               <motion.div
//                 className="w-full md:w-1/2 relative motion-animated"
//                 initial={{ opacity: 0, scale: 0.9 }}
//                 whileInView={{ opacity: 1, scale: 1 }}
//                 viewport={{ once: true }}
//                 transition={{ duration: 0.8, delay: 0.2 }}
//               >
//                 <div className="flex justify-center">
//                   <motion.div
//                     animate={{
//                       rotateY: [0, 15, 0, -15, 0],
//                       scale: [1, 1.05, 1],
//                     }}
//                     transition={{
//                       repeat: Infinity,
//                       duration: 8,
//                       ease: "easeInOut",
//                     }}
//                   >
//                     <img
//                       src="/data/payx/payx-card.png"
//                       alt="PayX Physical Card"
//                       className="w-full max-w-md h-auto object-contain"
//                     />
//                   </motion.div>
//                 </div>
//               </motion.div>
//             </div>
//           </Carousel.Item>

//           {/* Slide 2 */}
//           <Carousel.Item>
//             <div className=" flex flex-col md:flex-row items-center gap-12 lg:gap-20">
//               {/* Left */}
//               <motion.div
//                 className="w-full md:w-1/2 motion-animated"
//                 initial={{ opacity: 0, y: 20 }}
//                 whileInView={{ opacity: 1, y: 0 }}
//                 viewport={{ once: true }}
//                 transition={{ duration: 0.8 }}
//               >
//                 <div className="ms-10 mb-6">
//                   <img
//                     src="/data/payx/payx-logo.png"
//                     alt="PayX Logo"
//                     style={{ height: "160px", width: "210px" }}
//                   />
//                 </div>

//                 <p className="text-gray-300 text-lg md:text-xl mb-8 md:pr-12">
//                   Send, receive, and manage money effortlessly with our secure,
//                   fast, and intuitive digital payment platform.
//                 </p>

//                 <div className="flex flex-col sm:flex-row gap-4 mb-8">
//                   <Button
//                     variant="outline"
//                     className="border-2 border-white text-white bg-white/10 rounded-full text-lg px-8 py-6"
//                     onClick={scrollToTarget}
//                   >
//                     Learn More
//                   </Button>
//                 </div>

//                 <div className="flex flex-wrap gap-4 mb-10">
//                   {[
//                     {
//                       img: "/data/payx/app-store.png",
//                       alt: "Download on App Store",
//                     },
//                     {
//                       img: "/data/payx/google-store.png",
//                       alt: "Get it on Google Play",
//                     },
//                   ].map((badge, i) => (
//                     <motion.a
//                       key={i}
//                       href="#"
//                       className="flex items-center rounded-xl"
//                       whileHover={{ scale: 1.05 }}
//                       whileTap={{ scale: 0.95 }}
//                     >
//                       <img src={badge.img} alt={badge.alt} className="h-12" />
//                     </motion.a>
//                   ))}
//                 </div>

//                 <div className="flex flex-col md:flex-row gap-4 md:gap-8">
//                   {["Fast & Reliable", "Secure & Compliant", "Global Reach"].map(
//                     (text, i) => (
//                       <div key={i} className="flex items-center gap-2">
//                         <CheckCircle className="text-accent" size={20} />
//                         <span className="text-gray-300 font-medium">{text}</span>
//                       </div>
//                     )
//                   )}
//                 </div>
//               </motion.div>

//               {/* Right - iPhones */}
//               <motion.div
//                 className="w-full md:w-1/2 relative motion-animated"
//                 initial={{ opacity: 0, scale: 0.9 }}
//                 whileInView={{ opacity: 1, scale: 1 }}
//                 viewport={{ once: true }}
//                 transition={{ duration: 0.8, delay: 0.2 }}
//               >
//                 <div className="relative w-full h-full flex justify-center">
//                   {/* Phone images */}
//                   {[
//                     {
//                       src: "/data/payx/payx-mobile-1.png",
//                       className: "relative z-30",
//                       scale: 1,
//                       y: [0, -10, 0],
//                       duration: 4,
//                       delay: 0,
//                     },
//                     {
//                       src: "/data/payx/payx-mobile-2.png",
//                       className: "absolute left-0 -bottom-10 z-20 hidden md:block",
//                       scale: 0.8,
//                       y: [0, -5, 0],
//                       duration: 4.5,
//                       delay: 0.5,
//                     },
//                     {
//                       src: "/data/payx/payx-mobile-3.png",
//                       className: "absolute right-0 -bottom-5 z-10 hidden md:block",
//                       scale: 0.85,
//                       y: [0, -8, 0],
//                       duration: 5,
//                       delay: 1,
//                     },
//                   ].map((phone, i) => (
//                     <motion.div
//                       key={i}
//                       className={phone.className}
//                       animate={{ y: phone.y }}
//                       transition={{
//                         repeat: Infinity,
//                         duration: phone.duration,
//                         ease: "easeInOut",
//                         delay: phone.delay,
//                       }}
//                       style={{ transform: `scale(${phone.scale})` }}
//                     >
//                       <div className="iphone-device">
//                         <div className="iphone-frame relative">
//                           <div className="iphone-screen">
//                             <img
//                               src={phone.src}
//                               alt="PayX Mobile App"
//                               className="w-full h-full object-cover rounded-[32px]"
//                             />
//                           </div>
//                         </div>
//                       </div>
//                     </motion.div>
//                   ))}
//                 </div>
//               </motion.div>
//             </div>
//           </Carousel.Item>
//         </Carousel>
//       </div>
//     </section>
//   );
// };

// export default HeroSection;

import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "./ui/button";
import { ArrowRight, CheckCircle } from "lucide-react";
import { Carousel } from "react-bootstrap";
import "./carousel.css";

const HeroSection = ({ targetId }: any) => {
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const slideRef = useRef<HTMLDivElement | null>(null);

  // Preload images for smoother animation
  useEffect(() => {
    const images = [
      "/data/payx/payx-logo.png",
      "/data/payx/payx-card.png",
      "/data/payx/payx-mobile-1.png",
      "/data/payx/payx-mobile-2.png",
      "/data/payx/payx-mobile-3.png",
    ];
    let loadedCount = 0;
    images.forEach((src) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        loadedCount++;
        if (loadedCount === images.length) {
          setImagesLoaded(true);
        }
      };
    });
  }, []);

  // Smooth scroll handler
  const scrollToTarget = () => {
    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  if (!imagesLoaded) {
    return (
      <section className="hero-section bg-black text-white flex justify-center items-center">
        <p>Loading...</p>
      </section>
    );
  }

  return (
    <section className="hero-section bg-black text-white">
      <div className="container px-4 mx-auto">
      
            <div ref={slideRef} className="hero-slide">
              {/* Left content */}
              <motion.div
                className="w-full md:w-1/2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                <div className="mb-6">
                  <img
                    src="/data/payx/payx-logo.png"
                    alt="PayX Logo"
                    style={{ height: "160px", width: "210px" }}
                  />
                </div>
                <h1 className="text-4xl md:text-6xl font-bold mb-6 text-white">
                  Introducing the <span className="text-blue-400">PayX Card</span>
                </h1>
                <p className="text-gray-300 text-lg md:text-xl mb-8 md:pr-12">
                  Experience the perfect blend of physical convenience and digital innovation with our new PayX Card.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                  {/* <Button className="bg-white hover:bg-gray-200 text-black rounded-full text-lg px-8 py-6 shadow-btn flex items-center gap-2">
                    Order Your Card <ArrowRight size={18} />
                  </Button>
                  <Button
                    variant="outline"
                    className="border-2 border-white text-white bg-white/10 rounded-full text-lg px-8 py-6"
                  >
                    Learn More
                  </Button> */}
                </div>
                <div className="flex flex-col md:flex-row gap-4 md:gap-8">
                  {["Global Acceptance", "Instant Sync", "Extra Security"].map((text, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <CheckCircle className="text-accent" size={20} />
                      <span className="text-gray-300 font-medium">{text}</span>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Right content */}
              <motion.div
                className="w-full md:w-1/2 relative"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <div className="flex justify-center">
                  <motion.div
                    animate={{ rotateY: [0, 15, 0, -15, 0], scale: [1, 1.05, 1] }}
                    transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
                  >
                    <img
                      src="/data/payx/payx-card.png"
                      alt="PayX Physical Card"
                      className="w-full max-w-md h-auto object-contain"
                    />
                  </motion.div>
                </div>
              </motion.div>
            </div>
         

          {/* Slide 2 */}
         
            <div className="hero-slide">
              {/* Left content */}
              <motion.div
                className="w-full md:w-1/2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                <div className="ms-10 mb-6">
                  <img
                    src="/data/payx/payx-logo.png"
                    alt="PayX Logo"
                    style={{ height: "160px", width: "210px" }}
                  />
                </div>
                <p className="text-gray-300 text-lg md:text-xl mb-8 md:pr-12">
                  Send, receive, and manage money effortlessly with our secure, fast, and intuitive digital payment platform.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                  <Button
                    variant="outline"
                    className="border-2 border-white text-white bg-white/10 rounded-full text-lg px-8 py-6"
                    onClick={scrollToTarget}
                  >
                    Learn More
                  </Button>
                </div>
                <div className="flex flex-wrap gap-4 mb-10">
                  {[
                    { img: "/data/payx/app-store.png", alt: "Download on App Store" },
                    { img: "/data/payx/google-store.png", alt: "Get it on Google Play" },
                  ].map((badge, i) => (
                    <motion.a
                      key={i}
                      href="#"
                      className="flex items-center rounded-xl"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <img src={badge.img} alt={badge.alt} className="h-12" />
                    </motion.a>
                  ))}
                </div>
                <div className="flex flex-col md:flex-row gap-4 md:gap-8">
                  {["Fast & Reliable", "Secure & Compliant", "Global Reach"].map((text, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <CheckCircle className="text-accent" size={20} />
                      <span className="text-gray-300 font-medium">{text}</span>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Right content */}
              <motion.div
                className="w-full md:w-1/2 relative"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <div className="relative w-full h-full flex justify-center">
                  {[
                    { src: "/data/payx/payx-mobile-1.png", className: "relative z-30", scale: 1, y: [0, -10, 0], duration: 4, delay: 0 },
                    { src: "/data/payx/payx-mobile-2.png", className: "absolute left-0 -bottom-10 z-20 hidden md:block", scale: 0.8, y: [0, -5, 0], duration: 4.5, delay: 0.5 },
                    { src: "/data/payx/payx-mobile-3.png", className: "absolute right-0 -bottom-5 z-10 hidden md:block", scale: 0.85, y: [0, -8, 0], duration: 5, delay: 1 },
                  ].map((phone, i) => (
                    <motion.div
                      key={i}
                      className={phone.className}
                      animate={{ y: phone.y }}
                      transition={{ repeat: Infinity, duration: phone.duration, ease: "easeInOut", delay: phone.delay }}
                      style={{ transform: `scale(${phone.scale})` }}
                    >
                      <div className="iphone-device">
                        <div className="iphone-screen">
                          <img src={phone.src} alt="PayX Mobile App" className="w-full h-full object-cover rounded-[32px]" />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
         
      </div>
    </section>
  );
};

export default HeroSection;
