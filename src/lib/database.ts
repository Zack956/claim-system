import bcrypt from 'bcryptjs-react';
import { User, Claim } from '../types';

// Simple hash function for passwords (using bcryptjs-react for browser compatibility)
const hashPassword = async (password: string): Promise<string> => {
  return await bcrypt.hash(password, 10);
};

const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return await bcrypt.compare(password, hash);
};

// Initialize localStorage with sample data
export const initializeData = async () => {
  if (!localStorage.getItem('users')) {
    console.log('Initializing users data...');
    
    const users = [
      { id: '1', email: 'admin@company.com', name: 'System Admin', role: 'admin', department: 'IT', password: 'password123', createdAt: new Date().toISOString() },
      { id: '2', email: 'itmanager@company.com', name: 'John Smith', role: 'it_manager', department: 'IT', password: 'password123', phone: '+1234567890', createdAt: new Date().toISOString() },
      { id: '3', email: 'ceo@company.com', name: 'Sarah Johnson', role: 'ceo', department: 'Executive', password: 'password123', phone: '+1234567891', createdAt: new Date().toISOString() },
      { id: '4', email: 'finance@company.com', name: 'Mike Chen', role: 'finance', department: 'Finance', password: 'password123', phone: '+1234567892', createdAt: new Date().toISOString() },
      { id: '5', email: 'alice@company.com', name: 'Alice Brown', role: 'employee', department: 'Marketing', password: 'password123', phone: '+1234567893', createdAt: new Date().toISOString() },
      { id: '6', email: 'bob@company.com', name: 'Bob Wilson', role: 'employee', department: 'Sales', password: 'password123', phone: '+1234567894', createdAt: new Date().toISOString() },
      { id: '7', email: 'carol@company.com', name: 'Carol Davis', role: 'employee', department: 'HR', password: 'password123', phone: '+1234567895', createdAt: new Date().toISOString() },
      { id: '8', email: 'david@company.com', name: 'David Miller', role: 'employee', department: 'Development', password: 'password123', phone: '+1234567896', createdAt: new Date().toISOString() },
      { id: '9', email: 'emma@company.com', name: 'Emma Garcia', role: 'employee', department: 'Design', password: 'password123', phone: '+1234567897', createdAt: new Date().toISOString() },
      { id: '10', email: 'frank@company.com', name: 'Frank Martinez', role: 'employee', department: 'Operations', password: 'password123', phone: '+1234567898', createdAt: new Date().toISOString() },
    ];

    const hashedUsers = await Promise.all(users.map(async (user) => ({
      ...user,
      password: await hashPassword(user.password),
    })));

    localStorage.setItem('users', JSON.stringify(hashedUsers));
    console.log('Users initialized:', hashedUsers.length, 'users created');

    // Seed sample claims
    const sampleClaims = [
      {
        id: '1',
        userId: '5',
        title: 'Business Trip to New York',
        description: 'Client meeting and conference attendance',
        amount: 1500,
        category: 'travel',
        status: 'pending',
        priority: 'medium',
        attachments: [],
        submittedAt: new Date(Date.now() - 86400000).toISOString(),
      },
      {
        id: '2',
        userId: '6',
        title: 'Laptop Replacement',
        description: 'Current laptop is malfunctioning, need replacement',
        amount: 2500,
        category: 'equipment',
        status: 'it_approved',
        priority: 'high',
        attachments: [],
        submittedAt: new Date(Date.now() - 172800000).toISOString(),
        itManagerApproval: {
          approvedBy: '2',
          approvedAt: new Date(Date.now() - 86400000).toISOString(),
          comments: 'Approved for business critical equipment'
        }
      },
      {
        id: '3',
        userId: '7',
        title: 'Team Lunch Expenses',
        description: 'Monthly team building lunch',
        amount: 200,
        category: 'meals',
        status: 'ceo_approved',
        priority: 'low',
        attachments: [],
        submittedAt: new Date(Date.now() - 259200000).toISOString(),
        itManagerApproval: {
          approvedBy: '2',
          approvedAt: new Date(Date.now() - 172800000).toISOString(),
          comments: 'Good for team morale'
        },
        ceoApproval: {
          approvedBy: '3',
          approvedAt: new Date(Date.now() - 86400000).toISOString(),
          comments: 'Approved for team building'
        }
      }
    ];

    localStorage.setItem('claims', JSON.stringify(sampleClaims));
    console.log('Sample claims initialized');
  } else {
    console.log('Users already exist in localStorage');
  }
};


export const authenticateUser = async (email: string, password: string): Promise<User | null> => {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const user = users.find((u: any) => u.email === email);

  if (user && await verifyPassword(password, user.password)) {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      department: user.department,
      avatar: user.avatar,
      createdAt: user.createdAt
    };
  }

  return null;
};

export const getAllUsers = (): User[] => {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  
  return users.map((user: any) => ({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    department: user.department,
    avatar: user.avatar,
    createdAt: user.createdAt || new Date().toISOString()
  }));
};

export const getAllClaims = (): Claim[] => {
  const claims = JSON.parse(localStorage.getItem('claims') || '[]');
  return claims;
};

export const createClaim = (claim: Omit<Claim, 'id' | 'submittedAt' | 'status'>) => {
  const claims = JSON.parse(localStorage.getItem('claims') || '[]');
  const id = Date.now().toString();
  
  const newClaim = {
    ...claim,
    id,
    submittedAt: new Date().toISOString(),
    status: 'pending'
  };
  
  claims.push(newClaim);
  localStorage.setItem('claims', JSON.stringify(claims));
  
  return id;
};

export const updateClaimStatus = (claimId: string, status: string, approvalData?: any) => {
  const claims = JSON.parse(localStorage.getItem('claims') || '[]');
  const claimIndex = claims.findIndex((c: any) => c.id === claimId);
  
  if (claimIndex === -1) return;
  
  claims[claimIndex].status = status;
  
  if (status === 'it_approved' && approvalData) {
    claims[claimIndex].itManagerApproval = approvalData;
  } else if (status === 'ceo_approved' && approvalData) {
    claims[claimIndex].ceoApproval = approvalData;
  } else if (status === 'rejected' && approvalData) {
    claims[claimIndex].rejectedBy = approvalData.rejectedBy;
    claims[claimIndex].rejectedAt = approvalData.rejectedAt;
    claims[claimIndex].rejectionReason = approvalData.rejectionReason;
  } else if (status === 'paid' && approvalData) {
    claims[claimIndex].paidAt = approvalData.paidAt;
    claims[claimIndex].paidBy = approvalData.paidBy;
  }
  
  localStorage.setItem('claims', JSON.stringify(claims));
};