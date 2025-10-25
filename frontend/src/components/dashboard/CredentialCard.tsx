'use client';

import { motion } from 'framer-motion';
import { 
  Shield, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  ExternalLink,
  Eye,
  Share2,
  MoreVertical
} from 'lucide-react';
import { useState } from 'react';

interface Credential {
  id: string;
  type: string;
  issuer: string;
  issuerName: string;
  status: 'active' | 'pending' | 'expired' | 'revoked';
  issuedAt: string;
  expiresAt?: string;
  verificationLevel: 'basic' | 'verified' | 'premium';
  onChain: boolean;
  transactionId?: string;
}

interface CredentialCardProps {
  credential: Credential;
  onView?: (credential: Credential) => void;
  onShare?: (credential: Credential) => void;
}

export function CredentialCard({ credential, onView, onShare }: CredentialCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100 dark:bg-green-900/20';
      case 'pending': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20';
      case 'expired': return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20';
      case 'revoked': return 'text-red-600 bg-red-100 dark:bg-red-900/20';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4" />;
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'expired': return <AlertTriangle className="h-4 w-4" />;
      case 'revoked': return <AlertTriangle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'identity': return '🆔';
      case 'education': return '🎓';
      case 'employment': return '💼';
      case 'address': return '🏠';
      case 'income': return '💰';
      case 'kyc': return '✅';
      default: return '📄';
    }
  };

  const getVerificationBadge = (level: string) => {
    switch (level) {
      case 'premium':
        return (
          <div className="flex items-center space-x-1 px-2 py-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full text-xs font-medium">
            <Shield className="h-3 w-3" />
            <span>Premium</span>
          </div>
        );
      case 'verified':
        return (
          <div className="flex items-center space-x-1 px-2 py-1 bg-blue-500 text-white rounded-full text-xs font-medium">
            <CheckCircle className="h-3 w-3" />
            <span>Verified</span>
          </div>
        );
      case 'basic':
        return (
          <div className="flex items-center space-x-1 px-2 py-1 bg-gray-500 text-white rounded-full text-xs font-medium">
            <span>Basic</span>
          </div>
        );
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="relative bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-dark-700 p-6 shadow-sm hover:shadow-lg transition-all duration-200 group"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="text-2xl">{getTypeIcon(credential.type)}</div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white capitalize">
              {credential.type} Credential
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {credential.issuerName}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {getVerificationBadge(credential.verificationLevel)}
          
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            
            {showMenu && (
              <div className="absolute right-0 top-8 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-lg shadow-lg py-2 z-10 min-w-[120px]">
                <button
                  onClick={() => {
                    onView?.(credential);
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700 flex items-center space-x-2"
                >
                  <Eye className="h-4 w-4" />
                  <span>View Details</span>
                </button>
                <button
                  onClick={() => {
                    onShare?.(credential);
                    setShowMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700 flex items-center space-x-2"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Share</span>
                </button>
                {credential.transactionId && (
                  <button
                    onClick={() => {
                      window.open(`https://explorer.stacks.co/txid/${credential.transactionId}?chain=testnet`, '_blank');
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700 flex items-center space-x-2"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>View on Chain</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="flex items-center justify-between mb-4">
        <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(credential.status)}`}>
          {getStatusIcon(credential.status)}
          <span className="capitalize">{credential.status}</span>
        </div>
        
        {credential.onChain && (
          <div className="flex items-center space-x-1 text-xs text-green-600 dark:text-green-400">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>On-Chain</span>
          </div>
        )}
      </div>

      {/* Dates */}
      <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
        <div className="flex justify-between">
          <span>Issued:</span>
          <span>{formatDate(credential.issuedAt)}</span>
        </div>
        {credential.expiresAt && (
          <div className="flex justify-between">
            <span>Expires:</span>
            <span>{formatDate(credential.expiresAt)}</span>
          </div>
        )}
      </div>

      {/* Blockchain Info */}
      {credential.onChain && credential.transactionId && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-dark-700">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>Transaction ID:</span>
            <button
              onClick={() => window.open(`https://explorer.stacks.co/txid/${credential.transactionId}?chain=testnet`, '_blank')}
              className="flex items-center space-x-1 hover:text-primary-600 transition-colors"
            >
              <span className="font-mono">{credential.transactionId?.slice(0, 8)}...{credential.transactionId?.slice(-4)}</span>
              <ExternalLink className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}

      {/* Hover Actions */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-white dark:from-dark-800 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <div className="flex space-x-2">
          <button
            onClick={() => onView?.(credential)}
            className="flex-1 btn-outline btn-sm"
          >
            View Details
          </button>
          <button
            onClick={() => onShare?.(credential)}
            className="flex-1 btn-primary btn-sm"
          >
            Share
          </button>
        </div>
      </div>
    </motion.div>
  );
}