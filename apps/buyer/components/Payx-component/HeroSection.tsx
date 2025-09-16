import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Button } from './ui/button';
import {  CheckCircle } from 'lucide-react';
import './carousel.css';

const HeroSection = ({ targetId }: any) => {
  const [imagesLoaded, setImagesLoaded] = useState(false);


  // Preload images for smoother animation
  useEffect(() => {
    const images = [
      '/data/payx/payx-logo.png',
      '/data/payx/payx-card.png',
      '/data/payx/payx-mobile-1.png',
      '/data/payx/payx-mobile-2.png',
      '/data/payx/payx-mobile-3.png',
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
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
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
            </div>
            <p className="text-gray-300 text-lg md:text-xl mb-8 md:pr-12">
              Send, receive, and manage money effortlessly with our secure,
              fast, and intuitive digital payment platform.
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
                {
                  img: '/data/payx/app-store.png',
                  alt: 'Download on App Store',
                },
                {
                  img: '/data/payx/google-store.png',
                  alt: 'Get it on Google Play',
                },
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
              {['Fast & Reliable', 'Secure & Compliant', 'Global Reach'].map(
                (text, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <CheckCircle className="text-accent" size={20} />
                    <span className="text-gray-300 font-medium">{text}</span>
                  </div>
                )
              )}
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
                {
                  src: '/data/payx/payx-mobile-1.png',
                  className: 'relative z-30',
                  scale: 1,
                  y: [0, -10, 0],
                  duration: 4,
                  delay: 0,
                },
                {
                  src: '/data/payx/payx-mobile-2.png',
                  className: 'absolute left-0 -bottom-10 z-20 hidden md:block',
                  scale: 0.8,
                  y: [0, -5, 0],
                  duration: 4.5,
                  delay: 0.5,
                },
                {
                  src: '/data/payx/payx-mobile-3.png',
                  className: 'absolute right-0 -bottom-5 z-10 hidden md:block',
                  scale: 0.85,
                  y: [0, -8, 0],
                  duration: 5,
                  delay: 1,
                },
              ].map((phone, i) => (
                <motion.div
                  key={i}
                  className={phone.className}
                  animate={{ y: phone.y }}
                  transition={{
                    repeat: Infinity,
                    duration: phone.duration,
                    ease: 'easeInOut',
                    delay: phone.delay,
                  }}
                  style={{ transform: `scale(${phone.scale})` }}
                >
                  <div className="iphone-device">
                    <div className="iphone-screen">
                      <img
                        src={phone.src}
                        alt="PayX Mobile App"
                        className="w-full h-full object-cover rounded-[32px]"
                      />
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
