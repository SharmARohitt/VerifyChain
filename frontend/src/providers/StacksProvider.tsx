'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { showConnect } from '@stacks/connect';
import { StacksTestnet, StacksMainnet } from '@stacks/network';
import { AppConfig, UserSession } from '@stacks/auth';

interface StacksContextType {
  userSession: UserSession | null;
  userData: any;
  isSignedIn: boolean;
  network: StacksTestnet | StacksMainnet;
  connect: () => void;
  disconnect: () => void;
  signMessage: (message: string) => Promise<string>;
}

const StacksContext = createContext<StacksContextType | undefined>(undefined);

const appConfig = new AppConfig(['store_write', 'publish_data']);

export function StacksProvider({ children }: { children: React.ReactNode }) {
  const [userSession] = useState(() => new UserSession({ appConfig }));
  const [userData, setUserData] = useState(null);
  const [isSignedIn, setIsSignedIn] = useState(false);

  const network = process.env.NEXT_PUBLIC_STACKS_NETWORK === 'mainnet' 
    ? new StacksMainnet() 
    : new StacksTestnet();

  useEffect(() => {
    if (userSession.isSignInPending()) {
      userSession.handlePendingSignIn().then((userData) => {
        setUserData(userData);
        setIsSignedIn(true);
      });
    } else if (userSession.isUserSignedIn()) {
      setUserData(userSession.loadUserData());
      setIsSignedIn(true);
    }
  }, [userSession]);

  const connect = () => {
    showConnect({
      appDetails: {
        name: 'VerifyChain',
        icon: '/logo.png',
      },
      redirectTo: '/',
      onFinish: () => {
        window.location.reload();
      },
      userSession,
    });
  };

  const disconnect = () => {
    userSession.signUserOut('/');
    setUserData(null);
    setIsSignedIn(false);
  };

  const signMessage = async (message: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      // This would integrate with Stacks wallet for message signing
      // For now, we'll simulate the signing process
      setTimeout(() => {
        resolve('0x' + Buffer.from(message).toString('hex'));
      }, 1000);
    });
  };

  const value: StacksContextType = {
    userSession,
    userData,
    isSignedIn,
    network,
    connect,
    disconnect,
    signMessage,
  };

  return (
    <StacksContext.Provider value={value}>
      {children}
    </StacksContext.Provider>
  );
}

export function useStacks() {
  const context = useContext(StacksContext);
  if (context === undefined) {
    throw new Error('useStacks must be used within a StacksProvider');
  }
  return context;
}