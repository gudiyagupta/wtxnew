import React from 'react';
import { motion } from 'framer-motion';
import { Button } from './ui/button';
import { ArrowRight, CheckCircle } from 'lucide-react';

const HeroSection = ({ targetId }: any) => {
  const scrollToTarget = () => {
    const targetElement = document.getElementById(targetId);

    if (targetElement) {
      // Add smooth scroll class to html
      document.documentElement.classList.add('smooth-scroll');

      // Scroll to element
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });

      // Focus the input after scrolling
      setTimeout(() => {
        const inputElement = targetElement.querySelector('input');
        if (inputElement) {
          inputElement.focus();
        }

        // Remove smooth scroll class after animation completes
        setTimeout(() => {
          document.documentElement.classList.remove('smooth-scroll');
        }, 1000);
      }, 800);
    }
  };
  return (
    <section className="mt-20 pb-12 md:py-28 bg-black text-white">
      <div className="container px-4 mx-auto">
        <div className="flex flex-col md:flex-row items-center gap-12 lg:gap-20">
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
                style={{ height: '160px', width: '210px' }}
              />
            </div>

            <p className="text-gray-300 text-lg md:text-xl mb-8 md:pr-12">
              Send, receive, and manage money effortlessly with our secure,
              fast, and intuitive digital payment platform.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              {/* <Button className="bg-white hover:bg-gray-200 text-black rounded-full text-lg px-8 py-6 shadow-btn flex items-center gap-2">
                Get Started <ArrowRight size={18} />
              </Button> */}
              <div>
                <Button
                  variant="outline"
                  className="border-2 border-white text-white bg-white/10 rounded-full text-lg px-8 py-6"
                  onClick={scrollToTarget}
                >
                  Learn More
                </Button>
              </div>
            </div>

            {/* App Store Badges */}
            <div className="flex flex-wrap gap-4 mb-10">
              <motion.a
                href="#"
                className="flex items-center rounded-xl"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <img
                  src="/data/payx/app-store.png"
                  alt="Download on the App Store"
                  className="h-12"
                />
              </motion.a>

              <motion.a
                href="#"
                className="flex items-center rounded-xl"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <img
                  src="/data/payx/google-store.png"
                  alt="Get it on Google Play"
                  className="h-12"
                />
              </motion.a>
            </div>

            <div className="flex flex-col md:flex-row gap-4 md:gap-8">
              <div className="flex items-center gap-2">
                <CheckCircle className="text-accent" size={20} />
                <span className="text-gray-300 font-medium">
                  Fast & Reliable
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="text-accent" size={20} />
                <span className="text-gray-300 font-medium">
                  Secure & Compliant
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="text-accent" size={20} />
                <span className="text-gray-300 font-medium">Global Reach</span>
              </div>
            </div>
          </motion.div>

          {/* Right content - Realistic iPhone Mockups */}
          <motion.div
            className="w-full md:w-1/2 relative"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="relative w-full h-full flex justify-center">
              {/* Main iPhone */}
              <motion.div
                className="relative z-30"
                animate={{ y: [0, -10, 0] }}
                transition={{
                  repeat: Infinity,
                  duration: 4,
                  ease: 'easeInOut',
                }}
              >
                <div className="iphone-device">
                  {/* iPhone frame */}
                  <div className="iphone-frame relative">
                    {/* iPhone notch */}
                    {/* <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-[35%] h-7 bg-black rounded-b-3xl z-20"></div> */}

                    {/* iPhone screen content */}
                    <div className="iphone-screen">
                      <img
                        src="/data/payx/payx-mobile-1.png"
                        alt="PayX Mobile App"
                        className="w-full h-full object-cover rounded-[32px]"
                      />
                    </div>

                    {/* Home indicator */}
                    {/* <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-[40%] h-1 bg-white rounded-full z-20"></div> */}
                  </div>
                </div>
              </motion.div>

              {/* Second iPhone - offset to left */}
              <motion.div
                className="absolute left-0 -bottom-10 z-20 hidden md:block"
                animate={{ y: [0, -5, 0] }}
                transition={{
                  repeat: Infinity,
                  duration: 4.5,
                  ease: 'easeInOut',
                  delay: 0.5,
                }}
              >
                <div className="iphone-device scale-[0.8]">
                  {/* iPhone frame */}
                  <div className="iphone-frame relative">
                    {/* iPhone notch */}
                    {/* <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-[35%] h-7 bg-black rounded-b-3xl z-20"></div> */}

                    {/* iPhone screen content */}
                    <div className="iphone-screen">
                      <img
                        src="/data/payx/payx-mobile-2.png"
                        alt="PayX Mobile App"
                        className="w-full h-full object-cover rounded-[32px]"
                      />
                    </div>

                    {/* Home indicator */}
                    {/* <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-[40%] h-1 bg-white rounded-full z-20"></div> */}
                  </div>
                </div>
              </motion.div>

              {/* Third iPhone - offset to right */}
              <motion.div
                className="absolute right-0 -bottom-5 z-10 hidden md:block"
                animate={{ y: [0, -8, 0] }}
                transition={{
                  repeat: Infinity,
                  duration: 5,
                  ease: 'easeInOut',
                  delay: 1,
                }}
              >
                <div className="iphone-device scale-[0.85]">
                  {/* iPhone frame */}
                  <div className="iphone-frame relative">
                    {/* iPhone notch */}
                    {/* <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-[35%] h-7 bg-black rounded-b-3xl z-40"></div> */}

                    {/* iPhone screen content */}
                    <div className="iphone-screen">
                      <img
                        src="/data/payx/payx-mobile-3.png"
                        alt="PayX Mobile App"
                        className="w-full h-full object-cover rounded-[32px]"
                      />
                    </div>

                    {/* Home indicator */}
                    {/* <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-[40%] h-1 bg-white rounded-full z-20"></div> */}
                  </div>
                </div>
              </motion.div>

              {/* Decorative elements */}
              <motion.div
                className="absolute top-10 left-10 w-20 h-20 bg-accent rounded-full opacity-10 blur-xl"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.1, 0.2, 0.1],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 4,
                }}
              />
              <motion.div
                className="absolute bottom-20 right-10 w-16 h-16 bg-white rounded-full opacity-10 blur-xl"
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.1, 0.2, 0.1],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 5,
                  delay: 1,
                }}
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
