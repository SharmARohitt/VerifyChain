'use client';

import { motion } from 'framer-motion';
import { Shield, Users, Lock, Zap, ArrowRight, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { HeroSection } from '../components/landing/HeroSection';
import { FeatureCard } from '../components/landing/FeatureCard';
import { StatsSection } from '../components/landing/StatsSection';
import { CTASection } from '../components/landing/CTASection';
import { WalletConnect } from '../components/WalletConnect';
import { useStacks } from '../providers/StacksProvider';
import { Logo, LogoIcon } from '../components/ui/Logo';

const features = [
  {
    icon: Shield,
    title: 'Self-Sovereign Identity',
    description: 'Own and control your digital identity without relying on centralized authorities.',
    color: 'text-blue-600'
  },
  {
    icon: Lock,
    title: 'Privacy-First Design',
    description: 'Zero-knowledge proofs and encryption ensure your data stays private.',
    color: 'text-green-600'
  },
  {
    icon: Users,
    title: 'Selective Disclosure',
    description: 'Share only the specific attributes you choose, nothing more.',
    color: 'text-purple-600'
  },
  {
    icon: Zap,
    title: 'Instant Verification',
    description: 'Fast, secure verification powered by Stacks blockchain technology.',
    color: 'text-orange-600'
  }
];

const benefits = [
  'Complete control over your personal data',
  'Seamless integration with existing dApps',
  'Bitcoin-level security through Stacks',
  'GDPR compliant privacy protection',
  'Immutable audit trail on blockchain',
  'Zero-knowledge proof verification'
];

export default function HomePage() {
  const { connect, isSignedIn, userData } = useStacks();

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-dark-900/80 backdrop-blur-md border-b border-gray-200 dark:border-dark-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Logo size="md" showText={true} showTagline={false} />
            
            <div className="hidden md:flex items-center space-x-8">
              <Link href="#features" className="text-gray-600 hover:text-primary-600 transition-colors">
                Features
              </Link>
              <Link href="#how-it-works" className="text-gray-600 hover:text-primary-600 transition-colors">
                How it Works
              </Link>
              <Link href="#security" className="text-gray-600 hover:text-primary-600 transition-colors">
                Security
              </Link>
              <Link href="/docs" className="text-gray-600 hover:text-primary-600 transition-colors">
                Docs
              </Link>
            </div>
            
            <div className="flex items-center space-x-4">
              <WalletConnect variant="outline" size="sm" />
              {isSignedIn && (
                <Link href="/dashboard" className="btn-primary">
                  Dashboard
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <HeroSection />

      {/* Features Section */}
      <section id="features" className="py-20 bg-white dark:bg-dark-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Powerful Features for Digital Identity
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              VerifyChain provides everything you need for secure, private, and user-controlled identity verification.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <FeatureCard key={index} feature={feature} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gray-50 dark:bg-dark-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-6">
                Why Choose VerifyChain?
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
                Built on Stacks blockchain for Bitcoin-level security, VerifyChain puts you in complete control of your digital identity.
              </p>
              
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="flex items-center space-x-3"
                  >
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300">{benefit}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl p-8 text-white">
                <h3 className="text-2xl font-bold mb-4">Ready to Get Started?</h3>
                <p className="text-primary-100 mb-6">
                  Create your decentralized identity in minutes and start verifying credentials securely.
                </p>
                <Link href="/dashboard" className="inline-flex items-center space-x-2 bg-white text-primary-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
                  <span>Launch VerifyChain</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <StatsSection />

      {/* CTA Section */}
      <CTASection />

      {/* Footer */}
      <footer className="bg-dark-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="mb-4">
                <Logo size="md" showText={true} showTagline={false} className="text-white" />
              </div>
              <p className="text-gray-400 text-sm">
                Decentralized identity verification platform built on Stacks blockchain.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="#features" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="#security" className="hover:text-white transition-colors">Security</Link></li>
                <li><Link href="/docs" className="hover:text-white transition-colors">Documentation</Link></li>
                <li><Link href="/api" className="hover:text-white transition-colors">API</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Developers</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/docs/sdk" className="hover:text-white transition-colors">SDK</Link></li>
                <li><Link href="/docs/integration" className="hover:text-white transition-colors">Integration Guide</Link></li>
                <li><Link href="https://github.com/verifychain" className="hover:text-white transition-colors">GitHub</Link></li>
                <li><Link href="/support" className="hover:text-white transition-colors">Support</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/about" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link></li>
                <li><Link href="/terms" className="hover:text-white transition-colors">Terms</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2024 VerifyChain. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}