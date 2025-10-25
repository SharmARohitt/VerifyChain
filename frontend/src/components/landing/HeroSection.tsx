'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Shield, Lock, Users } from 'lucide-react';
import Link from 'next/link';
import { WalletConnect } from '../WalletConnect';
import { useStacks } from '../../providers/StacksProvider';
import { LogoWithTagline } from '../ui/Logo';

export function HeroSection() {
  const { connect, isSignedIn, userData } = useStacks();
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-dark-900 dark:via-dark-800 dark:to-dark-700" />
      
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [360, 180, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear"
          }}
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-green-400/20 to-blue-400/20 rounded-full blur-3xl"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-8"
        >
          <div className="inline-flex items-center space-x-2 bg-white/80 dark:bg-dark-800/80 backdrop-blur-sm rounded-full px-4 py-2 mb-8 border border-gray-200 dark:border-dark-600">
            <Shield className="h-4 w-4 text-primary-600" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Built on Stacks Blockchain
            </span>
          </div>
          
          <div className="mb-8">
            <LogoWithTagline size="xl" animated={true} />
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
            Decentralized Identity Platform
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto leading-relaxed">
            VerifyChain empowers you with self-sovereign identity control, 
            privacy-preserving verification, and seamless dApp integration 
            on Bitcoin's secure foundation.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6 mb-12"
        >
          {isSignedIn ? (
            <Link href="/dashboard" className="btn-primary text-lg px-8 py-4 group">
              Go to Dashboard
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          ) : (
            <WalletConnect 
              variant="primary" 
              size="lg" 
              className="text-lg px-8 py-4"
            />
          )}
          
          <Link href="#features" className="btn-outline text-lg px-8 py-4">
            Learn More
          </Link>
        </motion.div>

        {/* Feature highlights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto"
        >
          <div className="glass rounded-2xl p-6 text-center">
            <Shield className="h-8 w-8 text-blue-600 mx-auto mb-3" />
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Self-Sovereign
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Complete control over your identity data
            </p>
          </div>
          
          <div className="glass rounded-2xl p-6 text-center">
            <Lock className="h-8 w-8 text-green-600 mx-auto mb-3" />
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Privacy-First
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Zero-knowledge proofs protect your privacy
            </p>
          </div>
          
          <div className="glass rounded-2xl p-6 text-center">
            <Users className="h-8 w-8 text-purple-600 mx-auto mb-3" />
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Interoperable
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Seamless integration with any dApp
            </p>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-2xl mx-auto"
        >
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600 mb-1">100%</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">User Controlled</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-secondary-600 mb-1">0</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Data Breaches</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-accent-600 mb-1">∞</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Bitcoin Security</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600 mb-1">5s</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">Verification Time</div>
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
      >
        <div className="w-6 h-10 border-2 border-gray-400 dark:border-gray-600 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-gray-400 dark:bg-gray-600 rounded-full mt-2"></div>
        </div>
      </motion.div>
    </section>
  );
}