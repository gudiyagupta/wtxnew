import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import FeatureCard from './ui/FeatureCard';
import {
  Zap,
  Globe2,
  Wallet,
  RefreshCcw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';

const FeaturesSection = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const features = [
    {
      title: 'Lightning-Fast Transfers',
      description:
        'Experience instant money transfers within the PayX network with our cutting-edge P2P payment system.',
      icon: Zap,
      colorClass: 'text-white',
    },
    {
      title: 'Global Remittance',
      description:
        'Send funds internationally with real-time exchange rates and complete transparency.',
      icon: Globe2,
      colorClass: 'text-white',
    },
    {
      title: 'Smart Account Integration',
      description:
        'Connect your bank accounts seamlessly with micro-deposit verification for hassle-free transactions.',
      icon: Wallet,
      colorClass: 'text-white',
    },
    {
      title: 'Multi-Currency Support',
      description:
        'Conduct transactions in various currencies with competitive exchange rates and zero hidden fees.',
      icon: RefreshCcw,
      colorClass: 'text-white',
    },
    {
      title: 'Advanced Security',
      description:
        'Protect your account with Two-Factor Authentication (2FA) and bank-level encryption.',
      icon: ShieldCheck,
      colorClass: 'text-white',
    },
    {
      title: 'Mobile-First Design',
      description:
        'Manage your money on the go with our intuitive mobile application for iOS and Android.',
      icon: Smartphone,
      colorClass: 'text-white',
    },
  ];

  return (
    <section id="features" className="py-20 bg-black">
      <div className="container px-4 mx-auto">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
            Powerful Features
          </h2>
          <p className="text-gray-400 text-lg md:max-w-2xl mx-auto">
            PayX offers a comprehensive suite of features designed to make your
            payment experience seamless, secure, and effortless.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <FeatureCard
              key={index}
              title={feature.title}
              description={feature.description}
              icon={feature.icon}
              delay={index * 0.1}
              colorClass={feature.colorClass}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
