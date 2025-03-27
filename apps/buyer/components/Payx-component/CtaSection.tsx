
import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Button } from './ui/button';
import { ArrowRight } from "lucide-react";

const CtaSection = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <section id="download" className="py-20 bg-black text-white">
      <div className="container px-4 mx-auto">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Get Started Today!</h2>
          <p className="text-gray-400 text-lg md:max-w-2xl mx-auto">
            Download PayX and start making payments effortlessly. Available on iOS and Android.
          </p>
        </motion.div>

        <div className="flex flex-col md:flex-row justify-center items-center gap-4 md:gap-8 mb-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <a href="#" className="block">
              <img 
                src="/lovable-uploads/e868225a-9412-4997-8af0-9d8c5c95fea2.png" 
                alt="Download on the App Store" 
                className="h-14"
              />
            </a>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <a href="#" className="block">
              <img 
                src="/lovable-uploads/c26bbe57-3794-4a99-b1ed-86c5d4fe35d4.png" 
                alt="Get it on Google Play" 
                className="h-14"
              />
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="bg-white/5 backdrop-blur-lg rounded-2xl p-8 text-center max-w-3xl mx-auto border border-white/10"
        >
          <h3 className="text-2xl font-bold mb-6">Ready to transform your payment experience?</h3>
          <p className="text-gray-400 mb-8">
            Join millions of satisfied users and businesses who trust PayX for their payment needs. Sign up now and receive special offers for new users!
          </p>
          <Button className="bg-white text-black hover:bg-gray-200 rounded-full text-lg px-8 py-6 shadow-btn flex items-center gap-2 mx-auto">
            Sign Up Now <ArrowRight size={18} />
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

export default CtaSection;
