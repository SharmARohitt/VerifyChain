'use client';

import { motion } from 'framer-motion';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  showTagline?: boolean;
  className?: string;
  animated?: boolean;
}

export function Logo({ 
  size = 'md', 
  showText = true, 
  showTagline = false, 
  className = '', 
  animated = false 
}: LogoProps) {
  const sizeClasses = {
    sm: { logo: 'h-6 w-6', text: 'text-lg', tagline: 'text-xs' },
    md: { logo: 'h-8 w-8', text: 'text-xl', tagline: 'text-sm' },
    lg: { logo: 'h-12 w-12', text: 'text-2xl', tagline: 'text-base' },
    xl: { logo: 'h-16 w-16', text: 'text-3xl', tagline: 'text-lg' }
  };

  const logoVariants = {
    initial: { scale: 0, rotate: -180 },
    animate: { 
      scale: 1, 
      rotate: 0,
      transition: {
        type: "spring",
        stiffness: 260,
        damping: 20
      }
    },
    hover: {
      scale: 1.05,
      transition: { duration: 0.2 }
    }
  };

  const textVariants = {
    initial: { opacity: 0, x: -20 },
    animate: { 
      opacity: 1, 
      x: 0,
      transition: { delay: 0.3, duration: 0.5 }
    }
  };

  const taglineVariants = {
    initial: { opacity: 0, y: 10 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: { delay: 0.6, duration: 0.5 }
    }
  };

  const LogoSVG = () => (
    <svg
      viewBox="0 0 100 100"
      className={`${sizeClasses[size].logo} ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Outer V shape - left */}
      <path
        d="M15 25 L35 65 L50 40"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      
      {/* Outer V shape - right */}
      <path
        d="M85 25 L65 65 L50 40"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      
      {/* Inner C shape */}
      <path
        d="M40 35 Q30 35 30 50 Q30 65 40 65"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      
      {/* Inner V shape */}
      <path
        d="M45 45 L50 55 L55 45"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      
      {/* Bottom point */}
      <path
        d="M40 70 L50 85 L60 70"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      
      {/* Connecting elements */}
      <circle
        cx="50"
        cy="50"
        r="2"
        fill="currentColor"
      />
    </svg>
  );

  return (
    <div className={`flex items-center ${showTagline ? 'flex-col' : ''} ${className}`}>
      <div className="flex items-center space-x-3">
        <motion.div
          variants={animated ? logoVariants : undefined}
          initial={animated ? "initial" : undefined}
          animate={animated ? "animate" : undefined}
          whileHover={animated ? "hover" : undefined}
          className="text-primary-600 dark:text-primary-400"
        >
          <LogoSVG />
        </motion.div>
        
        {showText && (
          <motion.div
            variants={animated ? textVariants : undefined}
            initial={animated ? "initial" : undefined}
            animate={animated ? "animate" : undefined}
            className="flex flex-col"
          >
            <span className={`font-bold text-gray-900 dark:text-white ${sizeClasses[size].text}`}>
              VerifyChain
            </span>
          </motion.div>
        )}
      </div>
      
      {showTagline && (
        <motion.p
          variants={animated ? taglineVariants : undefined}
          initial={animated ? "initial" : undefined}
          animate={animated ? "animate" : undefined}
          className={`${sizeClasses[size].tagline} text-gray-600 dark:text-gray-300 font-medium mt-2 text-center`}
        >
          Own Your Digital Identity
        </motion.p>
      )}
    </div>
  );
}

// Simplified logo for loading states
export function LogoIcon({ size = 'md', className = '' }: { size?: 'sm' | 'md' | 'lg' | 'xl', className?: string }) {
  return <Logo size={size} showText={false} showTagline={false} className={className} />;
}

// Full logo with tagline for hero sections
export function LogoWithTagline({ size = 'xl', animated = true, className = '' }: { size?: 'sm' | 'md' | 'lg' | 'xl', animated?: boolean, className?: string }) {
  return <Logo size={size} showText={true} showTagline={true} animated={animated} className={className} />;
}