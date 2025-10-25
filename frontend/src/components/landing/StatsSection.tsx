'use client';

import { motion } from 'framer-motion';
import { TrendingUp, Users, Shield, Zap } from 'lucide-react';

const stats = [
  {
    icon: Users,
    value: '10,000+',
    label: 'Verified Users',
    description: 'Growing community of identity-conscious users',
    color: 'text-blue-600'
  },
  {
    icon: Shield,
    value: '50,000+',
    label: 'Credentials Issued',
    description: 'Verifiable credentials from trusted issuers',
    color: 'text-green-600'
  },
  {
    icon: Zap,
    value: '99.9%',
    label: 'Uptime',
    description: 'Reliable service powered by blockchain',
    color: 'text-yellow-600'
  },
  {
    icon: TrendingUp,
    value: '500+',
    label: 'dApp Integrations',
    description: 'Growing ecosystem of integrated applications',
    color: 'text-purple-600'
  }
];

export function StatsSection() {
  return (
    <section className="py-20 bg-white dark:bg-dark-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Trusted by Thousands
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Join the growing community of users who have taken control of their digital identity with VerifyChain.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="text-center group"
            >
              <div className="relative">
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-white to-gray-50 dark:from-dark-700 dark:to-dark-600 rounded-2xl shadow-lg mb-4 group-hover:shadow-xl transition-shadow"
                >
                  <stat.icon className={`h-8 w-8 ${stat.color}`} />
                </motion.div>
                
                {/* Glow effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary-400/20 to-secondary-400/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity -z-10" />
              </div>
              
              <motion.div
                initial={{ scale: 0.8 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 + 0.2 }}
                className="text-4xl font-bold text-gray-900 dark:text-white mb-2"
              >
                {stat.value}
              </motion.div>
              
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {stat.label}
              </h3>
              
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {stat.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Additional metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl">
            <div className="text-2xl font-bold text-blue-600 mb-2">$0</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">
              Cost to create your identity
            </div>
          </div>
          
          <div className="text-center p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl">
            <div className="text-2xl font-bold text-green-600 mb-2">&lt;5s</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">
              Average verification time
            </div>
          </div>
          
          <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl">
            <div className="text-2xl font-bold text-purple-600 mb-2">24/7</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">
              Always available service
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}