import express from "express";
import path from "path";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { Agent, setGlobalDispatcher } from "undici";

// Configure undici global dispatcher to increase timeouts and prevent HeadersTimeoutError in fetch calls
const globalAgent = new Agent({
  headersTimeout: 300000, // 5 minutes
  bodyTimeout: 300000,    // 5 minutes
  connectTimeout: 60000,  // 60 seconds
});
setGlobalDispatcher(globalAgent);

import {
  initDB,
  dbGetUsers,
  dbAddUser,
  dbUpdateUser,
  dbGetLoans,
  dbAddLoan,
  dbUpdateLoan,
  dbDeleteLoan,
  dbGetNegotiationLogs,
  dbAddNegotiationLog,
  dbUpdateNegotiationLog,
  dbGetRecommendations,
  dbAddRecommendation,
  User,
  Loan,
  NegotiationLog,
  Recommendation
} from "./src/db.js";

// Initialize database
initDB();

const app = express();
const PORT = 3000;

app.use(express.json());

// JWT Auth helper
const SECRET_KEY = process.env.JWT_SECRET || "ai_debt_recovery_platform_secret_key_2026";

function createToken(payload: { userId: string; email: string }): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 24 * 60 * 60 * 1000 })).toString("base64url");
  const hmac = crypto.createHmac("sha256", SECRET_KEY);
  hmac.update(`${header}.${body}`);
  const signature = hmac.digest("base64url");
  return `${header}.${body}.${signature}`;
}

function verifyToken(token: string): { userId: string; email: string } | null {
  try {
    const [header, body, signature] = token.split(".");
    if (!header || !body || !signature) return null;
    const hmac = crypto.createHmac("sha256", SECRET_KEY);
    hmac.update(`${header}.${body}`);
    const expectedSignature = hmac.digest("base64url");
    if (signature !== expectedSignature) return null;
    
    const parsedBody = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (Date.now() > parsedBody.exp) return null; // expired
    return { userId: parsedBody.userId, email: parsedBody.email };
  } catch (e) {
    return null;
  }
}

// Authentication middleware
function authenticate(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authorization header missing or invalid" });
  }
  const token = authHeader.split(" ")[1];
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: "Invalid or expired authentication token" });
  }
  (req as any).user = decoded;
  next();
}

// Lazy initialization of Gemini API Client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not configured. Please add it via Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
        timeout: 300000,
      },
    });
  }
  return aiClient;
}

// ==========================================
// AUTHENTICATION ENDPOINTS
// ==========================================

// Register Route
app.post("/api/auth/register", (req, res) => {
  try {
    const { name, email, password, monthlyIncome, necessaryExpenses, otherObligations } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }
    
    const users = dbGetUsers();
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ error: "Email address is already registered" });
    }
    
    const salt = crypto.randomBytes(16).toString("hex");
    const passwordHash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
    
    const newUser: User = {
      id: crypto.randomUUID(),
      name,
      email: email.toLowerCase(),
      passwordHash,
      salt,
      monthlyIncome: Number(monthlyIncome) || 0,
      necessaryExpenses: Number(necessaryExpenses) || 0,
      otherObligations: Number(otherObligations) || 0,
      createdAt: new Date().toISOString(),
    };
    
    dbAddUser(newUser);
    
    const token = createToken({ userId: newUser.id, email: newUser.email });
    
    // Auto-seed typical placeholder loans for realistic initial dashboard
    const defaultLoans: Loan[] = [
      {
        id: crypto.randomUUID(),
        userId: newUser.id,
        lenderName: "Horizon Credit Union",
        originalAmount: 15000,
        outstandingBalance: 12450,
        interestRate: 14.5,
        monthlyEMI: 350,
        overdueMonths: 3,
        status: "active",
        createdAt: new Date().toISOString(),
      },
      {
        id: crypto.randomUUID(),
        userId: newUser.id,
        lenderName: "Beacon Personal Finance",
        originalAmount: 5000,
        outstandingBalance: 4200,
        interestRate: 18.2,
        monthlyEMI: 180,
        overdueMonths: 5,
        status: "negotiating",
        createdAt: new Date().toISOString(),
      }
    ];
    
    for (const loan of defaultLoans) {
      dbAddLoan(loan);
    }
    
    res.status(201).json({
      message: "Registration successful",
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        monthlyIncome: newUser.monthlyIncome,
        necessaryExpenses: newUser.necessaryExpenses,
        otherObligations: newUser.otherObligations,
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Registration failed" });
  }
});

