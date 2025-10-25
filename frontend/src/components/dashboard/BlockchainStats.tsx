'use client';

import { motion } from 'framer-motion';
import { TrendingUp, Users, Shield, Activity, ExternalLink } from 'lucide-react';
import { useVerifyChainStore } from '../../store/useVerifyChainStore';
import { useEffect } from 'react';

export function BlockchainStats() {
  const { totalIdentities, totalCredentials, totalVerifications, refreshBlockchainStats } = useVerifyChainStore();

  useEffect(() => {
    // Refresh stats every 30 seconds
    const interval = setInterval(refreshBlockchainStats, 30000);
    return () => clearInterval(interval);
  }, [refreshBlockchainStats]);

  const stats = [
    {
      label: 'Total Identities',
      value: totalIdentities.toLocaleString(),
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900/20',
      change: '+12%',
      changeColor: 'text-green-600'
    },
    {
      label: 'Credentials Issued',
      value: totalCredentials.toLocaleString(),
      icon: Shield,
      color: 'text-green-600',
      bgColor: 'bg-green-100 dark:bg-green-900/20',
      change: '+8%',
      changeColor: 'text-green-600'
    },
    {
      label: 'Verifications',
      value: totalVerifications.toLocaleString(),
      icon: Activity,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100 dark:bg-purple-900/20',
      change: '+15%',
      changeColor: 'text-green-600'
    },
    {
      label: 'Network Health',
      value: '99.9%',
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100 dark:bg-orange-900/20',
      change: 'Stable',
      changeColor: 'text-green-600'
    }
  ];

  return (
    <div className="bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-dark-700 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Network Statistics
        </h3>
        <button
          onClick={() => window.open('https://explorer.stacks.co/address/STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72?chain=testnet', '_blank')}
          className="flex items-center space-x-1 text-sm text-primary-600 hover:text-primary-700 transition-colors"
        >
          <span>View on Explorer</span>
          <ExternalLink className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="text-center"
          >
            <div className={`inline-flex items-center justify-center w-12 h-12 ${stat.bgColor} rounded-lg mb-3`}>
              <stat.icon className={`h-6 w-6 ${stat.color}`} />
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {stat.value}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-300 mb-1">
              {stat.label}
            </div>
            <div className={`text-xs font-medium ${stat.changeColor}`}>
              {stat.change}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-gray-200 dark:border-dark-700">
        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
          <span>Contract Address:</span>
          <button
            onClick={() => window.open('https://explorer.stacks.co/address/STS1D1ZNN1D0MKS62RCPMF5Z9RG9BREMC6MZ5R72?chain=testnet', '_blank')}
            className="flex items-center space-x-1 font-mono text-primary-600 hover:text-primary-700 transition-colors"
          >
            <span>STS1D1Z...Z5R72</span>
            <ExternalLink className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}