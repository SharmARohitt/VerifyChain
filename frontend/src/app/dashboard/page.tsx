'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Plus, Eye, Settings, Bell, TrendingUp, Users, Activity } from 'lucide-react';
import { useAuth } from '../../providers/AuthProvider';
import { useStacks } from '../../providers/StacksProvider';
import { useVerifyChainStore } from '../../store/useVerifyChainStore';
import { QuickActions } from '../../components/dashboard/QuickActions';
import { AddCredentialModal } from '../../components/dashboard/AddCredentialModal';
import { CredentialCard } from '../../components/dashboard/CredentialCard';
import { VerificationRequestCard } from '../../components/dashboard/VerificationRequestCard';
import { BlockchainStats } from '../../components/dashboard/BlockchainStats';
import { ActivityFeed } from '../../components/dashboard/ActivityFeed';
import { SettingsPanel } from '../../components/dashboard/SettingsPanel';
import { NotificationCenter } from '../../components/ui/NotificationCenter';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Logo, LogoWithTagline } from '../../components/ui/Logo';

export default function DashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const { connect, isSignedIn, userData } = useStacks();
  const { 
    identity,
    credentials, 
    verificationRequests, 
    loading,
    totalIdentities,
    totalCredentials,
    totalVerifications,
    loadUserData,
    refreshBlockchainStats,
    initializeMockData,
    updateVerificationRequest
  } = useVerifyChainStore();
  const [showAddCredential, setShowAddCredential] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    if (isSignedIn && userData) {
      loadUserData(userData.profile.stxAddress.testnet);
      refreshBlockchainStats();
    } else {
      initializeMockData();
    }
  }, [isSignedIn, userData, loadUserData, refreshBlockchainStats, initializeMockData]);

  const handleApproveRequest = async (request: any) => {
    // Simulate blockchain transaction
    await new Promise(resolve => setTimeout(resolve, 2000));
    updateVerificationRequest(request.id, { status: 'approved' });
  };

  const handleDenyRequest = async (request: any) => {
    // Simulate blockchain transaction
    await new Promise(resolve => setTimeout(resolve, 1000));
    updateVerificationRequest(request.id, { status: 'denied' });
  };

  if (!isSignedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-dark-900 dark:via-dark-800 dark:to-dark-700">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="bg-white dark:bg-dark-800 rounded-2xl p-8 shadow-xl border border-gray-200 dark:border-dark-700">
            <div className="mb-6">
              <LogoWithTagline size="lg" animated={true} />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Welcome to VerifyChain
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mb-8">
              Connect your Stacks wallet to access your decentralized identity dashboard and start managing your credentials.
            </p>
            <button 
              onClick={connect} 
              className="btn-primary w-full text-lg py-3 mb-4"
            >
              Connect Stacks Wallet
            </button>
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
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <LoadingSpinner 
        fullScreen 
        size="lg" 
        text="Loading your decentralized identity dashboard..." 
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      {/* Header */}
      <header className="bg-white dark:bg-dark-800 shadow-sm border-b border-gray-200 dark:border-dark-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Logo size="md" showText={true} showTagline={false} />
            </div>
            
            <div className="flex items-center space-x-4">
              <NotificationCenter />
              <button 
                onClick={() => setShowSettings(true)}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
              >
                <Settings className="h-5 w-5" />
              </button>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                  {userData?.profile?.stxAddress?.testnet?.slice(0, 2).toUpperCase() || user?.address?.slice(0, 2).toUpperCase()}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  {userData?.profile?.stxAddress?.testnet?.slice(0, 8)}...{userData?.profile?.stxAddress?.testnet?.slice(-4) || user?.address?.slice(0, 8)}...{user?.address?.slice(-4)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome to Your Identity Vault
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Manage your decentralized identity, credentials, and verification requests.
          </p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card"
          >
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <Shield className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600 dark:text-gray-300">My Credentials</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {credentials.length}
                </p>
                <p className="text-xs text-green-600 dark:text-green-400">
                  {credentials.filter(c => c.onChain).length} on-chain
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card"
          >
            <div className="flex items-center">
              <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <Eye className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600 dark:text-gray-300">Pending Requests</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {verificationRequests.filter(r => r.status === 'pending').length}
                </p>
                <p className="text-xs text-yellow-600 dark:text-yellow-400">
                  {verificationRequests.filter(r => r.onChain).length} on-chain
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card"
          >
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600 dark:text-gray-300">Network Stats</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {totalIdentities.toLocaleString()}
                </p>
                <p className="text-xs text-purple-600 dark:text-purple-400">
                  Total identities
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card"
          >
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                <Activity className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600 dark:text-gray-300">Identity Status</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {identity ? 'Active' : 'None'}
                </p>
                <p className="text-xs text-orange-600 dark:text-orange-400">
                  {identity?.onChain ? 'On-chain' : 'Create identity'}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Credentials Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="card"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                My Credentials
              </h3>
              <button 
                onClick={() => setShowAddCredential(true)}
                className="btn-primary btn-sm"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Credential
              </button>
            </div>

            {credentials.length === 0 ? (
              <div className="text-center py-8">
                <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  No credentials yet
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Start by creating your identity or requesting credentials from trusted issuers
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {credentials.map((credential) => (
                  <CredentialCard
                    key={credential.id}
                    credential={credential}
                    onView={(cred) => console.log('View credential:', cred)}
                    onShare={(cred) => console.log('Share credential:', cred)}
                  />
                ))}
              </div>
            )}
          </motion.div>

          {/* Verification Requests Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="card"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Verification Requests
              </h3>
              <span className="badge badge-info">
                {verificationRequests.length} pending
              </span>
            </div>

            {verificationRequests.length === 0 ? (
              <div className="text-center py-8">
                <Eye className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  No verification requests
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Verification requests from dApps will appear here
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {verificationRequests.map((request) => (
                  <VerificationRequestCard
                    key={request.id}
                    request={request}
                    onApprove={handleApproveRequest}
                    onDeny={handleDenyRequest}
                    onView={(req) => console.log('View request:', req)}
                  />
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mt-8"
        >
          <QuickActions onActionComplete={(action) => {
            console.log('Action completed:', action);
            // Refresh blockchain stats after actions
            refreshBlockchainStats();
          }} />
        </motion.div>

        {/* Bottom Grid - Stats and Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <BlockchainStats />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
          >
            <ActivityFeed />
          </motion.div>
        </div>
      </div>

      {/* Add Credential Modal */}
      <AddCredentialModal
        isOpen={showAddCredential}
        onClose={() => setShowAddCredential(false)}
        onSuccess={(credential) => {
          console.log('New credential added:', credential);
          // The credential will be added through the store
        }}
      />

      {/* Settings Panel */}
      <SettingsPanel
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
      />
    </div>
  );
}