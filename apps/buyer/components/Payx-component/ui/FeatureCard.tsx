import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { LucideIcon } from 'lucide-react';

interface FeatureCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  delay?: number;
  colorClass?: string;
  bgColorClass?: string;
}

const FeatureCard = ({
  title,
  description,
  icon: Icon,
  delay = 0,
  colorClass = 'text-black',
  bgColorClass = 'bg-white',
}: FeatureCardProps) => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const cardVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0 },
  };

  const iconVariants = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 2,
      transition: {
        type: 'spring' as const,
        stiffness: 260,
        damping: 20,
        delay: delay + 0.2,
      },
    },
    hover: {
      scale: 1.1,
      rotate: [0, 10, -10, 0],
      transition: { duration: 0.5 },
    },
  };

  // Get background and border color based on colorClass
  const getBgColor = () => {
    if (colorClass === 'text-black') return 'bg-white/10';
    if (colorClass === 'text-white') return 'bg-black/10';
    if (colorClass === 'text-accent') return 'bg-accent/10';
    return 'bg-white/10';
  };

  return (
    <motion.div
      ref={ref}
      variants={cardVariants}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -10, boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
      className="bg-white/10 rounded-2xl p-6 shadow-feature hover:shadow-lg transition-all duration-300 relative overflow-hidden border border-white/20"
    >
      {/* Decorative background elements */}
      <motion.div
        className="absolute -z-10 top-0 right-0 w-32 h-32 rounded-full blur-xl opacity-20"
        // style={{
        //   background: colorClass === 'text-black' ? 'linear-gradient(140deg, #FFFFFF, #CCCCCC)' :
        //               colorClass === 'text-accent' ? 'linear-gradient(140deg, #0A84FF, #0062CC)' :
        //               'linear-gradient(140deg, #FFFFFF, #CCCCCC)'
        // }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.2, 0.3, 0.2],
        }}
        transition={{
          repeat: Infinity,
          duration: 5,
          repeatType: 'reverse',
        }}
      />

      <motion.div
        className="mb-5 p-4 rounded-full inline-block"
        variants={iconVariants}
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
        whileHover="hover"
        style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
      >
        <Icon className="w-8 h-8 text-white" />
      </motion.div>

      <motion.h3
        className="text-xl font-bold mb-3 text-white"
        initial={{ opacity: 0, x: -20 }}
        animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
        transition={{ duration: 0.4, delay: delay + 0.3 }}
      >
        {title}
      </motion.h3>

      <motion.p
        className="text-gray-300"
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.4, delay: delay + 0.4 }}
      >
        {description}
      </motion.p>

      {/* Subtle animated line */}
      <motion.div
        className="absolute bottom-0 left-0 h-1 bg-gradient-to-r"
        style={{
          backgroundImage:
            'linear-gradient(to right, #FFFFFF, rgba(255,255,255,0.3))',
        }}
        initial={{ width: 0 }}
        animate={inView ? { width: '100%' } : { width: 0 }}
        transition={{ duration: 0.6, delay: delay + 0.5 }}
      />
    </motion.div>
  );
};

export default FeatureCard;
