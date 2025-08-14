import React from 'react';
import { motion } from 'framer-motion';
import { Globe, Link, Shield, Gift } from 'lucide-react';

const PayXCardBenefitsSection = () => {
  const benefits = [
    {
      icon: Globe,
      title: 'Universal Acceptance',
      description:
        'Works worldwide wherever Mastercard/Visa is accepted. No borders, no limits.',
      accent: 'blue',
    },
    {
      icon: Link,
      title: 'Linked to Your PayX Wallet',
      description:
        'Instant sync with your PayX account. Real-time balance updates and seamless integration.',
      accent: 'green',
    },
    {
      icon: Shield,
      title: 'Extra Security',
      description:
        'Instant freeze/unfreeze, fraud alerts, and advanced security features for peace of mind.',
      accent: 'yellow',
    },
    {
      icon: Gift,
      title: 'Rewards on Every Transaction',
      description:
        'Earn cashback or reward points on every purchase. Make your money work harder for you.',
      accent: 'purple',
    },
  ];

  return (
    <section className="py-20 bg-gray-900">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
            Why Choose the <span className="text-blue-400">PayX Card?</span>
          </h2>
          <p className="text-gray-300 text-lg max-w-3xl mx-auto">
            Experience the perfect blend of physical convenience and digital
            innovation.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {benefits.map((benefit, index) => (
            <motion.div
              key={index}
              className="bg-gray-800 rounded-2xl p-8 text-center relative overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.05 }}
            >
              {/* Background accent line */}
              <div
                className={`absolute bottom-0 left-0 w-full h-1 bg-${benefit.accent}-400`}
              ></div>

              {/* Icon */}
              <div className="mb-6 flex justify-center">
                <div
                  className={`w-16 h-16 rounded-full bg-${benefit.accent}-400/20 flex items-center justify-center`}
                >
                  <benefit.icon
                    className={`w-8 h-8 text-${benefit.accent}-400`}
                  />
                </div>
              </div>

              {/* Content */}
              <h3 className="text-xl font-bold mb-4 text-white">
                {benefit.title}
              </h3>
              <p className="text-gray-300 leading-relaxed">
                {benefit.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Feature Image */}
        {/* <motion.div
          className="mt-20 text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <img 
            src="/lovable-uploads/32090749-043d-4e10-9f96-72b679b2c928.png" 
            alt="PayX Card Benefits" 
            className="w-full max-w-6xl mx-auto rounded-3xl shadow-2xl"
          />
        </motion.div> */}
      </div>
    </section>
  );
};

export default PayXCardBenefitsSection;
