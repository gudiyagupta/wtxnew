import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

const DataVisualizationSection = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  return (
    <section className="py-20 bg-gray-900 text-white">
      <div className="container px-4 mx-auto">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          ref={ref}
          className="flex justify-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-xl"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-white">
              Enhanced Payment Solutions
            </h2>
            <p className="text-gray-300">
              Experience the next generation of payment technology with PayX,
              designed to make your financial transactions seamless and secure.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default DataVisualizationSection;
