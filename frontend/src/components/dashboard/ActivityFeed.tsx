'use client';

import { motion } from 'framer-motion';
import { 
  Shield, 
  Plus, 
  CheckCircle, 
  XCircle, 
  Eye, 
  ExternalLink,
  Clock
} from 'lucide-react';

interface Activity {
  id: string;
  type: 'identity_created' | 'credential_issued' | 'verification_approved' | 'verification_denied' | 'credential_shared';
  title: string;
  description: string;
  timestamp: string;
  transactionId?: string;
  status: 'completed' | 'pending' | 'failed';
}

const mockActivities: Activity[] = [
  {
    id: '1',
    type: 'identity_created',
    title: 'Identity Created',
    description: 'Your decentralized identity was successfully created on-chain',
    timestamp: '2024-03-15T10:30:00Z',
    transactionId: '0x1234567890abcdef',
    status: 'completed'
  },
  {
    id: '2',
    type: 'credential_issued',
    title: 'KYC Credential Issued',
    description: 'Government ID Authority issued your KYC credential',
    timestamp: '2024-03-15T09:15:00Z',
    transactionId: '0xabcdef1234567890',
    status: 'completed'
  },
  {
    id: '3',
    type: 'verification_approved',
    title: 'Verification Approved',
    description: 'You approved a verification request from DeFi Protocol',
    timestamp: '2024-03-15T08:45:00Z',
    transactionId: '0xdef1234567890abc',
    status: 'completed'
  },
  {
    id: '4',
    type: 'credential_shared',
    title: 'Credential Shared',
    description: 'Shared identity credential with NFT Marketplace',
    timestamp: '2024-03-14T16:20:00Z',
    status: 'completed'
  },
  {
    id: '5',
    type: 'verification_denied',
    title: 'Verification Denied',
    description: 'You denied a verification request from Unknown Service',
    timestamp: '2024-03-14T14:10:00Z',
    status: 'completed'
  }
];

export function ActivityFeed() {
  const getActivityIcon = (type: string, status: string) => {
    if (status === 'pending') return <Clock className="h-4 w-4 text-yellow-600" />;
    if (status === 'failed') return <XCircle className="h-4 w-4 text-red-600" />;

    switch (type) {
      case 'identity_created': return <Shield className="h-4 w-4 text-blue-600" />;
      case 'credential_issued': return <Plus className="h-4 w-4 text-green-600" />;
      case 'verification_approved': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'verification_denied': return <XCircle className="h-4 w-4 text-red-600" />;
      case 'credential_shared': return <Eye className="h-4 w-4 text-purple-600" />;
      default: return <Shield className="h-4 w-4 text-gray-600" />;
    }
  };

  const getActivityColor = (type: string, status: string) => {
    if (status === 'pending') return 'border-yellow-200 bg-yellow-50 dark:bg-yellow-900/10';
    if (status === 'failed') return 'border-red-200 bg-red-50 dark:bg-red-900/10';

    switch (type) {
      case 'identity_created': return 'border-blue-200 bg-blue-50 dark:bg-blue-900/10';
      case 'credential_issued': return 'border-green-200 bg-green-50 dark:bg-green-900/10';
      case 'verification_approved': return 'border-green-200 bg-green-50 dark:bg-green-900/10';
      case 'verification_denied': return 'border-red-200 bg-red-50 dark:bg-red-900/10';
      case 'credential_shared': return 'border-purple-200 bg-purple-50 dark:bg-purple-900/10';
      default: return 'border-gray-200 bg-gray-50 dark:bg-gray-900/10';
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now.getTime() - time.getTime();
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  return (
    <div className="bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-dark-700 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Recent Activity
        </h3>
        <button className="text-sm text-primary-600 hover:text-primary-700 transition-colors">
          View All
        </button>
      </div>

      <div className="space-y-4">
        {mockActivities.map((activity, index) => (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`flex items-start space-x-4 p-4 rounded-lg border ${getActivityColor(activity.type, activity.status)}`}
          >
            <div className="flex-shrink-0 mt-1">
              {getActivityIcon(activity.type, activity.status)}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                  {activity.title}
                </h4>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {formatTimeAgo(activity.timestamp)}
                </span>
              </div>
              
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                {activity.description}
              </p>
              
              {activity.transactionId && (
                <button
                  onClick={() => window.open(`https://explorer.stacks.co/txid/${activity.transactionId}?chain=testnet`, '_blank')}
                  className="flex items-center space-x-1 text-xs text-primary-600 hover:text-primary-700 transition-colors mt-2"
                >
                  <span className="font-mono">{activity.transactionId.slice(0, 8)}...{activity.transactionId.slice(-4)}</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-dark-700">
        <div className="flex items-center justify-center space-x-2 text-sm text-gray-600 dark:text-gray-300">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span>Connected to Stacks Testnet4</span>
        </div>
      </div>
    </div>
  );
}