import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Card, CardContent } from './ui/card';
import { LEVERAGING } from 'apps/buyer/assets';

const DataIntelligenceSection = () => {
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
    <section className="py-20 bg-black text-white">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center order-1">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            className="space-y-6 order-2"
          >
            <motion.h2
              variants={itemVariants}
              className="text-3xl md:text-4xl font-bold mb-6 text-white"
            >
              Leveraging cutting-edge data intelligence
            </motion.h2>

            <motion.p variants={itemVariants} className="text-lg text-gray-300">
              With access to over 5 billion real-time transaction and price data
              points, our advanced data solution delivers precise KYB
              assessments and robust transaction monitoring, ensuring
              unparalleled compliance and reliability.
            </motion.p>

            <motion.div variants={itemVariants} className="space-y-6 pt-4">
              <Card className="bg-gray-800 border-gray-700 text-white">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold mb-3 text-white">
                    Transaction Explorer
                  </h3>
                  <p className="text-gray-300">
                    Our powerful transaction explorer enables businesses to
                    track, analyze, and optimize their trade operations with
                    comprehensive data analytics and reporting.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-gray-800 border-gray-700 text-white">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold mb-3 text-white">
                    Intelligent Risk Management
                  </h3>
                  <p className="text-gray-300">
                    AI-powered monitoring automatically flags suspicious
                    activities and ensures all transactions meet compliance
                    standards across different jurisdictions.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>

          <motion.div
            ref={ref}
            variants={containerVariants}
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
            className="relative overflow-hidden rounded-xl shadow-2xl order-2"
          >
            <motion.img
              variants={itemVariants}
              src={LEVERAGING.src}
              alt="Transaction Explorer interface showing product data"
              className="w-full h-auto"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default DataIntelligenceSection;
