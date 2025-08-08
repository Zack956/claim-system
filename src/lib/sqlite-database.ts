import Database from 'better-sqlite3';
import { User, Claim } from '../types';
import bcrypt from 'bcryptjs-react';

// Initialize SQLite database
const db = new Database('claims.db');

// Create tables with clean schema
export const initializeDatabase = () => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'it_manager', 'ceo', 'employee', 'finance')),
      department TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      avatar TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS claims (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      amount REAL NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('travel', 'meals', 'equipment', 'training', 'medical', 'other')),
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'it_approved', 'ceo_approved', 'rejected', 'paid')),
      priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
      attachments TEXT,
      submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      it_manager_approval_by INTEGER,
      it_manager_approval_at DATETIME,
      it_manager_comments TEXT,
      ceo_approval_by INTEGER,
      ceo_approval_at DATETIME,
      ceo_comments TEXT,
      rejected_by INTEGER,
      rejected_at DATETIME,
      rejection_reason TEXT,
      paid_at DATETIME,
      paid_by INTEGER,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `);

  // Create indexes for better performance
  db.exec(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_claims_user_id ON claims(user_id)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_claims_status ON claims(status)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_claims_submitted_at ON claims(submitted_at)`);

  console.log('SQLite database initialized successfully');
};

// User authentication
export const authenticateUser = async (email: string, password: string): Promise<User | null> => {
  const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
  const user = stmt.get(email) as any;
  if (user && await bcrypt.compare(password, user.password_hash)) {
    return {
      id: user.id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      department: user.department,
      avatar: user.avatar,
      createdAt: user.created_at
    };
  }
  return null;
};

// Create new user
export const createUser = (email: string, name: string, role: string, department: string, password: string): string => {
  const hashedPassword = bcrypt.hashSync(password, 10);
  const stmt = db.prepare('INSERT INTO users (email, name, role, department, password_hash) VALUES (?, ?, ?, ?, ?)');
  const result = stmt.run(email, name, role, department, hashedPassword);
  return result.lastInsertRowid.toString();
};

// Create new claim
export const createClaim = (claim: Omit<Claim, 'id' | 'userId' | 'submittedAt' | 'status'>, userId: string): string => {
  const stmt = db.prepare(`
    INSERT INTO claims (user_id, title, description, amount, category, priority, attachments)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(parseInt(userId), claim.title, claim.description, claim.amount, claim.category, claim.priority, JSON.stringify(claim.attachments || []));
  return result.lastInsertRowid.toString();
};

// Get all users
export const getAllUsers = (): User[] => {
  const stmt = db.prepare('SELECT * FROM users ORDER BY created_at DESC');
  const users = stmt.all() as any[];
  return users.map(user => ({
    id: user.id.toString(),
    email: user.email,
    name: user.name,
    role: user.role,
    department: user.department,
    avatar: user.avatar,
    createdAt: user.created_at
  }));
};

// Get all claims
export const getAllClaims = (): Claim[] => {
  const stmt = db.prepare(`
    SELECT c.*, u.name as user_name, u.email as user_email
    FROM claims c
    JOIN users u ON c.user_id = u.id
    ORDER BY c.submitted_at DESC
  `);
  const claims = stmt.all() as any[];
  return claims.map(claim => ({
    id: claim.id.toString(),
    userId: claim.user_id.toString(),
    title: claim.title,
    description: claim.description,
    amount: claim.amount,
    category: claim.category,
    status: claim.status,
    priority: claim.priority,
    attachments: JSON.parse(claim.attachments || '[]'),
    submittedAt: claim.submitted_at,
    itManagerApproval: claim.it_manager_approval_by ? {
      approvedBy: claim.it_manager_approval_by.toString(),
      approvedAt: claim.it_manager_approval_at,
      comments: claim.it_manager_comments
    } : undefined,
    ceoApproval: claim.ceo_approval_by ? {
      approvedBy: claim.ceo_approval_by.toString(),
      approvedAt: claim.ceo_approval_at,
      comments: claim.ceo_comments
    } : undefined,
    rejectedBy: claim.rejected_by?.toString(),
    rejectedAt: claim.rejected_at,
    rejectionReason: claim.rejection_reason,
    paidAt: claim.paid_at,
    paidBy: claim.paid_by?.toString()
  }));
};

// Initialize database on import
initializeDatabase();
</create_file>
