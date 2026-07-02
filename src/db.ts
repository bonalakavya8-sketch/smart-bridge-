import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const DB_PATH = path.join(process.cwd(), 'data_store.json');

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  monthlyIncome: number;
  necessaryExpenses: number;
  otherObligations: number;
  createdAt: string;
}

export interface Loan {
  id: string;
  userId: string;
  lenderName: string;
  originalAmount: number;
  outstandingBalance: number;
  interestRate: number;
  monthlyEMI: number;
  overdueMonths: number;
  status: 'active' | 'negotiating' | 'settled' | 'paid_off';
  settlementOfferAccepted?: boolean;
  notes?: string;
  createdAt: string;
}

export interface NegotiationLog {
  id: string;
  userId: string;
  loanId: string;
  lenderName: string;
  documentType: 'email' | 'letter';
  subject: string;
  content: string;
  date: string;
  status: 'draft' | 'sent' | 'accepted' | 'declined' | 'countered';
}

export interface Recommendation {
  id: string;
  userId: string;
  loanId: string;
  strategy: string;
  expectedSettlementAmount: number;
  debtStressLevel: 'low' | 'medium' | 'high' | 'critical';
  emiToIncomeRatio: number;
  monthlySurplus: number;
  date: string;
}

interface DatabaseSchema {
  users: User[];
  loans: Loan[];
  negotiationLogs: NegotiationLog[];
  recommendations: Recommendation[];
}

const defaultDB: DatabaseSchema = {
  users: [],
  loans: [],
  negotiationLogs: [],
  recommendations: [],
};

function getInitialDB(): DatabaseSchema {
  const demoUserId = crypto.randomUUID();
  const kavyaUserId = crypto.randomUUID();

  const salt1 = crypto.randomBytes(16).toString("hex");
  const hash1 = crypto.pbkdf2Sync("password123", salt1, 1000, 64, "sha512").toString("hex");

  const salt2 = crypto.randomBytes(16).toString("hex");
  const hash2 = crypto.pbkdf2Sync("password123", salt2, 1000, 64, "sha512").toString("hex");

  const demoUser: User = {
    id: demoUserId,
    name: "Demo User",
    email: "demo@example.com",
    passwordHash: hash1,
    salt: salt1,
    monthlyIncome: 6500,
    necessaryExpenses: 2800,
    otherObligations: 400,
    createdAt: new Date().toISOString()
  };

  const kavyaUser: User = {
    id: kavyaUserId,
    name: "Kavya Bonala",
    email: "bonalakavya8@gmail.com",
    passwordHash: hash2,
    salt: salt2,
    monthlyIncome: 6500,
    necessaryExpenses: 2800,
    otherObligations: 400,
    createdAt: new Date().toISOString()
  };

  const demoLoans: Loan[] = [
    {
      id: crypto.randomUUID(),
      userId: demoUserId,
      lenderName: "Horizon Credit Union",
      originalAmount: 15000,
      outstandingBalance: 12450,
      interestRate: 14.5,
      monthlyEMI: 350,
      overdueMonths: 3,
      status: "active",
      createdAt: new Date().toISOString()
    },
    {
      id: crypto.randomUUID(),
      userId: demoUserId,
      lenderName: "Beacon Personal Finance",
      originalAmount: 5000,
      outstandingBalance: 4200,
      interestRate: 18.2,
      monthlyEMI: 180,
      overdueMonths: 5,
      status: "negotiating",
      createdAt: new Date().toISOString()
    }
  ];

  const kavyaLoans: Loan[] = [
    {
      id: crypto.randomUUID(),
      userId: kavyaUserId,
      lenderName: "Horizon Credit Union",
      originalAmount: 15000,
      outstandingBalance: 12450,
      interestRate: 14.5,
      monthlyEMI: 350,
      overdueMonths: 3,
      status: "active",
      createdAt: new Date().toISOString()
    },
    {
      id: crypto.randomUUID(),
      userId: kavyaUserId,
      lenderName: "Beacon Personal Finance",
      originalAmount: 5000,
      outstandingBalance: 4200,
      interestRate: 18.2,
      monthlyEMI: 180,
      overdueMonths: 5,
      status: "negotiating",
      createdAt: new Date().toISOString()
    }
  ];

  return {
    users: [demoUser, kavyaUser],
    loans: [...demoLoans, ...kavyaLoans],
    negotiationLogs: [],
    recommendations: []
  };
}

