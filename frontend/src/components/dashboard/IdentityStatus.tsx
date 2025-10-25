'use client';

import { motion } from 'framer-motion';
import { Shield, CheckCircle, Clock, AlertTriangle, ExternalLink, Copy } from 'lucide-react';
import { useVerifyChainStore } from '../../store/useVerifyChainStore';
import toast from 'react-hot-toast';

export function IdentityStatus() {
  const { identity } = useVerifyChainStore();

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'pending': return <Clock className="h-5 w-5 text-yellow-600" />;
      case 'suspended': return <AlertTriangle className="h-5 w-5 text-red-600" />;
      default: return <Shield className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100 dark:bg-green-900/20';
      case 'pending': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20';
      case 'suspended': return 'text-red-600 bg-red-100 dark:bg-red-900/20';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20';
    }
  };

  if (!identity) {
    return (
      <div className="bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-dark-700 p-6 shadow-sm">
        <div className="text-center py-8">
          <Shield className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No Identity Created
          </h3>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Create your decentralized identity to start using VerifyChain
          </p>
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg text-sm">
            <AlertTriangle className="h-4 w-4" />
            <span>Use "Create Identity" in Quick Actions</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-dark-700 p-6 shadow-sm"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Identity Status
        </h3>
        <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(identity.status)}`}>
          {getStatusIcon(identity.status)}
          <span className="capitalize">{identity.status}</span>
        </div>
      </div>

      <div className="space-y-4">
        {/* DID */}
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
            Decentralized Identifier (DID)
          </label>
          <div className="flex items-center space-x-2 p-3 bg-gray-50 dark:bg-dark-700 rounded-lg">
            <span className="font-mono text-sm text-gray-900 dark:text-white flex-1">
              {identity.did}
            </span>
            <button
              onClick={() => copyToClipboard(identity.did)}
              className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Address */}
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
            Wallet Address
          </label>
          <div className="flex items-center space-x-2 p-3 bg-gray-50 dark:bg-dark-700 rounded-lg">
            <span className="font-mono text-sm text-gray-900 dark:text-white flex-1">
              {identity.address}
            </span>
            <button
              onClick={() => copyToClipboard(identity.address)}
              className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Creation Date */}
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
            Created
          </label>
          <div className="p-3 bg-gray-50 dark:bg-dark-700 rounded-lg">
            <span className="text-sm text-gray-900 dark:text-white">
              {new Date(identity.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </span>
          </div>
        </div>

        {/* Blockchain Info */}
        {identity.onChain && (
          <div className="pt-4 border-t border-gray-200 dark:border-dark-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-green-600 dark:text-green-400 font-medium">
                  Verified On-Chain
                </span>
              </div>
              
              {identity.transactionId && (
                <button
                  onClick={() => window.open(`https://explorer.stacks.co/txid/${identity.transactionId}?chain=testnet`, '_blank')}
                  className="flex items-center space-x-1 text-sm text-primary-600 hover:text-primary-700 transition-colors"
                >
                  <span className="font-mono">{identity.transactionId.slice(0, 8)}...{identity.transactionId.slice(-4)}</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}