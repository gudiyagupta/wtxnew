import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Lock, Sliders, Bell } from 'lucide-react';

const UniqueFeatureSection = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const features = [
    {
      title: 'Safety First',
      description:
        'Use fingerprint or Face ID in our app so that only you can access your account',
      icon: Lock,
      color: 'bg-blue-400',
      textColor: 'text-blue-400',
    },
    {
      title: "You're in control",
      description:
        'Control and transparency at every step. Lost card? Simply freeze the card with a tap.',
      icon: Sliders,
      color: 'bg-green-400',
      textColor: 'text-green-400',
    },
    {
      title: 'Real-time alerts',
      description:
        'Get real-time alerts each time your account is used. Peace of mind at last.',
      icon: Bell,
      color: 'bg-green-200',
      textColor: 'text-teal-400',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.3 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <section className="py-20 bg-gray-900 text-white">
      <div className="container px-4 mx-auto">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-green-400">
            Unlike any app you've used before
          </h2>
          <p className="text-gray-300 text-lg md:max-w-2xl mx-auto">
            PayX offers unique features designed with security and user control
            in mind.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="grid grid-cols-1 md:grid-cols-3 gap-10"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              className="flex flex-col items-center text-center"
            >
              <motion.div
                className={`rounded-full w-40 h-40 ${feature.color} bg-opacity-20 flex items-center justify-center mb-6`}
                whileHover={{ scale: 1.05 }}
                animate={
                  inView
                    ? {
                        scale: [1, 1.05, 1],
                        rotateZ: [0, 5, 0, -5, 0],
                      }
                    : {}
                }
                transition={{
                  scale: {
                    repeat: Infinity,
                    duration: 4,
                    repeatType: 'reverse',
                  },
                  rotateZ: {
                    repeat: Infinity,
                    duration: 8,
                    repeatType: 'reverse',
                  },
                }}
              >
                {/* <Lock size={80} className={feature.textColor}/> */}
                <feature.icon size={80} />

                {/* Animated ring around the icon */}
                <motion.div
                  className={`absolute w-40 h-40 rounded-full border-2 ${feature.textColor} border-opacity-30`}
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.7, 0.3, 0.7],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 3,
                    repeatType: 'reverse',
                  }}
                />
              </motion.div>

              <motion.h3
                className={`text-2xl font-bold mb-3 ${feature.textColor}`}
                initial={{ opacity: 0, y: 10 }}
                animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                transition={{ duration: 0.4, delay: 0.3 + index * 0.2 }}
              >
                {feature.title}
              </motion.h3>

              <motion.p
                className="text-gray-300"
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: 0.4, delay: 0.5 + index * 0.2 }}
              >
                {feature.description}
              </motion.p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default UniqueFeatureSection;