// Initialize DB file if not exists
export function initDB() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.writeFileSync(DB_PATH, JSON.stringify(getInitialDB(), null, 2), 'utf-8');
      console.log('Database initialized and seeded at:', DB_PATH);
    } else {
      // Try to parse to verify correctness, seed if empty
      const content = fs.readFileSync(DB_PATH, 'utf-8');
      const parsed = JSON.parse(content);
      if (!parsed.users || parsed.users.length === 0) {
        fs.writeFileSync(DB_PATH, JSON.stringify(getInitialDB(), null, 2), 'utf-8');
        console.log('Database empty, seeded pre-configured accounts:', DB_PATH);
      }
    }
  } catch (error) {
    console.error('Failed to initialize database, re-creating empty database:', error);
    fs.writeFileSync(DB_PATH, JSON.stringify(getInitialDB(), null, 2), 'utf-8');
  }
}

function readDB(): DatabaseSchema {
  try {
    initDB();
    const content = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(content);
  } catch (error) {
    console.error('Failed to read database, returning default:', error);
    return defaultDB;
  }
}

function writeDB(data: DatabaseSchema) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to write database:', error);
  }
}

// User helper methods
export function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

export function generateSalt(): string {
  return crypto.randomBytes(16).toString('hex');
}

export function dbGetUsers(): User[] {
  return readDB().users;
}

export function dbAddUser(user: User) {
  const db = readDB();
  db.users.push(user);
  writeDB(db);
}

export function dbUpdateUser(userId: string, updates: Partial<Omit<User, 'id' | 'email' | 'passwordHash' | 'salt' | 'createdAt'>>) {
  const db = readDB();
  const index = db.users.findIndex(u => u.id === userId);
  if (index !== -1) {
    db.users[index] = { ...db.users[index], ...updates };
    writeDB(db);
    return db.users[index];
  }
  return null;
}

// Loan helper methods
export function dbGetLoans(userId: string): Loan[] {
  return readDB().loans.filter(l => l.userId === userId);
}

export function dbAddLoan(loan: Loan) {
  const db = readDB();
  db.loans.push(loan);
  writeDB(db);
  return loan;
}

export function dbUpdateLoan(loanId: string, userId: string, updates: Partial<Omit<Loan, 'id' | 'userId' | 'createdAt'>>) {
  const db = readDB();
  const index = db.loans.findIndex(l => l.id === loanId && l.userId === userId);
  if (index !== -1) {
    db.loans[index] = { ...db.loans[index], ...updates };
    writeDB(db);
    return db.loans[index];
  }
  return null;
}

export function dbDeleteLoan(loanId: string, userId: string): boolean {
  const db = readDB();
  const initialLength = db.loans.length;
  db.loans = db.loans.filter(l => !(l.id === loanId && l.userId === userId));
  
  // Also clean up associated logs and recommendations for this loan
  db.negotiationLogs = db.negotiationLogs.filter(n => !(n.loanId === loanId && n.userId === userId));
  db.recommendations = db.recommendations.filter(r => !(r.loanId === loanId && r.userId === userId));
  
  writeDB(db);
  return db.loans.length < initialLength;
}

// Negotiation helper methods
export function dbGetNegotiationLogs(userId: string): NegotiationLog[] {
  return readDB().negotiationLogs.filter(n => n.userId === userId);
}

export function dbAddNegotiationLog(log: NegotiationLog) {
  const db = readDB();
  db.negotiationLogs.push(log);
  writeDB(db);
  return log;
}

export function dbUpdateNegotiationLog(logId: string, userId: string, updates: Partial<Omit<NegotiationLog, 'id' | 'userId' | 'loanId' | 'date'>>) {
  const db = readDB();
  const index = db.negotiationLogs.findIndex(n => n.id === logId && n.userId === userId);
  if (index !== -1) {
    db.negotiationLogs[index] = { ...db.negotiationLogs[index], ...updates };
    writeDB(db);
    return db.negotiationLogs[index];
  }
  return null;
}

// Recommendation helper methods
export function dbGetRecommendations(userId: string): Recommendation[] {
  return readDB().recommendations.filter(r => r.userId === userId);
}

export function dbAddRecommendation(rec: Recommendation) {
  const db = readDB();
  db.recommendations.push(rec);
  writeDB(db);
  return rec;
}
