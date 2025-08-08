import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ClaimContextType, Claim } from '../types';
import { getAllClaims, createClaim, updateClaimStatus } from '../lib/database';
import { useAuth } from './AuthContext';

const ClaimContext = createContext<ClaimContextType | undefined>(undefined);

export const useClaims = () => {
  const context = useContext(ClaimContext);
  if (context === undefined) {
    throw new Error('useClaims must be used within a ClaimProvider');
  }
  return context;
};

interface ClaimProviderProps {
  children: ReactNode;
}

export const ClaimProvider: React.FC<ClaimProviderProps> = ({ children }) => {
  const [claims, setClaims] = useState<Claim[]>([]);
  const { user } = useAuth();

  const refreshClaims = () => {
    const allClaims = getAllClaims();
    setClaims(allClaims);
  };

  useEffect(() => {
    if (user) {
      refreshClaims();
    }
  }, [user]);

  const submitClaim = (claimData: Omit<Claim, 'id' | 'userId' | 'submittedAt' | 'status'>) => {
    if (!user) return;
    
    const newClaim = {
      ...claimData,
      userId: user.id,
    };
    
    createClaim(newClaim);
    refreshClaims();
  };

  const approveClaim = (claimId: string, role: 'it_manager' | 'ceo', comments?: string) => {
    if (!user) return;
    
    const approvalData = {
      approvedBy: user.id,
      approvedAt: new Date().toISOString(),
      comments,
    };
    
    const newStatus = role === 'it_manager' ? 'it_approved' : 'ceo_approved';
    updateClaimStatus(claimId, newStatus, approvalData);
    refreshClaims();
  };

  const rejectClaim = (claimId: string, reason: string) => {
    if (!user) return;
    
    const rejectionData = {
      rejectedBy: user.id,
      rejectedAt: new Date().toISOString(),
      rejectionReason: reason,
    };
    
    updateClaimStatus(claimId, 'rejected', rejectionData);
    refreshClaims();
  };

  const markAsPaid = (claimId: string) => {
    if (!user) return;
    
    const paymentData = {
      paidAt: new Date().toISOString(),
      paidBy: user.id,
    };
    
    updateClaimStatus(claimId, 'paid', paymentData);
    refreshClaims();
  };

  const value: ClaimContextType = {
    claims,
    submitClaim,
    approveClaim,
    rejectClaim,
    markAsPaid,
    refreshClaims,
  };

  return (
    <ClaimContext.Provider value={value}>
      {children}
    </ClaimContext.Provider>
  );
};