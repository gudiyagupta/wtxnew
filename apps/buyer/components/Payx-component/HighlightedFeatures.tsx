
import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import AnimatedFeature from './AnimatedFeature';
import { CreditCard, Globe, Lock } from 'lucide-react';

const HighlightedFeatures = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <section id="benefits" className="py-16 bg-black">
      <div className="container px-4 mx-auto">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">Why Choose PayX?</h2>
          <p className="text-gray-400 text-lg md:max-w-2xl mx-auto">
            Experience the difference with our cutting-edge payment technology that millions of users trust worldwide.
          </p>
        </motion.div>

        <AnimatedFeature
          title="Effortless Payments for Businesses"
          description="Integrate PayX SDK to accept payments across various platforms. Enable recurring payments and QR code transactions for a seamless checkout experience for your customers."
          icon={CreditCard}
          colorClass="bg-white"
          imageSrc="/lovable-uploads/3c4cea30-fa17-4e16-be1c-f809ee416563.png"
        />
        
        <AnimatedFeature
          title="International Transfers Made Easy"
          description="Send money across borders with real-time exchange rates and minimal fees. Our global network ensures your money reaches its destination securely and quickly."
          icon={Globe}
          colorClass="bg-white"
          reverse={true}
          imageSrc="/lovable-uploads/110d905f-7cee-455a-aedc-77b9037c80d3.png"
        />
        
        <AnimatedFeature
          title="Bank-Level Security & Compliance"
          description="Rest easy knowing your transactions are protected by industry-leading security measures, including Two-Factor Authentication and advanced encryption protocols."
          icon={Lock}
          colorClass="bg-white"
          imageSrc="/lovable-uploads/b1e2a393-fe85-425b-b74c-73ce1cba87dc.png"
        />
      </div>
    </section>
  );
};

export default HighlightedFeatures;
