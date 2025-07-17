import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Check, X } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Card, CardContent } from './ui/card';

const PricingTableSection = () => {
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
        <motion.div
          ref={ref}
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="text-center mb-12"
        >
          <motion.h2
            variants={itemVariants}
            className="text-4xl font-bold mb-6 text-white"
          >
            Low cost, no hidden fees
          </motion.h2>
          <motion.p
            variants={itemVariants}
            className="text-lg text-gray-300 max-w-3xl mx-auto"
          >
            PayX is available for businesses of all sizes, offering a simple and
            transparent protection tool with no hidden fees or operational costs
            for the service.
          </motion.p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="mb-20"
        >
          <motion.div variants={itemVariants} className="overflow-x-auto">
            <Table className="w-full border-collapse">
              <TableHeader>
                <TableRow className="border-b border-gray-800">
                  <TableHead className="py-6 px-4 text-left text-white font-medium"></TableHead>
                  <TableHead className="py-6 px-4 text-center text-white font-bold border-x border-accent bg-gray-900">
                    PayX
                  </TableHead>
                  <TableHead className="py-6 px-4 text-center text-white font-medium">
                    Online escrow
                  </TableHead>
                  <TableHead className="py-6 px-4 text-center text-white font-medium">
                    Letter of credit
                  </TableHead>
                  <TableHead className="py-6 px-4 text-center text-white font-medium">
                    Wire transfer
                    <div className="text-sm font-normal">
                      (Cash Against Document)
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="border-b border-gray-800">
                  <TableCell className="py-4 px-4 text-white">
                    Protection against fraud
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center border-x border-accent bg-gray-900">
                    <Check className="mx-auto text-accent h-6 w-6" />
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center">
                    <Check className="mx-auto text-accent h-6 w-6" />
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center">
                    <Check className="mx-auto text-accent h-6 w-6" />
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center">
                    <X className="mx-auto text-red-500 h-6 w-6" />
                  </TableCell>
                </TableRow>
                <TableRow className="border-b border-gray-800">
                  <TableCell className="py-4 px-4 text-white">
                    Protection against delayed/canceled shipment
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center border-x border-accent bg-gray-900">
                    <Check className="mx-auto text-accent h-6 w-6" />
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center">
                    <X className="mx-auto text-red-500 h-6 w-6" />
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center">
                    <Check className="mx-auto text-accent h-6 w-6" />
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center">
                    <X className="mx-auto text-red-500 h-6 w-6" />
                  </TableCell>
                </TableRow>
                <TableRow className="border-b border-gray-800">
                  <TableCell className="py-4 px-4 text-white">
                    Affordable for B2B
                    <div className="text-sm text-gray-400">
                      (Base fee as of the total transaction amount, adjusted
                      upon client credit rating)
                    </div>
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center border-x border-accent bg-gray-900 font-bold text-white">
                    0.7%
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center text-white">
                    2~3%
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center text-white">
                    1%
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center text-white">
                    Fixed transfer fee
                  </TableCell>
                </TableRow>
                <TableRow className="border-b border-gray-800">
                  <TableCell className="py-4 px-4 text-white">
                    No cumbersome paperwork
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center border-x border-accent bg-gray-900">
                    <Check className="mx-auto text-accent h-6 w-6" />
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center">
                    <X className="mx-auto text-red-500 h-6 w-6" />
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center">
                    <X className="mx-auto text-red-500 h-6 w-6" />
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center">
                    <Check className="mx-auto text-accent h-6 w-6" />
                  </TableCell>
                </TableRow>
                <TableRow className="border-b border-gray-800">
                  <TableCell className="py-4 px-4 text-white">
                    Low cost and no hidden fees
                    <div className="text-sm text-gray-400">
                      (Bank transfer charges are separate)
                    </div>
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center border-x border-accent bg-gray-900">
                    <Check className="mx-auto text-accent h-6 w-6" />
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center">
                    <X className="mx-auto text-red-500 h-6 w-6" />
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center">
                    <X className="mx-auto text-red-500 h-6 w-6" />
                  </TableCell>
                  <TableCell className="py-4 px-4 text-center">
                    <Check className="mx-auto text-accent h-6 w-6" />
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </motion.div>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          <motion.div variants={itemVariants}>
            <Card className="bg-gray-800 border-gray-700 text-white h-full">
              <CardContent className="p-6">
                <h3 className="text-2xl font-bold mb-4 text-white">
                  Tailored Solutions for Import Export Transactions
                </h3>
                <p className="text-gray-300 mb-4">
                  PayX offers customized payment solutions specifically designed
                  for international trade. Our platform adapts to the unique
                  requirements of cross-border transactions, providing flexible
                  payment terms and conditions that meet the specific needs of
                  importers and exporters.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-start">
                    <Check className="text-accent mr-2 h-5 w-5 mt-0.5" />
                    <span>Multi-currency support for global transactions</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="text-accent mr-2 h-5 w-5 mt-0.5" />
                    <span>
                      Customizable payment release triggers based on shipping
                      milestones
                    </span>
                  </li>
                  <li className="flex items-start">
                    <Check className="text-accent mr-2 h-5 w-5 mt-0.5" />
                    <span>
                      Specialized solutions for commodity trading and
                      large-scale exports
                    </span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="bg-gray-800 border-gray-700 text-white h-full">
              <CardContent className="p-6">
                <h3 className="text-2xl font-bold mb-4 text-white">
                  Robust Escrow Security Measures
                </h3>
                <p className="text-gray-300 mb-4">
                  Our escrow service provides bank-level security for all
                  transactions, holding funds securely until all agreed-upon
                  conditions are met. This creates a safe environment for both
                  buyers and sellers to conduct business with confidence.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-start">
                    <Check className="text-accent mr-2 h-5 w-5 mt-0.5" />
                    <span>
                      Military-grade encryption for all financial data
                    </span>
                  </li>
                  <li className="flex items-start">
                    <Check className="text-accent mr-2 h-5 w-5 mt-0.5" />
                    <span>Independent verification of shipping documents</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="text-accent mr-2 h-5 w-5 mt-0.5" />
                    <span>
                      Dispute resolution protocol with neutral third-party
                      mediation
                    </span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default PricingTableSection;
