'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Wallet, ExternalLink, CheckCircle } from 'lucide-react';
import { useStacks } from '../providers/StacksProvider';

interface WalletConnectProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'outline' | 'ghost';
}

export function WalletConnect({ 
  className = '', 
  size = 'md', 
  variant = 'primary' 
}: WalletConnectProps) {
  const { connect, disconnect, isSignedIn, userData } = useStacks();
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      await connect();
    } catch (error) {
      console.error('Wallet connection failed:', error);
    } finally {
      setIsConnecting(false);
    }
  };

  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  };

  const variantClasses = {
    primary: 'btn-primary',
    outline: 'btn-outline',
    ghost: 'btn-ghost'
  };

  if (isSignedIn && userData) {
    return (
      <div className={`flex items-center space-x-3 ${className}`}>
        <div className="flex items-center space-x-2 px-3 py-2 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <span className="text-sm text-green-700 dark:text-green-300">
            {userData.profile?.stxAddress?.testnet?.slice(0, 8)}...
          </span>
        </div>
        <button
          onClick={disconnect}
          className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <motion.button
      onClick={handleConnect}
      disabled={isConnecting}
      className={`
        ${variantClasses[variant]} 
        ${sizeClasses[size]} 
        ${className}
        inline-flex items-center space-x-2 
        disabled:opacity-50 disabled:cursor-not-allowed
        group
      `}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {isConnecting ? (
        <>
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent" />
          <span>Connecting...</span>
        </>
      ) : (
        <>
          <Wallet className="h-4 w-4 group-hover:scale-110 transition-transform" />
          <span>Connect Wallet</span>
        </>
      )}
    </motion.button>
  );
}

// Wallet selection modal component
export function WalletModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { connect } = useStacks();

  if (!isOpen) return null;

  const wallets = [
    {
      name: 'Hiro Wallet',
      description: 'The official Stacks wallet',
      icon: Shield,
      url: 'https://wallet.hiro.so/',
      available: true
    },
    {
      name: 'Leather Wallet',
      description: 'Advanced Stacks wallet with Bitcoin support',
      icon: Wallet,
      url: 'https://leather.io/',
      available: true
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative bg-white dark:bg-dark-800 rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl"
      >
        <div className="text-center mb-6">
          <Shield className="h-12 w-12 text-primary-600 mx-auto mb-3" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Connect Your Wallet
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Choose a wallet to connect to VerifyChain
          </p>
        </div>

        <div className="space-y-3">
          {wallets.map((wallet) => (
            <button
              key={wallet.name}
              onClick={() => {
                connect();
                onClose();
              }}
              className="w-full p-4 border border-gray-200 dark:border-dark-600 rounded-lg hover:border-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors text-left group"
            >
              <div className="flex items-center space-x-3">
                <wallet.icon className="h-8 w-8 text-gray-600 dark:text-gray-300 group-hover:text-primary-600" />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {wallet.name}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {wallet.description}
                  </p>
                </div>
                <ExternalLink className="h-4 w-4 text-gray-400 group-hover:text-primary-600" />
              </div>
            </button>
          ))}
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Don't have a wallet?{' '}
            <a
              href="https://wallet.hiro.so/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-600 hover:text-primary-700"
            >
              Get Hiro Wallet
            </a>
          </p>
        </div>

        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        >
          ✕
        </button>
      </motion.div>
    </div>
  );
}