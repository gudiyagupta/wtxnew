import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Shield, Lock, AlertTriangle, Fingerprint } from 'lucide-react';

const SecuritySection = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const securityFeatures = [
    {
      icon: Lock,
      title: 'Two-Factor Authentication',
      description:
        'Protect your account with an additional layer of security using OTP-based login verification.',
    },
    {
      icon: Shield,
      title: 'End-to-End Encryption',
      description:
        'Your data is encrypted from the moment it leaves your device until it reaches our servers.',
    },
    {
      icon: AlertTriangle,
      title: 'Fraud Detection',
      description:
        'Advanced algorithms continuously monitor for suspicious activities to protect your account.',
    },
    {
      icon: Fingerprint,
      title: 'Biometric Authentication',
      description:
        'Use your fingerprint or face ID to securely access your account without passwords.',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <section id="security" className="py-20 bg-gray-900 text-white">
      <div className="container px-4 mx-auto">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
            Robust Security & Compliance
          </h2>
          <p className="text-gray-300 text-lg md:max-w-2xl mx-auto">
            Your security is our top priority. PayX employs industry-leading
            security measures to keep your data and funds safe.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {securityFeatures.map((feature, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="bg-gray-800 rounded-xl p-6 hover:bg-gray-700 transition-colors"
            >
              <div className="mb-4 p-3 bg-primary/20 rounded-full inline-block">
                <feature.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-white">
                {feature.title}
              </h3>
              <p className="text-gray-400">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          style={{
            background:
              'linear-gradient(to right, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05))',
          }}
          className="mt-16 from-primary/20 to-secondary/20 rounded-2xl p-8 text-center"
        >
          <div className="flex justify-center mb-6">
            <Shield className="w-16 h-16 text-secondary" />
          </div>
          <h3 className="text-2xl font-bold mb-4 text-white">
            Compliance with Global Standards
          </h3>
          <p className="text-gray-300 md:max-w-2xl mx-auto">
            PayX is fully compliant with international financial regulations and
            standards, ensuring your transactions are legal and protected across
            borders.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default SecuritySection;
