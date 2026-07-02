import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  Copy, 
  CheckCircle, 
  FileText, 
  Mail, 
  AlertCircle, 
  Bookmark, 
  Check, 
  Scale, 
  Activity, 
  RefreshCw,
  Clock,
  ExternalLink,
  HelpCircle
} from 'lucide-react';
import { motion } from 'motion/react';

export default function NegotiationAssistant({ 
  loans, 
  history, 
  onRefreshHistory, 
  onUpdateLogStatus,
  token 
}) {
  
  const activeLoans = loans.filter(l => l.status === 'active' || l.status === 'negotiating');
  
  // Selected state
  const [selectedLoanId, setSelectedLoanId] = useState(activeLoans[0]?.id || '');
  
  // Analysis & Recommendation state
  const [recommendation, setRecommendation] = useState(null);
  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState(null);

  // Document Generation state
  const [docType, setDocType] = useState('email');
  const [hardshipReason, setHardshipReason] = useState('Medical Emergency & Unexpected Bills');
  const [customSettlementAmount, setCustomSettlementAmount] = useState('');
  const [generatedDoc, setGeneratedDoc] = useState(null);
  const [docLoading, setDocLoading] = useState(false);
  const [docError, setDocError] = useState(null);
  const [copied, setCopied] = useState(false);

  // Auto-fill selected loan on reload
  useEffect(() => {
    if (!selectedLoanId && activeLoans.length > 0) {
      setSelectedLoanId(activeLoans[0].id);
    }
  }, [loans]);

  // Set default proposed settlement when recommendation returns
  useEffect(() => {
    if (recommendation) {
      setCustomSettlementAmount(String(recommendation.recommendedSettlementAmount));
    }
  }, [recommendation]);

  const selectedLoan = loans.find(l => l.id === selectedLoanId);

  // Trigger Recommendation Analysis (Scenario 1)
  const handleFetchRecommendation = async () => {
    if (!selectedLoanId) return;
    setRecLoading(true);
    setRecError(null);
    setRecommendation(null);

    try {
      const res = await fetch('/api/analysis/recommend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ loanId: selectedLoanId })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to analyze credit facility');
      
      setRecommendation(data.analysis);
    } catch (err) {
      setRecError(err.message || 'An unexpected error occurred while contacting AI model');
    } finally {
      setRecLoading(false);
    }
  };

  // Trigger Letter Generation (Scenario 2)
  const handleGenerateDocument = async () => {
    if (!selectedLoanId) return;
    setDocLoading(true);
    setDocError(null);
    setGeneratedDoc(null);

    try {
      const res = await fetch('/api/negotiation/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          loanId: selectedLoanId,
          documentType: docType,
          hardshipReason,
          proposedSettlementAmount: Number(customSettlementAmount) || undefined
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate negotiation draft');

      setGeneratedDoc(data.document);
      await onRefreshHistory(); // update list
    } catch (err) {
      setDocError(err.message || 'Failed to contact Gemini API. Please verify setup.');
    } finally {
      setDocLoading(false);
    }
  };

  const handleCopyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Selection Panel */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center space-x-1.5">
            <Sparkles className="h-5 w-5 text-emerald-500 shrink-0" />
            <span>AI Negotiation & Relief Terminal</span>
          </h2>
          <p className="text-slate-500 text-xs">
            Select a lender account and hardship reason to compile settlement recommendations or letters.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider shrink-0">Selected Account:</label>
          {activeLoans.length === 0 ? (
            <span className="text-rose-500 text-xs font-semibold">No active loans registered</span>
          ) : (
            <select
              value={selectedLoanId}
              onChange={(e) => {
                setSelectedLoanId(e.target.value);
                setRecommendation(null);
                setGeneratedDoc(null);
              }}
              className="py-1.5 px-3 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs font-medium text-slate-700"
            >
              {activeLoans.map(l => (
                <option key={l.id} value={l.id}>{l.lenderName} (${l.outstandingBalance.toLocaleString()})</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {activeLoans.length === 0 && (
        <div className="text-center p-12 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <AlertCircle className="h-10 w-10 text-rose-500 mx-auto mb-3" />
          <p className="text-sm text-slate-500">Please register at least one active debt account inside the Loan Manager to activate the AI Relief Terminal.</p>
        </div>
      )}

      {selectedLoan && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT SIDE: Scenario 1 - Settlement Recommendations */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-5">
              <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                <div className="flex items-center space-x-2">
                  <Activity className="h-5 w-5 text-emerald-500 shrink-0" />
                  <h3 className="font-semibold text-slate-900 text-sm md:text-base">1. Settlement Assessment</h3>
                </div>
                <span className="text-xxs uppercase font-semibold text-slate-400">Step 1</span>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-medium">Lender Account:</span>
                    <span className="font-semibold text-slate-700">{selectedLoan.lenderName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-medium">Overdue Status:</span>
                    <span className={`font-semibold ${selectedLoan.overdueMonths > 0 ? 'text-rose-600' : 'text-slate-500'}`}>
                      {selectedLoan.overdueMonths} Months Overdue
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-medium">Outstanding Balance:</span>
                    <span className="font-bold text-slate-800">${selectedLoan.outstandingBalance.toLocaleString()}</span>
                  </div>
                </div>

                <button
                  onClick={handleFetchRecommendation}
                  disabled={recLoading}
                  className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-50"
                >
                  {recLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin text-emerald-400" />
                      <span>Gemini analyzing financial profile...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 text-emerald-400" />
                      <span>Analyze Debt & Fetch Recommendations</span>
                    </>
                  )}
                </button>
              </div>

              {recError && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-800 text-xxs flex items-center space-x-1.5">
                  <AlertCircle className="h-4.5 w-4.5 text-rose-500 shrink-0" />
                  <span>{recError}</span>
                </div>
              )}

              {/* Displaying AI Recommendations */}
              {recommendation && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-4 pt-4 border-t border-slate-50 text-xs"
                >
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-center">
                      <span className="text-xxs uppercase tracking-wider text-rose-500 block font-semibold">Stress Index</span>
                      <strong className="text-lg text-rose-700 block font-extrabold mt-1">{recommendation.debtStressScore} / 100</strong>
                      <span className="text-rose-500 capitalize text-xxs font-medium">{recommendation.debtStressLevel} Level</span>
                    </div>

                    <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-center">
                      <span className="text-xxs uppercase tracking-wider text-indigo-500 block font-semibold">Lender Compliance</span>
                      <strong className="text-lg text-indigo-700 block font-extrabold mt-1">{recommendation.likelihoodOfSuccess}%</strong>
                      <span className="text-indigo-500 text-xxs font-medium">Resolution Odds</span>
                    </div>
                  </div>

                  <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-xl space-y-2.5">
                    <div className="flex justify-between items-center border-b border-emerald-100 pb-2">
                      <span className="text-xxs text-emerald-600 font-semibold uppercase tracking-wider">Lump Sum Target Offer</span>
                      <span className="text-base font-extrabold text-emerald-700">${recommendation.recommendedSettlementAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-xxs text-emerald-600 font-medium">
                      <span>Original Outstanding Balance</span>
                      <span>${selectedLoan.outstandingBalance.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-xxs text-emerald-600 font-bold">
                      <span>Estimated Lifetime Savings</span>
                      <span>${recommendation.savingsEstimate.toLocaleString()} ({( (recommendation.savingsEstimate / selectedLoan.outstandingBalance) * 100).toFixed(0)}%)</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="font-semibold text-slate-800 text-xs block">AI Strategic Rationale:</span>
                    <p className="text-slate-500 text-xxs leading-relaxed italic">{recommendation.justification}</p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-50">
                    <span className="font-semibold text-slate-800 text-xs block">Actionable Repayment Blueprint:</span>
                    <ul className="space-y-1.5 pl-4 list-decimal text-xxs text-slate-500 leading-normal">
                      {recommendation.repaymentSteps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* RIGHT SIDE: Scenario 2 - Negotiation Letter Generator */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                <div className="flex items-center space-x-2">
                  <Scale className="h-5 w-5 text-indigo-500 shrink-0" />
                  <h3 className="font-semibold text-slate-900 text-sm md:text-base">2. Intelligent Hardship Letter Generation</h3>
                </div>
                <span className="text-xxs uppercase font-semibold text-slate-400">Step 2</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Hardship Reason Category</label>
                  <select
                    value={hardshipReason}
                    onChange={(e) => setHardshipReason(e.target.value)}
                    className="w-full py-2 px-3 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                  >
                    <option value="Severe Medical Emergency & Sudden Bills">Medical Emergency & Bills</option>
                    <option value="Involuntary Unemployment / Professional Layoff">Job Loss / Layoff</option>
                    <option value="Compounding High Interest Co-dependency Hardship">Compounding Interest Debt</option>
                    <option value="Reduced Working Hours / Significant Business Loss">Reduced Hours / Business Loss</option>
                    <option value="Severe Unforeseen Family Crisis & Hardship">Family Crisis / Hardship</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Proposed Offer Amount ($)</label>
                  <input
                    type="number"
                    value={customSettlementAmount}
                    onChange={(e) => setCustomSettlementAmount(e.target.value)}
                    placeholder="e.g. 5000"
                    className="w-full py-1.5 px-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-6 border-y border-slate-50 py-3.5">
                <span className="text-xs font-semibold text-slate-600">Draft Channel Format:</span>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center space-x-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="docType"
                      checked={docType === 'email'}
                      onChange={() => setDocType('email')}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <Mail className="h-4 w-4 text-slate-400" />
                    <span>Lender Email Draft</span>
                  </label>
                  <label className="flex items-center space-x-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="docType"
                      checked={docType === 'letter'}
                      onChange={() => setDocType('letter')}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <FileText className="h-4 w-4 text-slate-400" />
                    <span>Postal Legal Letter</span>
                  </label>
                </div>
              </div>

              <button
                onClick={handleGenerateDocument}
                disabled={docLoading}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                {docLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Gemini composing formal request...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 text-emerald-300" />
                    <span>Generate AI Negotiation Strategy Document</span>
                  </>
                )}
              </button>

              {docError && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-800 text-xxs">
                  {docError}
                </div>
              )}

              {/* Completed Letter display */}
              {generatedDoc && (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4 pt-4 border-t border-slate-50"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-slate-700">Generated Hardship Statement:</span>
                    <button
                      onClick={() => handleCopyToClipboard(
                        `Subject: ${generatedDoc.subject}\n\n${generatedDoc.salutation}\n\n${generatedDoc.body}\n\n${generatedDoc.signOff}`
                      )}
                      className="flex items-center space-x-1 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xxs font-semibold transition-colors cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span className="text-emerald-600">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Document</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Letter box */}
                  <div className="p-5 bg-slate-50 border border-slate-200/60 rounded-xl font-mono text-xxs text-slate-700 space-y-4 whitespace-pre-wrap max-h-96 overflow-y-auto leading-normal shadow-inner">
                    <div className="font-bold border-b border-slate-200 pb-2.5">
                      Subject: {generatedDoc.subject}
                    </div>
                    <div>{generatedDoc.salutation}</div>
                    <div>{generatedDoc.body}</div>
                    <div>{generatedDoc.signOff}</div>
                  </div>

                  {/* AI Advice tactics */}
                  <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-2.5">
                    <span className="text-xs font-bold text-indigo-800 flex items-center space-x-1">
                      <Bookmark className="h-4 w-4" />
                      <span>Gemini Professional Negotiation Pro-Tips:</span>
                    </span>
                    <ul className="space-y-1.5 pl-4 list-disc text-xxs text-indigo-700 leading-normal">
                      {generatedDoc.proTips.map((tip, index) => (
                        <li key={index}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* LOWER SECTION: Scenario 3 - Negotiation History and Logs */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
        <div className="flex justify-between items-center pb-4 border-b border-slate-50">
          <div className="flex items-center space-x-2">
            <Clock className="h-5 w-5 text-indigo-500 shrink-0" />
            <div>
              <h3 className="font-semibold text-slate-900 text-sm md:text-base">AI-Generated Negotiation History</h3>
              <p className="text-slate-400 text-xxs">Review previous communications, delivery states, and lender counter-responses.</p>
            </div>
          </div>
          <button 
            onClick={onRefreshHistory}
            className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer transition-all"
            title="Refresh logs"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>

        {history.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs">
            No previously archived negotiation documents or letter logs found. Generate a statement to write your first log.
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((log) => (
              <div 
                key={log.id}
                className="p-4 bg-slate-50 hover:bg-slate-50/80 border border-slate-200/50 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs transition-colors"
              >
                <div className="space-y-1 flex-1">
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex px-1.5 py-0.5 rounded text-xxs font-bold uppercase ${
                      log.documentType === 'email' ? 'bg-indigo-50 text-indigo-600' : 'bg-emerald-50 text-emerald-600'
                    }`}>
                      {log.documentType}
                    </span>
                    <h5 className="font-semibold text-slate-800">{log.lenderName}</h5>
                    <span className="text-xxs text-slate-400">&bull; {new Date(log.date).toLocaleDateString()}</span>
                  </div>
                  <p className="text-slate-600 text-xxs line-clamp-1 italic font-medium">"{log.subject}"</p>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="flex flex-col md:items-end gap-1">
                    <span className="text-slate-400 text-xxs">Delivery status</span>
                    <select
                      value={log.status}
                      onChange={(e) => onUpdateLogStatus(log.id, e.target.value)}
                      className="py-1 px-2 border border-slate-200 bg-white rounded-lg focus:outline-none text-xxs font-semibold"
                    >
                      <option value="draft">Draft Ready</option>
                      <option value="sent">Sent to Lender</option>
                      <option value="accepted">Accepted terms</option>
                      <option value="declined">Declined offer</option>
                      <option value="countered">Lender countered</option>
                    </select>
                  </div>
                  
                  <button
                    onClick={() => handleCopyToClipboard(log.content)}
                    className="p-1.5 hover:bg-slate-200/80 rounded-lg text-slate-500 cursor-pointer"
                    title="Copy full content"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
