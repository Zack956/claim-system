export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'it_manager' | 'ceo' | 'employee' | 'finance';
  department: string;
  avatar?: string;
  createdAt: string;
}

export interface Claim {
  id: string;
  userId: string;
  title: string;
  description: string;
  amount: number;
  category: 'travel' | 'meals' | 'equipment' | 'training' | 'medical' | 'other';
  status: 'pending' | 'it_approved' | 'ceo_approved' | 'rejected' | 'paid';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  attachments: string[];
  submittedAt: string;
  itManagerApproval?: {
    approvedBy: string;
    approvedAt: string;
    comments?: string;
  };
  ceoApproval?: {
    approvedBy: string;
    approvedAt: string;
    comments?: string;
  };
  rejectedBy?: string;
  rejectedAt?: string;
  rejectionReason?: string;
  paidAt?: string;
  paidBy?: string;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}

export interface ClaimContextType {
  claims: Claim[];
  submitClaim: (claim: Omit<Claim, 'id' | 'userId' | 'submittedAt' | 'status'>) => void;
  approveClaim: (claimId: string, role: 'it_manager' | 'ceo', comments?: string) => void;
  rejectClaim: (claimId: string, reason: string) => void;
  markAsPaid: (claimId: string) => void;
  refreshClaims: () => void;
}