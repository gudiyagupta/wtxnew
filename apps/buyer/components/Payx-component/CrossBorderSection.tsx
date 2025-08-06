import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { EXPERTIES } from 'apps/buyer/assets';

const CrossBorderExpertiseSection = () => {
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

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  return (
    <section className="py-20 bg-gradient-to-b from-black to-gray-900 text-white">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            ref={ref}
            variants={containerVariants}
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            className="relative overflow-hidden rounded-xl shadow-2xl"
          >
            <motion.img
              variants={itemVariants}
              src={EXPERTIES.src}
              alt="Global trade map showing cross-border transactions"
              className="w-full h-auto"
            />
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            className="space-y-6"
          >
            <motion.h2
              variants={itemVariants}
              className="text-3xl md:text-4xl font-bold mb-6 text-white"
            >
              Expertise and proven track record in cross-border trade
            </motion.h2>

            <motion.p variants={itemVariants} className="text-lg text-gray-300">
              PayX's fulfillment business has successfully managed over 3,000
              direct import-export deals across more than 80 markets.
            </motion.p>

            <motion.div variants={itemVariants} className="space-y-4 pt-4">
              <div className="flex items-start">
                <span className="text-accent mr-3 text-xl">🔹</span>
                <p>
                  <span className="font-semibold text-xl">Global Reach:</span>{' '}
                  Our platform connects buyers and sellers across continents,
                  enabling seamless trade regardless of location.
                </p>
              </div>

              <div className="flex items-start">
                <span className="text-accent mr-3 text-xl">🔹</span>
                <p>
                  <span className="font-semibold text-xl">
                    Agricultural Focus:
                  </span>{' '}
                  Specialized experience in agricultural commodities, connecting
                  farmers directly with global markets.
                </p>
              </div>

              <div className="flex items-start">
                <span className="text-accent mr-3 text-xl">🔹</span>
                <p>
                  <span className="font-semibold text-xl">
                    Verified Trade Routes:
                  </span>{' '}
                  Established and tested supply chains that ensure reliability
                  and consistency in international trade.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default CrossBorderExpertiseSection;
