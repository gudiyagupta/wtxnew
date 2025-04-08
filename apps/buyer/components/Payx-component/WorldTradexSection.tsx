import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { ArrowRight } from 'lucide-react';

const WorldTradeXSection = () => {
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
    <section className="py-20 bg-gradient-to-b from-gray-900 to-black text-white">
      <div className="container px-4 mx-auto">
        <motion.div
          ref={ref}
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="text-center mb-12"
        >
          <motion.h2
            variants={itemVariants}
            className="text-3xl md:text-4xl font-bold mb-6 text-white"
          >
            Powering Farmers, Manufacturers & Suppliers with PayX & WorldTradeX
          </motion.h2>
          <motion.p
            variants={itemVariants}
            className="text-gray-300 max-w-3xl mx-auto text-white"
          >
            At PayX, we are transforming payment processing for farmers,
            manufacturers, and suppliers within the WorldTradeX ecosystem,
            ensuring seamless transactions that drive efficiency and growth. By
            integrating with WorldTradeX, we enable a smooth, secure, and
            automated financial flow across the entire supply chain.
          </motion.p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12"
        >
          <motion.div variants={itemVariants} className="flex flex-col">
            <img
              src="/data/payx/farmer.png"
              alt="PayX and WorldTradeX ecosystem"
              className="rounded-lg shadow-xl w-full mb-8"
            />

            <Card className="bg-gray-800 border-gray-700 text-white">
              <CardContent className="p-6 space-y-5">
                <div className="space-y-5">
                  <div className="flex items-start">
                    <span className="text-accent mr-3 text-xl">🔹</span>
                    <p>
                      <span className="font-semibold text-xl">
                        Instant Payments for Farmers:
                      </span>{' '}
                      Farmers selling raw materials on WorldTradeX receive
                      payments directly, reducing waiting times and improving
                      cash flow.
                    </p>
                  </div>

                  <div className="flex items-start">
                    <span className="text-accent mr-3 text-xl">🔹</span>
                    <p>
                      <span className="font-semibold text-xl">
                        Effortless Transactions for Manufacturers:
                      </span>{' '}
                      Manufacturers can pay suppliers instantly and securely for
                      raw materials, ensuring uninterrupted production cycles.
                    </p>
                  </div>

                  <div className="flex items-start">
                    <span className="text-accent mr-3 text-xl">🔹</span>
                    <p>
                      <span className="font-semibold text-xl">
                        Seamless Supplier Payments:
                      </span>{' '}
                      Suppliers connected to WorldTradeX can process large
                      transactions effortlessly, with transparent tracking and
                      multi-currency support.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants} className="flex flex-col">
            <Card className="bg-gray-800 border-gray-700 text-white mb-8 h-fit">
              <CardContent className="p-6 space-y-5">
                <div className="space-y-5">
                  <div className="flex items-start">
                    <span className="text-accent mr-3 text-xl">🔹</span>
                    <p>
                      <span className="font-semibold text-xl">
                        Automated & Secure Payment Processing:
                      </span>{' '}
                      PayX ensures fast, fraud-free, and reliable fund
                      transfers, reducing operational delays.
                    </p>
                  </div>

                  <div className="flex items-start">
                    <span className="text-accent mr-3 text-xl">🔹</span>
                    <p>
                      <span className="font-semibold text-xl">
                        Real-Time Tracking & Reconciliation:
                      </span>{' '}
                      Every transaction is logged and tracked within
                      WorldTradeX, giving users complete financial transparency.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="bg-gray-800 rounded-lg p-8 text-center flex-1 flex flex-col justify-center items-center">
              <h3 className="text-2xl font-bold mb-4 text-white">
                By combining the power of WorldTradeX and PayX
              </h3>
              <p className="text-gray-300 mb-6">
                We are eliminating financial bottlenecks and boosting global
                trade efficiency—so farmers, manufacturers, and suppliers can
                focus on growth, not payments! 🚀
              </p>
              <Button className="bg-accent hover:bg-accent-600 text-white">
                Learn More <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default WorldTradeXSection;
