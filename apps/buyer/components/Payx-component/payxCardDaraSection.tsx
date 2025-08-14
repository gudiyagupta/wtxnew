import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import {  CheckCircle } from "lucide-react";
import "./carousel.css";

const HeroCardSection = () => {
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
            PayX: The Financial Passport for a Borderless World
From local communities to global networks, experience crypto-ready payments, instant remittances, and secure global identity—all in one wallet.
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
         

         
      </div>
    </section>
  );
};

export default HeroCardSection;
