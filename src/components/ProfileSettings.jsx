import React, { useState } from 'react';
import { 
  User, 
  PiggyBank, 
  DollarSign, 
  ShieldAlert, 
  CheckCircle,
  HelpCircle,
  Sparkles,
  Info
} from 'lucide-react';

export default function ProfileSettings({ user, onUpdateProfile }) {
  const [monthlyIncome, setMonthlyIncome] = useState(String(user.monthlyIncome));
  const [necessaryExpenses, setNecessaryExpenses] = useState(String(user.necessaryExpenses));
  const [otherObligations, setOtherObligations] = useState(String(user.otherObligations));

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);

    try {
      await onUpdateProfile({
        monthlyIncome: Number(monthlyIncome) || 0,
        necessaryExpenses: Number(necessaryExpenses) || 0,
        otherObligations: Number(otherObligations) || 0,
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update financial profile parameters');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center space-x-2">
          <User className="h-5.5 w-5.5 text-emerald-500" />
          <span>Financial Profile Settings</span>
        </h2>
        <p className="text-slate-500 text-xs mt-0.5">
          Modify your continuous financial situation coordinates to adjust how the AI evaluates debt health.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 lg:col-span-7">
          <h3 className="font-semibold text-slate-900 text-sm md:text-base flex items-center space-x-2 border-b border-slate-50 pb-4 mb-6">
            <PiggyBank className="h-5 w-5 text-emerald-500" />
            <span>Monthly Cash Flow Parameters</span>
          </h3>

          <form onSubmit={handleSubmit} className="space-y-6">
            {success && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
                <span>Financial coordinates updated successfully!</span>
              </div>
            )}

            {error && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center space-x-2">
                <ShieldAlert className="h-5 w-5 text-rose-500 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600">Total Monthly Take-Home Income</label>
              <p className="text-xxs text-slate-400 mt-0.5">Your actual disposable earnings received per month after standard taxes.</p>
              <div className="relative mt-2">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 font-semibold text-xs">$</span>
                <input
                  type="number"
                  required
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(e.target.value)}
                  className="block w-full pl-7 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-600">Necessary Living Expenses</label>
                <p className="text-xxs text-slate-400 mt-0.5">Rent/Mortgage, food, necessary transport, child bills.</p>
                <div className="relative mt-2">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 font-semibold text-xs">$</span>
                  <input
                    type="number"
                    required
                    value={necessaryExpenses}
                    onChange={(e) => setNecessaryExpenses(e.target.value)}
                    className="block w-full pl-7 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">Other Non-Credit Obligations</label>
                <p className="text-xxs text-slate-400 mt-0.5">Insurance, mandatory subscriptions, or child support.</p>
                <div className="relative mt-2">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 font-semibold text-xs">$</span>
                  <input
                    type="number"
                    required
                    value={otherObligations}
                    onChange={(e) => setOtherObligations(e.target.value)}
                    className="block w-full pl-7 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
              <span className="text-xxs text-slate-400 flex items-center space-x-1">
                <Info className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span>Adjusting variables recreates dynamic surplus levels.</span>
              </span>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm cursor-pointer transition-colors disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Financial Parameters'}
              </button>
            </div>
          </form>
        </div>

        {/* Informative explanation */}
        <div className="space-y-6 lg:col-span-5">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
            <h4 className="font-bold text-slate-900 text-sm flex items-center space-x-1.5">
              <HelpCircle className="h-4.5 w-4.5 text-indigo-500 shrink-0" />
              <span>How calculations are structured</span>
            </h4>
            <div className="text-slate-600 text-xs leading-relaxed space-y-3">
              <p>
                <strong>1. Disposable Income Surplus</strong>: Surplus is calculated by subtracting your Necessary Expenses and Other Obligations from your Income, minus any active debt EMIs. 
              </p>
              <p className="p-2.5 bg-slate-50 border border-slate-100 rounded-lg text-xxs font-mono text-slate-600">
                Surplus = Income - Expenses - Obligations - EMIs
              </p>
              <p>
                <strong>2. Debt Stress Index</strong>: Evaluated out of 100 based on overall overdue times, interest rates, total obligation volumes, and whether you run a monthly budget deficit.
              </p>
              <p>
                <strong>3. Compliance Chance</strong>: Lenders usually accept 40-55% lump sum negotiations when overdue times surpass 90 days. We analyze individual bank timelines to predict resolution odds.
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-100 rounded-2xl p-6 space-y-2">
            <h4 className="font-bold text-indigo-900 text-sm flex items-center space-x-1">
              <Sparkles className="h-4.5 w-4.5 text-indigo-600" />
              <span>Platform Compliance Notice</span>
            </h4>
            <p className="text-indigo-800 text-xs leading-relaxed">
              ResilientDebt matches standard regulatory limits. All debt settlement estimations comply with consumer hardship guidelines and federal laws, offering clear, secure recovery trajectories.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
