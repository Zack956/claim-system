import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ClaimContextType, Claim } from '../types';
import { getAllClaims, createClaim, updateClaimStatus } from '../lib/database';
import { useAuth } from './AuthContext';
import { whatsappService } from '../services/whatsappService';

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
    
    // Send WhatsApp notification to IT Manager
    sendNotificationToITManager(claimData.title, user.name, claimData.amount);
  };

  const approveClaim = (claimId: string, role: 'it_manager' | 'ceo', comments?: string) => {
    if (!user) return;
    
    const claim = claims.find(c => c.id === claimId);
    if (!claim) return;
    
    const approvalData = {
      approvedBy: user.id,
      approvedAt: new Date().toISOString(),
      comments,
    };
    
    const newStatus = role === 'it_manager' ? 'it_approved' : 'ceo_approved';
    updateClaimStatus(claimId, newStatus, approvalData);
    refreshClaims();
    
    // Send notifications based on approval level
    if (role === 'it_manager') {
      sendNotificationToUser(claim.userId, 'claim_it_approved', claim.title, claim.amount);
      sendNotificationToCEO(claim.title, user.name, claim.amount);
    } else if (role === 'ceo') {
      sendNotificationToUser(claim.userId, 'claim_ceo_approved', claim.title, claim.amount);
      sendNotificationToFinance(claim.title, user.name, claim.amount);
    }
  };

  const rejectClaim = (claimId: string, reason: string) => {
    if (!user) return;
    
    const claim = claims.find(c => c.id === claimId);
    if (!claim) return;
    
    const rejectionData = {
      rejectedBy: user.id,
      rejectedAt: new Date().toISOString(),
      rejectionReason: reason,
    };
    
    updateClaimStatus(claimId, 'rejected', rejectionData);
    refreshClaims();
    
    // Send rejection notification to user
    sendNotificationToUser(claim.userId, 'claim_rejected', claim.title, claim.amount);
  };

  const markAsPaid = (claimId: string) => {
    if (!user) return;
    
    const claim = claims.find(c => c.id === claimId);
    if (!claim) return;
    
    const paymentData = {
      paidAt: new Date().toISOString(),
      paidBy: user.id,
    };
    
    updateClaimStatus(claimId, 'paid', paymentData);
    refreshClaims();
    
    // Send payment notification to user
    sendNotificationToUser(claim.userId, 'claim_paid', claim.title, claim.amount);
  };

  // Notification helper functions
  const sendNotificationToITManager = async (claimTitle: string, userName: string, amount: number) => {
    const itManagers = JSON.parse(localStorage.getItem('users') || '[]')
      .filter((u: any) => u.role === 'it_manager');
    
    for (const manager of itManagers) {
      const message = whatsappService.getNotificationMessage('claim_submitted', claimTitle, userName, amount);
      await whatsappService.sendNotification({
        to: manager.phone || '+1234567890', // Mock phone number
        message,
        type: 'claim_submitted'
      });
    }
  };

  const sendNotificationToCEO = async (claimTitle: string, userName: string, amount: number) => {
    const ceos = JSON.parse(localStorage.getItem('users') || '[]')
      .filter((u: any) => u.role === 'ceo');
    
    for (const ceo of ceos) {
      const message = whatsappService.getNotificationMessage('claim_it_approved', claimTitle, userName, amount);
      await whatsappService.sendNotification({
        to: ceo.phone || '+1234567891', // Mock phone number
        message,
        type: 'claim_approved'
      });
    }
  };

  const sendNotificationToFinance = async (claimTitle: string, userName: string, amount: number) => {
    const financeUsers = JSON.parse(localStorage.getItem('users') || '[]')
      .filter((u: any) => u.role === 'finance');
    
    for (const financeUser of financeUsers) {
      const message = whatsappService.getNotificationMessage('claim_ceo_approved', claimTitle, userName, amount);
      await whatsappService.sendNotification({
        to: financeUser.phone || '+1234567892', // Mock phone number
        message,
        type: 'claim_approved'
      });
    }
  };

  const sendNotificationToUser = async (userId: string, type: string, claimTitle: string, amount: number) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const targetUser = users.find((u: any) => u.id === userId);
    
    if (targetUser) {
      const message = whatsappService.getNotificationMessage(type, claimTitle, targetUser.name, amount);
      await whatsappService.sendNotification({
        to: targetUser.phone || '+1234567893', // Mock phone number
        message,
        type: type as any
      });
    }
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