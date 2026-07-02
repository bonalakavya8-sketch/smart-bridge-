import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Save, 
  X, 
  Building, 
  Coins, 
  Percent, 
  AlertTriangle, 
  Clock, 
  CheckCircle,
  FileCheck2,
  ListRestart
} from 'lucide-react';
import { motion } from 'motion/react';

export default function LoanManager({ loans, onAddLoan, onUpdateLoan, onDeleteLoan }) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Add Form State
  const [lenderName, setLenderName] = useState('');
  const [originalAmount, setOriginalAmount] = useState('');
  const [outstandingBalance, setOutstandingBalance] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [monthlyEMI, setMonthlyEMI] = useState('');
  const [overdueMonths, setOverdueMonths] = useState('');

  // Edit Form State
  const [editLender, setEditLender] = useState('');
  const [editOutstanding, setEditOutstanding] = useState('');
  const [editEMI, setEditEMI] = useState('');
  const [editInterest, setEditInterest] = useState('');
  const [editOverdue, setEditOverdue] = useState('');
  const [editStatus, setEditStatus] = useState('active');
  const [editNotes, setEditNotes] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!lenderName || !originalAmount || !outstandingBalance) {
      setError('Please fill in Lender Name, Original Amount, and Outstanding Balance.');
      setLoading(false);
      return;
    }

    try {
      await onAddLoan({
        lenderName,
        originalAmount: Number(originalAmount),
        outstandingBalance: Number(outstandingBalance),
        interestRate: Number(interestRate) || 0,
        monthlyEMI: Number(monthlyEMI) || 0,
        overdueMonths: Number(overdueMonths) || 0,
        status: 'active',
      });

      // Reset
      setLenderName('');
      setOriginalAmount('');
      setOutstandingBalance('');
      setInterestRate('');
      setMonthlyEMI('');
      setOverdueMonths('');
      setIsAdding(false);
    } catch (err) {
      setError(err.message || 'Failed to register new loan account');
    } finally {
      setLoading(false);
    }
  };

  const startEditing = (loan) => {
    setEditingId(loan.id);
    setEditLender(loan.lenderName);
    setEditOutstanding(String(loan.outstandingBalance));
    setEditEMI(String(loan.monthlyEMI));
    setEditInterest(String(loan.interestRate));
    setEditOverdue(String(loan.overdueMonths));
    setEditStatus(loan.status);
    setEditNotes(loan.notes || '');
  };

  const handleEditSave = async (loanId) => {
    setError(null);
    setLoading(true);

    try {
      await onUpdateLoan(loanId, {
        lenderName: editLender,
        outstandingBalance: Number(editOutstanding),
        monthlyEMI: Number(editEMI),
        interestRate: Number(editInterest),
        overdueMonths: Number(editOverdue),
        status: editStatus,
        notes: editNotes,
      });
      setEditingId(null);
    } catch (err) {
      setError(err.message || 'Failed to update loan details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <Building className="h-5.5 w-5.5 text-emerald-500" />
            <span>Manage Multiple Loan Accounts</span>
          </h2>
          <p className="text-slate-500 text-xs mt-0.5">
            Declare your current financial obligations below to calculate custom debt relief parameters.
          </p>
        </div>
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center space-x-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Account</span>
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
          <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Add Loan Form Panel */}
      {isAdding && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
        >
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-semibold text-slate-900 text-sm md:text-base flex items-center space-x-2">
              <Plus className="h-5 w-5 text-emerald-500" />
              <span>Register New Credit Facility</span>
            </h3>
            <button 
              onClick={() => setIsAdding(false)}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleAddSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-medium text-slate-600">Lender / Institution Name</label>
                <input
                  type="text"
                  required
                  value={lenderName}
                  onChange={(e) => setLenderName(e.target.value)}
                  placeholder="e.g. Chase Credit Card"
                  className="mt-1 block w-full px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Original Disbursed Amount</label>
                <div className="relative mt-1">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-xs font-semibold">$</span>
                  <input
                    type="number"
                    required
                    value={originalAmount}
                    onChange={(e) => setOriginalAmount(e.target.value)}
                    placeholder="10000"
                    className="block w-full pl-7 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Current Outstanding Balance</label>
                <div className="relative mt-1">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-xs font-semibold">$</span>
                  <input
                    type="number"
                    required
                    value={outstandingBalance}
                    onChange={(e) => setOutstandingBalance(e.target.value)}
                    placeholder="8450"
                    className="block w-full pl-7 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
              <div>
                <label className="block text-xs font-medium text-slate-600">Annual Interest Rate (APR %)</label>
                <div className="relative mt-1">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-xs font-semibold">%</span>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={interestRate}
                    onChange={(e) => setInterestRate(e.target.value)}
                    placeholder="18.5"
                    className="block w-full pl-7 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Contracted Monthly EMI</label>
                <div className="relative mt-1">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-xs font-semibold">$</span>
                  <input
                    type="number"
                    required
                    value={monthlyEMI}
                    onChange={(e) => setMonthlyEMI(e.target.value)}
                    placeholder="240"
                    className="block w-full pl-7 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600">Overdue Duration (Months)</label>
                <div className="relative mt-1">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-xs"><Clock className="h-4.5 w-4.5" /></span>
                  <input
                    type="number"
                    required
                    value={overdueMonths}
                    onChange={(e) => setOverdueMonths(e.target.value)}
                    placeholder="0"
                    className="block w-full pl-8 pr-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {loading ? 'Creating...' : 'Register Account'}
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      )}

      {/* Loans Inventory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {loans.map((loan) => {
          const isEditing = editingId === loan.id;

          return (
            <div 
              key={loan.id} 
              className={`bg-white rounded-2xl border transition-all duration-150 p-6 flex flex-col justify-between ${
                isEditing ? 'border-indigo-500 shadow-md ring-1 ring-indigo-500' : 'border-slate-100 shadow-sm hover:border-slate-200'
              }`}
            >
              {/* Header inside Card */}
              <div className="flex justify-between items-start border-b border-slate-50 pb-4">
                <div className="flex items-center space-x-3">
                  <div className={`p-2.5 rounded-xl ${
                    loan.status === 'settled' || loan.status === 'paid_off' 
                      ? 'bg-emerald-50 text-emerald-600' 
                      : loan.status === 'negotiating'
                      ? 'bg-amber-50 text-amber-600'
                      : 'bg-slate-50 text-slate-600'
                  }`}>
                    {loan.status === 'settled' || loan.status === 'paid_off' ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : (
                      <Building className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editLender}
                        onChange={(e) => setEditLender(e.target.value)}
                        className="font-semibold text-slate-800 text-sm border-b border-slate-200 focus:outline-none focus:border-indigo-500"
                      />
                    ) : (
                      <h4 className="font-bold text-slate-900 text-sm md:text-base">{loan.lenderName}</h4>
                    )}
                    <span className="text-xxs text-slate-400 font-semibold uppercase tracking-wider block mt-0.5">
                      Status: <span className="text-emerald-600 font-bold">{loan.status.toUpperCase()}</span>
                    </span>
                  </div>
                </div>

                {/* Edit Controls */}
                <div className="flex items-center space-x-1.5 text-slate-400">
                  {isEditing ? (
                    <>
                      <button
                        onClick={() => handleEditSave(loan.id)}
                        className="p-1 text-emerald-600 hover:bg-emerald-50 rounded-lg cursor-pointer"
                        title="Save Changes"
                      >
                        <Save className="h-4.5 w-4.5" />
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="p-1 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                        title="Cancel"
                      >
                        <X className="h-4.5 w-4.5" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => startEditing(loan)}
                        className="p-1.5 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                        title="Edit Account Details"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete the account for ${loan.lenderName}?`)) {
                            onDeleteLoan(loan.id);
                          }
                        }}
                        className="p-1.5 hover:text-rose-600 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                        title="Delete Account"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Central Parameters */}
              <div className="grid grid-cols-2 gap-4 my-5 text-xs text-slate-600">
                <div className="p-3 bg-slate-50/50 rounded-xl border border-slate-100">
                  <span className="text-xxs text-slate-400 font-medium uppercase tracking-wider block">Outstanding Balance</span>
                  {isEditing ? (
                    <div className="relative mt-1">
                      <span className="absolute inset-y-0 left-0 pl-1.5 flex items-center text-slate-400">$</span>
                      <input
                        type="number"
                        value={editOutstanding}
                        onChange={(e) => setEditOutstanding(e.target.value)}
                        className="w-full pl-4 pr-1 py-0.5 border border-slate-200 rounded text-xs focus:outline-none"
                      />
                    </div>
                  ) : (
                    <span className="text-base font-extrabold text-slate-800">${loan.outstandingBalance.toLocaleString()}</span>
                  )}
                </div>

                <div className="p-3 bg-slate-50/50 rounded-xl border border-slate-100">
                  <span className="text-xxs text-slate-400 font-medium uppercase tracking-wider block">Contracted Monthly EMI</span>
                  {isEditing ? (
                    <div className="relative mt-1">
                      <span className="absolute inset-y-0 left-0 pl-1.5 flex items-center text-slate-400">$</span>
                      <input
                        type="number"
                        value={editEMI}
                        onChange={(e) => setEditEMI(e.target.value)}
                        className="w-full pl-4 pr-1 py-0.5 border border-slate-200 rounded text-xs focus:outline-none"
                      />
                    </div>
                  ) : (
                    <span className="text-base font-extrabold text-slate-800">${loan.monthlyEMI}/mo</span>
                  )}
                </div>

                <div className="p-3 bg-slate-50/50 rounded-xl border border-slate-100">
                  <span className="text-xxs text-slate-400 font-medium uppercase tracking-wider block">Interest APR</span>
                  {isEditing ? (
                    <div className="relative mt-1">
                      <span className="absolute inset-y-0 left-0 pl-1.5 flex items-center text-slate-400">%</span>
                      <input
                        type="number"
                        step="0.01"
                        value={editInterest}
                        onChange={(e) => setEditInterest(e.target.value)}
                        className="w-full pl-4 pr-1 py-0.5 border border-slate-200 rounded text-xs focus:outline-none"
                      />
                    </div>
                  ) : (
                    <span className="text-sm font-bold text-slate-800">{loan.interestRate}%</span>
                  )}
                </div>

                <div className="p-3 bg-slate-50/50 rounded-xl border border-slate-100">
                  <span className="text-xxs text-slate-400 font-medium uppercase tracking-wider block">Delinquency (Months)</span>
                  {isEditing ? (
                    <input
                      type="number"
                      value={editOverdue}
                      onChange={(e) => setEditOverdue(e.target.value)}
                      className="w-full mt-1 border border-slate-200 rounded text-xs focus:outline-none py-0.5 px-1"
                    />
                  ) : (
                    <span className={`text-sm font-bold ${loan.overdueMonths > 0 ? 'text-rose-600' : 'text-slate-800'}`}>
                      {loan.overdueMonths} Months Overdue
                    </span>
                  )}
                </div>
              </div>

              {/* Extra Editing fields */}
              {isEditing && (
                <div className="space-y-3.5 mb-4 p-4 bg-slate-50 border border-slate-100 rounded-xl">
                  <div>
                    <label className="block text-xxs font-semibold uppercase text-slate-400">Account status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="mt-1 block w-full py-1.5 px-3 border border-slate-200 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                    >
                      <option value="active">Active Delinquency</option>
                      <option value="negotiating">Under AI Negotiation</option>
                      <option value="settled">Settlement Agreed</option>
                      <option value="paid_off">Account Settled & Paid Off</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xxs font-semibold uppercase text-slate-400">Negotiation Note (Historical reference)</label>
                    <textarea
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="e.g. Discussing a 50% lump-sum settlement with debt department on July 2..."
                      rows={2}
                      className="mt-1 block w-full py-1.5 px-3 border border-slate-200 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                    />
                  </div>
                </div>
              )}

              {/* Footer and summary notes */}
              {!isEditing && loan.notes && (
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 text-xxs text-slate-500 italic">
                  <strong>Notes:</strong> {loan.notes}
                </div>
              )}

              {/* Disbursed info footer */}
              <div className="flex items-center justify-between text-xxs text-slate-400 border-t border-slate-50 pt-3">
                <span>Original Facility Limit: <strong>${loan.originalAmount.toLocaleString()}</strong></span>
                <span>Created: {new Date(loan.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
