
import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { LucideIcon } from 'lucide-react';

interface AnimatedFeatureProps {
  title: string;
  description: string;
  icon: LucideIcon;
  colorClass?: string;
  reverse?: boolean;
  imageSrc?: string;
}

const AnimatedFeature = ({
  title,
  description,
  icon: Icon,
  colorClass = "bg-white",
  reverse = false,
  imageSrc
}: AnimatedFeatureProps) => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  // Enhanced animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  return (
    <motion.div
      ref={ref}
      variants={containerVariants}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      className={`flex flex-col ${reverse ? 'md:flex-row-reverse' : 'md:flex-row'} gap-8 items-center py-16`}
    >
      {/* Text Content */}
      <div className="w-full md:w-1/2">
        <motion.div variants={itemVariants} className="mb-8">
          <div className={`inline-flex items-center justify-center p-4 rounded-full ${colorClass} text-black`}>
            <Icon/>
          </div>
        </motion.div>
        
        <motion.h3
          variants={itemVariants}
          className="text-2xl md:text-3xl font-bold mb-4 text-white"
        >
          {title}
        </motion.h3>
        
        <motion.p
          variants={itemVariants}
          className="text-gray-400 text-lg"
        >
          {description}
        </motion.p>
      </div>
      
      {/* Animated Illustration or Device mockup */}
      <div className="w-full md:w-1/2 flex justify-center">
        <motion.div
          variants={itemVariants}
          className="relative"
        >
          {imageSrc ? (
            <div className="relative">
              {/* Enhanced iOS-style device frame - reduced size */}
              <motion.div 
                className="iphone-frame relative rounded-[38px] overflow-hidden border-[10px] border-[#1A1A1A] shadow-2xl max-w-[250px]"
                animate={{ 
                  y: [0, -10, 0],
                  rotateZ: [0, 1, 0, -1, 0],
                }}
                transition={{ 
                  y: {
                    repeat: Infinity, 
                    duration: 6,
                    ease: "easeInOut"
                  },
                  rotateZ: {
                    repeat: Infinity,
                    duration: 8,
                    ease: "easeInOut"
                  }
                }}
              >
                {/* Dynamic island / notch */}
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-1/2 h-4 bg-black rounded-b-3xl z-20"></div>
                
                {/* Screen content */}
                <img
                  src={imageSrc}
                  alt={title}
                  className="rounded-[30px]"
                  style={{height:"660px",width:"320px"}}
                />
                
                {/* Home indicator */}
                <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-1/3 h-[2px] bg-white rounded-full z-20"></div>
                
                {/* Feature highlight animation - pulsing circle */}
                <motion.div 
                  className="absolute"
                  style={{ 
                    top: '50%', 
                    left: '50%', 
                  }}
                  animate={{ 
                    scale: [1, 1.5, 1],
                    opacity: [0.7, 0, 0.7],
                  }}
                  transition={{ 
                    repeat: Infinity, 
                    duration: 3,
                  }}
                >
                  <div className="w-12 h-12 rounded-full bg-accent/20"></div>
                </motion.div>
              </motion.div>
            </div>
          ) : (
            <div className={`h-48 w-48 ${colorClass} rounded-3xl flex items-center justify-center animate-float-slow`}>
              <Icon className="w-20 h-20 text-black" />
            </div>
          )}
          
          {/* Decorative elements */}
          <motion.div
            className="absolute -z-10 top-8 -left-8 w-24 h-24 rounded-full blur-3xl opacity-10"
            style={{
              background: 'white',
            }}
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.2, 0.1]
            }}
            transition={{ 
              repeat: Infinity, 
              duration: 5
            }}
          />
          
          <motion.div
            className="absolute -z-10 -bottom-4 -right-4 w-20 h-20 rounded-full blur-3xl opacity-10"
            style={{
              background: '#0A84FF',
            }}
            animate={{ 
              scale: [1, 1.3, 1],
              opacity: [0.1, 0.2, 0.1]
            }}
            transition={{ 
              repeat: Infinity, 
              duration: 4,
              delay: 1
            }}
          />
        </motion.div>
      </div>
    </motion.div>
  );
};

export default AnimatedFeature;