// Login Route
app.post("/api/auth/login", (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }
    
    const users = dbGetUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    
    const calculatedHash = crypto.pbkdf2Sync(password, user.salt, 1000, 64, "sha512").toString("hex");
    if (calculatedHash !== user.passwordHash) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    
    const token = createToken({ userId: user.id, email: user.email });
    
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        monthlyIncome: user.monthlyIncome,
        necessaryExpenses: user.necessaryExpenses,
        otherObligations: user.otherObligations,
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Login failed" });
  }
});

// Get User Profile
app.get("/api/auth/me", authenticate, (req, res) => {
  try {
    const decoded = (req as any).user;
    const users = dbGetUsers();
    const user = users.find(u => u.id === decoded.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      monthlyIncome: user.monthlyIncome,
      necessaryExpenses: user.necessaryExpenses,
      otherObligations: user.otherObligations,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update Profile Financial Info
app.put("/api/auth/profile", authenticate, (req, res) => {
  try {
    const decoded = (req as any).user;
    const { monthlyIncome, necessaryExpenses, otherObligations } = req.body;
    
    const updatedUser = dbUpdateUser(decoded.userId, {
      monthlyIncome: Number(monthlyIncome) || 0,
      necessaryExpenses: Number(necessaryExpenses) || 0,
      otherObligations: Number(otherObligations) || 0,
    });
    
    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }
    
    res.json({
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      monthlyIncome: updatedUser.monthlyIncome,
      necessaryExpenses: updatedUser.necessaryExpenses,
      otherObligations: updatedUser.otherObligations,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// LOANS CRUD ENDPOINTS
// ==========================================

// List all user loans
app.get("/api/loans", authenticate, (req, res) => {
  try {
    const decoded = (req as any).user;
    const loans = dbGetLoans(decoded.userId);
    res.json(loans);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create new loan
app.post("/api/loans", authenticate, (req, res) => {
  try {
    const decoded = (req as any).user;
    const { lenderName, originalAmount, outstandingBalance, interestRate, monthlyEMI, overdueMonths } = req.body;
    
    if (!lenderName || !originalAmount || !outstandingBalance) {
      return res.status(400).json({ error: "Lender name, original amount, and outstanding balance are required" });
    }
    
    const newLoan: Loan = {
      id: crypto.randomUUID(),
      userId: decoded.userId,
      lenderName,
      originalAmount: Number(originalAmount),
      outstandingBalance: Number(outstandingBalance),
      interestRate: Number(interestRate) || 0,
      monthlyEMI: Number(monthlyEMI) || 0,
      overdueMonths: Number(overdueMonths) || 0,
      status: "active",
      createdAt: new Date().toISOString(),
    };
    
    const created = dbAddLoan(newLoan);
    res.status(201).json(created);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update existing loan
app.put("/api/loans/:id", authenticate, (req, res) => {
  try {
    const decoded = (req as any).user;
    const loanId = req.params.id;
    const { lenderName, originalAmount, outstandingBalance, interestRate, monthlyEMI, overdueMonths, status, notes, settlementOfferAccepted } = req.body;
    
    const updated = dbUpdateLoan(loanId, decoded.userId, {
      lenderName,
      originalAmount: originalAmount !== undefined ? Number(originalAmount) : undefined,
      outstandingBalance: outstandingBalance !== undefined ? Number(outstandingBalance) : undefined,
      interestRate: interestRate !== undefined ? Number(interestRate) : undefined,
      monthlyEMI: monthlyEMI !== undefined ? Number(monthlyEMI) : undefined,
      overdueMonths: overdueMonths !== undefined ? Number(overdueMonths) : undefined,
      status,
      notes,
      settlementOfferAccepted
    });
    
    if (!updated) {
      return res.status(404).json({ error: "Loan not found" });
    }
    
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete loan
app.delete("/api/loans/:id", authenticate, (req, res) => {
  try {
    const decoded = (req as any).user;
    const loanId = req.params.id;
    const success = dbDeleteLoan(loanId, decoded.userId);
    if (!success) {
      return res.status(404).json({ error: "Loan not found" });
    }
    res.json({ message: "Loan deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});


// ==========================================
// SCENARIO 1 & 3: AI DEBT RECOMMENDATIONS & ANALYSIS
// ==========================================
app.post("/api/analysis/recommend", authenticate, async (req, res) => {
  try {
    const decoded = (req as any).user;
    const { loanId } = req.body;
    
    if (!loanId) {
      return res.status(400).json({ error: "Loan ID is required for recommendation" });
    }
    
    // Retrieve User Profile and specific Loan
    const users = dbGetUsers();
    const user = users.find(u => u.id === decoded.userId);
    if (!user) return res.status(404).json({ error: "User not found" });
    
    const loans = dbGetLoans(decoded.userId);
    const loan = loans.find(l => l.id === loanId);
    if (!loan) return res.status(404).json({ error: "Loan not found" });
    
    // Mathematical Calculations to provide the AI with perfect grounding
    const allUserLoans = dbGetLoans(decoded.userId);
    const totalOutstanding = allUserLoans.reduce((sum, l) => sum + l.outstandingBalance, 0);
    const totalEMIs = allUserLoans.reduce((sum, l) => sum + l.monthlyEMI, 0);
    
    // EMI-to-income ratio including current necessary expenses and other EMI obligations
    const income = user.monthlyIncome || 3000; // default safe fallback if 0
    const expenses = user.necessaryExpenses || 1500;
    const otherEMIs = totalEMIs - loan.monthlyEMI;
    
    const monthlySurplus = income - expenses - otherEMIs - loan.monthlyEMI;
    const emiToIncomeRatio = Number(((totalEMIs / income) * 100).toFixed(1));
    
    // Set up prompt for Gemini
    const systemPrompt = `You are an elite, certified Debt Settlement and Financial Recovery Officer. 
Analyze the borrower's complete financial profile and the specific loan details to generate a highly customized, realistic, and legally safe debt relief recommendation and recovery strategy.
Return the output strictly in valid JSON format matching the specified schema. Keep your analysis realistic, avoiding overly idealistic outcomes, and comply strictly with standard credit-settlement ranges (e.g. lenders typical settle outstanding unsecured debt for 35% to 65% depending on overdue duration).`;

    const contentsPrompt = `
Borrower Monthly Income: $${income}
Borrower Necessary Expenses (Rent, Food, Utilities): $${expenses}
Other Debt Obligations (excluding current loan EMI): $${otherEMIs}
Calculated Monthly Surplus prior to current EMI: $${income - expenses - otherEMIs}

Selected Loan to Analyze:
- Lender Name: "${loan.lenderName}"
- Outstanding Balance: $${loan.outstandingBalance}
- Original Amount: $${loan.originalAmount}
- Interest Rate: ${loan.interestRate}%
- Current Monthly EMI: $${loan.monthlyEMI}
- Overdue Duration: ${loan.overdueMonths} months

All Active Loans Outstanding Total: $${totalOutstanding}
All EMIs Combined Total: $${totalEMIs}

Analyze:
1. Debt Stress Level: determine if low, medium, high, or critical based on overall overdue status, total EMI load, and remaining cash surplus.
2. EMI-to-Income Ratio: current combined EMIs divided by income.
3. Recommend Strategy Type: must be one of:
   - "lump_sum_settlement" (if overdue > 3 months and balance is substantial)
   - "payment_plan_restructure" (if borrower has reliable income but EMI is slightly too high)
   - "debt_consolidation_priority" (if multiple small active accounts)
   - "hardship_forbearance" (if experiencing severe short-term zero-surplus hardship)
4. Recommended Settlement Offer Amount: realistic target settle amount. If lump sum, standard is 40-55% of balance. If payment restructure, estimate the new lower monthly amount.
5. Action steps: 3-5 concrete steps the borrower should take immediately to resolve this specific debt and preserve/restore credit scores.

You MUST respond strictly with a valid JSON object matching this TypeScript structure:
{
  "debtStressLevel": "low" | "medium" | "high" | "critical",
  "debtStressScore": number, // 0 to 100
  "emiToIncomeRatio": number, // percentage
  "monthlySurplus": number, // actual surplus after expenses & necessary debts
  "repaymentCapacity": "string summarizing current capacity",
  "strategyType": "lump_sum_settlement" | "payment_plan_restructure" | "debt_consolidation_priority" | "hardship_forbearance",
  "recommendedSettlementAmount": number,
  "savingsEstimate": number, // outstandingBalance - recommendedSettlementAmount
  "justification": "string justifying why this is the best pathway",
  "repaymentSteps": string[], // 3-5 action items
  "likelihoodOfSuccess": number // 0-100 percentage estimation based on lender name and current overdue months
}
`;

    // Fetch recommendation from Gemini using the recommended GoogleGenAI SDK
    const ai = getGeminiClient();
    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contentsPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            debtStressLevel: { type: Type.STRING, enum: ["low", "medium", "high", "critical"] },
            debtStressScore: { type: Type.INTEGER },
            emiToIncomeRatio: { type: Type.NUMBER },
            monthlySurplus: { type: Type.NUMBER },
            repaymentCapacity: { type: Type.STRING },
            strategyType: { type: Type.STRING, enum: ["lump_sum_settlement", "payment_plan_restructure", "debt_consolidation_priority", "hardship_forbearance"] },
            recommendedSettlementAmount: { type: Type.NUMBER },
            savingsEstimate: { type: Type.NUMBER },
            justification: { type: Type.STRING },
            repaymentSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            likelihoodOfSuccess: { type: Type.NUMBER }
          },
          required: [
            "debtStressLevel",
            "debtStressScore",
            "emiToIncomeRatio",
            "monthlySurplus",
            "repaymentCapacity",
            "strategyType",
            "recommendedSettlementAmount",
            "savingsEstimate",
            "justification",
            "repaymentSteps",
            "likelihoodOfSuccess"
          ]
        }
      }
    });

    const parsedResponse = JSON.parse(result.text!.trim());
    
    // Save recommendation record to database
    const newRec: Recommendation = {
      id: crypto.randomUUID(),
      userId: decoded.userId,
      loanId,
      strategy: parsedResponse.strategyType,
      expectedSettlementAmount: parsedResponse.recommendedSettlementAmount,
      debtStressLevel: parsedResponse.debtStressLevel,
      emiToIncomeRatio: parsedResponse.emiToIncomeRatio,
      monthlySurplus: parsedResponse.monthlySurplus,
      date: new Date().toISOString()
    };
    dbAddRecommendation(newRec);

    res.json({
      recommendationId: newRec.id,
      analysis: parsedResponse
    });
  } catch (error: any) {
    console.error("AI Recommendation Generation Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate recommendation" });
  }
});

// ==========================================
// SCENARIO 2: INTELLIGENT NEGOTIATION LETTERS
// ==========================================
app.post("/api/negotiation/generate", authenticate, async (req, res) => {
  try {
    const decoded = (req as any).user;
    const { loanId, documentType, hardshipReason, proposedSettlementAmount } = req.body;
    
    if (!loanId || !documentType || !hardshipReason) {
      return res.status(400).json({ error: "Loan ID, document type (email/letter), and hardship reason are required" });
    }
    
    const users = dbGetUsers();
    const user = users.find(u => u.id === decoded.userId);
    if (!user) return res.status(404).json({ error: "User not found" });
    
    const loans = dbGetLoans(decoded.userId);
    const loan = loans.find(l => l.id === loanId);
    if (!loan) return res.status(404).json({ error: "Loan not found" });

    const targetAmount = Number(proposedSettlementAmount) || Math.round(loan.outstandingBalance * 0.5);

    const systemPrompt = `You are an elite financial legal advocate specialized in draft letters to bank lenders for debt resolution. 
Your goal is to write a highly professional, polite, firm, and emotionally compelling hardship-based debt settlement request.
Return the output strictly in valid JSON format with headers, body paragraphs, and professional strategy tips.`;

    const contentsPrompt = `
Borrower Name: "${user.name}"
Borrower Email: "${user.email}"
Borrower Financial Hardship Reason: "${hardshipReason}"
Lender Name: "${loan.lenderName}"
Current Outstanding Balance: $${loan.outstandingBalance}
Overdue duration: ${loan.overdueMonths} months
Interest Rate: ${loan.interestRate}%
Target Proposed Settlement Offer: $${targetAmount} (as a lump sum / structured offer)
Document Delivery Target: ${documentType === "email" ? "Email Draft" : "Formal Letter Document"}

Format requirements:
Write a professionally structured ${documentType === "email" ? "email" : "letter"}.
- Use appropriate formal formatting.
- Include a logical hardship explanation based on "${hardshipReason}".
- Propose exactly $${targetAmount} to settle the current balance of $${loan.outstandingBalance} in full.
- Propose clear payment terms (e.g. lump sum within 14 days of written agreement).
- Keep the tone polite, professional, and serious. Use legal-complaisant wording (e.g. "settlement without prejudice", "without admitting liability").

You MUST respond strictly with a valid JSON object matching this structure:
{
  "subject": "The formal email subject line or Letter title block",
  "salutation": "Dear [Lender contact name or Recovery Dept]",
  "body": "The complete, multi-paragraph document body (using standard newline characters for line breaks). Introduce yourself, specify the account details, state the exact reason for hardship, pitch the proposed $${targetAmount} offer firmly, request a confirmation in writing, and thank them.",
  "signOff": "Sincerely,\\n[Borrower Name]",
  "proTips": string[] // 3-4 professional tactics specifically useful when negotiating this with a typical financial lender
}
`;

    const ai = getGeminiClient();
    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contentsPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            subject: { type: Type.STRING },
            salutation: { type: Type.STRING },
            body: { type: Type.STRING },
            signOff: { type: Type.STRING },
            proTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["subject", "salutation", "body", "signOff", "proTips"]
        }
      }
    });

    const parsedLetter = JSON.parse(result.text!.trim());
    
    // Save to negotiation history logs
    const newLog: NegotiationLog = {
      id: crypto.randomUUID(),
      userId: decoded.userId,
      loanId,
      lenderName: loan.lenderName,
      documentType,
      subject: parsedLetter.subject,
      content: `${parsedLetter.salutation}\n\n${parsedLetter.body}\n\n${parsedLetter.signOff}`,
      date: new Date().toISOString(),
      status: "draft"
    };
    dbAddNegotiationLog(newLog);

    res.json({
      negotiationId: newLog.id,
      document: parsedLetter
    });
  } catch (error: any) {
    console.error("AI Letter Generation Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate negotiation document" });
  }
});

// List all negotiation logs
app.get("/api/negotiation/history", authenticate, (req, res) => {
  try {
    const decoded = (req as any).user;
    const logs = dbGetNegotiationLogs(decoded.userId);
    res.json(logs);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update negotiation log status
app.put("/api/negotiation/history/:id", authenticate, (req, res) => {
  try {
    const decoded = (req as any).user;
    const logId = req.params.id;
    const { status } = req.body;
    
    const updated = dbUpdateNegotiationLog(logId, decoded.userId, { status });
    if (!updated) {
      return res.status(404).json({ error: "Negotiation log not found" });
    }
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// VITE AND ASSETS SERVER SETUP
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
