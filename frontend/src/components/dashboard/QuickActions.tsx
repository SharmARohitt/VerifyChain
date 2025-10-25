'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Plus, Eye, Upload, CheckCircle, AlertCircle } from 'lucide-react';
import { useStacks } from '../../providers/StacksProvider';
import { useAuth } from '../../providers/AuthProvider';
import { useVerifyChainStore } from '../../store/useVerifyChainStore';
import { openContractCall } from '@stacks/connect';
import { BlockchainService } from '../../services/blockchain';
import toast from 'react-hot-toast';

interface QuickActionsProps {
  onActionComplete?: (action: string) => void;
}

export function QuickActions({ onActionComplete }: QuickActionsProps) {
  const { isSignedIn, userData } = useStacks();
  const { user } = useAuth();
  const { createIdentityOnChain, addCredential, addVerificationRequest } = useVerifyChainStore();
  const [loading, setLoading] = useState<string | null>(null);

  const handleCreateIdentity = async () => {
    if (!isSignedIn || !userData) {
      toast.error('Please connect your wallet first');
      return;
    }

    setLoading('create-identity');
    try {
      // Generate identity hash
      const identityHash = Array.from({ length: 32 }, () => 
        Math.floor(Math.random() * 256).toString(16).padStart(2, '0')
      ).join('');

      const metadataUri = `ipfs://identity-${Date.now()}`;

      // Get transaction options from blockchain service
      const txOptions = await BlockchainService.createIdentity(identityHash, metadataUri);

      // Open Stacks Connect for user to sign transaction
      await openContractCall({
        ...txOptions,
        onFinish: (data) => {
          console.log('Transaction submitted:', data.txId);
          toast.success('Identity creation transaction submitted!');
          
          // Update local store
          createIdentityOnChain(identityHash, metadataUri);
          onActionComplete?.('create-identity');
        },
        onCancel: () => {
          toast.error('Transaction cancelled');
        }
      });

    } catch (error) {
      console.error('Create identity error:', error);
      toast.error('Failed to create identity. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  const handleRequestCredential = async () => {
    if (!isSignedIn) {
      toast.error('Please connect your wallet first');
      return;
    }

    setLoading('request-credential');
    try {
      // Simulate credential request process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Add a new pending credential
      const newCredential = {
        id: `cred-${Date.now()}`,
        type: 'kyc',
        issuer: 'did:stacks:kyc-provider',
        issuerName: 'KYC Verification Service',
        status: 'pending' as const,
        issuedAt: new Date().toISOString(),
        verificationLevel: 'verified' as const,
        onChain: false
      };
      
      addCredential(newCredential);
      toast.success('Credential request sent to issuer!');
      onActionComplete?.('request-credential');
    } catch (error) {
      console.error('Request credential error:', error);
      toast.error('Failed to request credential. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  const handleShareCredentials = async () => {
    if (!isSignedIn) {
      toast.error('Please connect your wallet first');
      return;
    }

    setLoading('share-credentials');
    try {
      // Simulate credential sharing process
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Add a new verification request
      const newRequest = {
        id: `req-${Date.now()}`,
        requester: 'ST1PQHQKV0RJXZFY1DGX8MNSNYVE3VGZJSRTPGZGM',
        requesterName: 'New dApp Service',
        requestedCredentials: ['identity', 'kyc'],
        purpose: 'Account verification for premium features',
        status: 'pending' as const,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        onChain: true,
        transactionId: `0x${Math.random().toString(16).substring(2, 18)}`
      };
      
      addVerificationRequest(newRequest);
      toast.success('New verification request received!');
      onActionComplete?.('share-credentials');
    } catch (error) {
      console.error('Share credentials error:', error);
      toast.error('Failed to share credentials. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  const actions = [
    {
      id: 'create-identity',
      title: 'Create Identity',
      description: 'Set up your decentralized identity',
      icon: Shield,
      color: 'blue',
      action: handleCreateIdentity,
      enabled: isSignedIn
    },
    {
      id: 'request-credential',
      title: 'Request Credential',
      description: 'Get verified by trusted issuers',
      icon: Plus,
      color: 'green',
      action: handleRequestCredential,
      enabled: isSignedIn
    },
    {
      id: 'share-credentials',
      title: 'Share Credentials',
      description: 'Selectively share with dApps',
      icon: Eye,
      color: 'purple',
      action: handleShareCredentials,
      enabled: isSignedIn
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'text-blue-600 bg-blue-100 dark:bg-blue-900/20',
      green: 'text-green-600 bg-green-100 dark:bg-green-900/20',
      purple: 'text-purple-600 bg-purple-100 dark:bg-purple-900/20'
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Quick Actions
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {actions.map((action, index) => (
          <motion.button
            key={action.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={action.action}
            disabled={!action.enabled || loading === action.id}
            className={`
              card-hover text-left p-6 relative overflow-hidden
              ${!action.enabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              ${loading === action.id ? 'pointer-events-none' : ''}
            `}
          >
            {/* Loading overlay */}
            {loading === action.id && (
              <div className="absolute inset-0 bg-white/80 dark:bg-dark-800/80 flex items-center justify-center z-10">
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-primary-600 border-t-transparent" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">Processing...</span>
                </div>
              </div>
            )}

            <div className={`p-3 rounded-xl ${getColorClasses(action.color)} mb-4 w-fit`}>
              <action.icon className="h-6 w-6" />
            </div>
            
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
              {action.title}
            </h4>
            
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
              {action.description}
            </p>

            {!action.enabled && (
              <div className="flex items-center space-x-2 text-xs text-amber-600 dark:text-amber-400">
                <AlertCircle className="h-3 w-3" />
                <span>Connect wallet to use</span>
              </div>
            )}

            {action.enabled && (
              <div className="flex items-center space-x-2 text-xs text-green-600 dark:text-green-400">
                <CheckCircle className="h-3 w-3" />
                <span>Ready to use</span>
              </div>
            )}
          </motion.button>
        ))}
      </div>

      {!isSignedIn && (
        <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-amber-600" />
            <p className="text-sm text-amber-700 dark:text-amber-300">
              Connect your Stacks wallet to start using VerifyChain features
            </p>
          </div>
        </div>
      )}
    </div>
  );
}