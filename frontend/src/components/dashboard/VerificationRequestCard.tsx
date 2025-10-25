'use client';

import { motion } from 'framer-motion';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  ExternalLink,
  Shield,
  Eye,
  User
} from 'lucide-react';
import { useState } from 'react';

interface VerificationRequest {
  id: string;
  requester: string;
  requesterName: string;
  requestedCredentials: string[];
  purpose: string;
  status: 'pending' | 'approved' | 'denied' | 'expired';
  createdAt: string;
  expiresAt: string;
  onChain: boolean;
  transactionId?: string;
}

interface VerificationRequestCardProps {
  request: VerificationRequest;
  onApprove?: (request: VerificationRequest) => void;
  onDeny?: (request: VerificationRequest) => void;
  onView?: (request: VerificationRequest) => void;
}

export function VerificationRequestCard({ 
  request, 
  onApprove, 
  onDeny, 
  onView 
}: VerificationRequestCardProps) {
  const [processing, setProcessing] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20';
      case 'approved': return 'text-green-600 bg-green-100 dark:bg-green-900/20';
      case 'denied': return 'text-red-600 bg-red-100 dark:bg-red-900/20';
      case 'expired': return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'approved': return <CheckCircle className="h-4 w-4" />;
      case 'denied': return <XCircle className="h-4 w-4" />;
      case 'expired': return <AlertTriangle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getCredentialIcon = (type: string) => {
    switch (type) {
      case 'identity': return '🆔';
      case 'age': return '📅';
      case 'education': return '🎓';
      case 'employment': return '💼';
      case 'address': return '🏠';
      case 'income': return '💰';
      case 'kyc': return '✅';
      default: return '📄';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTimeRemaining = (expiryDate: string) => {
    const now = new Date();
    const expiry = new Date(expiryDate);
    const diff = expiry.getTime() - now.getTime();
    
    if (diff <= 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`;
    } else {
      return `${minutes}m remaining`;
    }
  };

  const handleApprove = async () => {
    setProcessing(true);
    try {
      await onApprove?.(request);
    } finally {
      setProcessing(false);
    }
  };

  const handleDeny = async () => {
    setProcessing(true);
    try {
      await onDeny?.(request);
    } finally {
      setProcessing(false);
    }
  };

  const isPending = request.status === 'pending';
  const isExpired = new Date(request.expiresAt) < new Date();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-dark-700 p-6 shadow-sm hover:shadow-lg transition-all duration-200"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-primary-100 dark:bg-primary-900/20 rounded-lg">
            <User className="h-5 w-5 text-primary-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">
              {request.requesterName}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 font-mono">
              {request.requester.slice(0, 8)}...{request.requester.slice(-4)}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(request.status)}`}>
            {getStatusIcon(request.status)}
            <span className="capitalize">{request.status}</span>
          </div>
          
          {request.onChain && (
            <div className="flex items-center space-x-1 text-xs text-green-600 dark:text-green-400">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>On-Chain</span>
            </div>
          )}
        </div>
      </div>

      {/* Purpose */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Purpose:</h4>
        <p className="text-gray-900 dark:text-white bg-gray-50 dark:bg-dark-700 p-3 rounded-lg">
          {request.purpose}
        </p>
      </div>

      {/* Requested Credentials */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Requested Credentials:
        </h4>
        <div className="flex flex-wrap gap-2">
          {request.requestedCredentials.map((credential, index) => (
            <div
              key={index}
              className="flex items-center space-x-2 px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-full text-sm"
            >
              <span>{getCredentialIcon(credential)}</span>
              <span className="capitalize">{credential}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Timing */}
      <div className="mb-4 space-y-2 text-sm text-gray-600 dark:text-gray-300">
        <div className="flex justify-between">
          <span>Requested:</span>
          <span>{formatDate(request.createdAt)}</span>
        </div>
        <div className="flex justify-between">
          <span>Expires:</span>
          <span className={isExpired ? 'text-red-600 dark:text-red-400' : ''}>
            {formatDate(request.expiresAt)}
          </span>
        </div>
        {isPending && !isExpired && (
          <div className="flex justify-between">
            <span>Time Remaining:</span>
            <span className="text-yellow-600 dark:text-yellow-400 font-medium">
              {getTimeRemaining(request.expiresAt)}
            </span>
          </div>
        )}
      </div>

      {/* Blockchain Info */}
      {request.onChain && request.transactionId && (
        <div className="mb-4 pt-4 border-t border-gray-200 dark:border-dark-700">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>Transaction ID:</span>
            <button
              onClick={() => window.open(`https://explorer.stacks.co/txid/${request.transactionId}?chain=testnet`, '_blank')}
              className="flex items-center space-x-1 hover:text-primary-600 transition-colors"
            >
              <span className="font-mono">{request.transactionId?.slice(0, 8)}...{request.transactionId?.slice(-4)}</span>
              <ExternalLink className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex space-x-3">
        {isPending && !isExpired ? (
          <>
            <button
              onClick={handleDeny}
              disabled={processing}
              className="flex-1 btn-outline text-red-600 border-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50"
            >
              {processing ? 'Processing...' : 'Deny'}
            </button>
            <button
              onClick={handleApprove}
              disabled={processing}
              className="flex-1 btn-primary disabled:opacity-50"
            >
              {processing ? 'Processing...' : 'Approve'}
            </button>
          </>
        ) : (
          <button
            onClick={() => onView?.(request)}
            className="flex-1 btn-outline"
          >
            <Eye className="h-4 w-4 mr-2" />
            View Details
          </button>
        )}
      </div>
    </motion.div>
  );
}