import React from 'react';
import { 
  TrendingUp, 
  AlertOctagon, 
  Activity, 
  DollarSign, 
  Coins, 
  CheckCircle, 
  Sparkles,
  Calendar,
  FileText,
  BadgeAlert
} from 'lucide-react';
import { motion } from 'motion/react';

export default function Dashboard({ user, loans, onNavigate }) {
  // Calculations
  const activeLoans = loans.filter(l => l.status === 'active' || l.status === 'negotiating');
  const settledLoans = loans.filter(l => l.status === 'settled' || l.status === 'paid_off');
  
  const totalOutstanding = loans.reduce((sum, l) => sum + l.outstandingBalance, 0);
  const activeOutstanding = activeLoans.reduce((sum, l) => sum + l.outstandingBalance, 0);
  const totalOriginal = loans.reduce((sum, l) => sum + l.originalAmount, 0);
  
  const combinedEMI = activeLoans.reduce((sum, l) => sum + l.monthlyEMI, 0);
  
  // Ratios
  const income = user.monthlyIncome || 1;
  const emiToIncome = ((combinedEMI / income) * 100).toFixed(1);
  const monthlySurplus = user.monthlyIncome - user.necessaryExpenses - user.otherObligations - combinedEMI;
  
  // Calculate Stress Index
  // Factors: EMI/Income ratio, overdue months, surplus amount
  const calculateStress = () => {
    let score = 0;
    
    // EMI Ratio part (max 40 pts)
    const emiRatio = (combinedEMI / income);
    score += Math.min(emiRatio * 100, 40);
    
    // Overdue months part (max 40 pts)
    const maxOverdue = Math.max(...loans.map(l => l.overdueMonths), 0);
    score += Math.min(maxOverdue * 8, 40);
    
    // Surplus part (max 20 pts)
    if (monthlySurplus < 0) {
      score += 20;
    } else if (monthlySurplus < 200) {
      score += 15;
    } else if (monthlySurplus < 500) {
      score += 10;
    } else {
      score += 2;
    }
    
    score = Math.min(Math.round(score), 100);
    
    let label = 'Low';
    let color = 'text-emerald-600 bg-emerald-50 border-emerald-100';
    let ringColor = 'stroke-emerald-500';
    
    if (score > 75) {
      label = 'Critical';
      color = 'text-rose-600 bg-rose-50 border-rose-100';
      ringColor = 'stroke-rose-500';
    } else if (score > 50) {
      label = 'High';
      color = 'text-amber-600 bg-amber-50 border-amber-100';
      ringColor = 'stroke-amber-500';
    } else if (score > 25) {
      label = 'Medium';
      color = 'text-yellow-600 bg-yellow-50 border-yellow-100';
      ringColor = 'stroke-yellow-500';
    }
    
    return { score, label, color, ringColor };
  };
  
  const stress = calculateStress();
  
  // Find overdue loan accounts
  const overdueLoans = loans.filter(l => l.overdueMonths > 0 && l.status !== 'paid_off');

  // SVG Chart Angles/Ratios
  const budgetSegments = [
    { name: 'Rent/Expenses', val: user.necessaryExpenses, color: 'bg-indigo-500', fill: '#6366f1' },
    { name: 'Other Debts', val: user.otherObligations, color: 'bg-blue-400', fill: '#60a5fa' },
    { name: 'Loan EMIs', val: combinedEMI, color: 'bg-emerald-500', fill: '#10b981' },
    { name: 'Remaining Cash', val: Math.max(0, monthlySurplus), color: 'bg-slate-200', fill: '#e2e8f0' },
  ];
  const totalBudget = budgetSegments.reduce((sum, s) => sum + s.val, 0) || 1;

  // Render donut chart sections
  let accumulatedPercent = 0;
  const donutSegments = budgetSegments.map(seg => {
    const percent = (seg.val / totalBudget) * 100;
    const startAngle = (accumulatedPercent / 100) * 360;
    accumulatedPercent += percent;
    return {
      ...seg,
      percent,
      startAngle,
    };
  });

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between bg-white p-6 rounded-2xl border border-slate-100 shadow-sm gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <span>Welcome, {user.name}</span>
            <Sparkles className="h-5 w-5 text-emerald-500 animate-pulse" />
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Track your financial stress, prioritize accounts, and leverage professional AI models to negotiate settlements.
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs text-slate-600 self-start md:self-auto shrink-0">
          <Calendar className="h-4 w-4 text-emerald-500" />
          <span>Active Period: <span className="font-semibold text-slate-800">July 2026</span></span>
        </div>
      </div>

      {/* Critical Action Overdue Alert Panel */}
      {overdueLoans.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-rose-50 border border-rose-200 rounded-2xl p-5 flex items-start space-x-4 shadow-sm"
        >
          <div className="p-3 bg-rose-100 rounded-xl text-rose-600 shrink-0">
            <AlertOctagon className="h-6 w-6" />
          </div>
          <div className="flex-1 space-y-1">
            <h3 className="font-semibold text-rose-900 text-sm md:text-base flex items-center space-x-1.5">
              <span>{overdueLoans.length} Loans Require Immediate AI Negotiation</span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-200 text-rose-800 animate-pulse">Overdue</span>
            </h3>
            <p className="text-rose-700 text-xs md:text-sm leading-relaxed">
              Lenders typically escalate to collection agencies after 90 days. Generative models recommend launching formal hardship-based 
              <strong> Lump Sum Settlement Requests</strong> immediately for overdue accounts to freeze penalty interest.
            </p>
            <div className="pt-3 flex flex-wrap gap-2.5">
              <button 
                onClick={() => onNavigate('negotiate')}
                className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors cursor-pointer flex items-center space-x-1"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Launch Letter Generator</span>
              </button>
              <button 
                onClick={() => onNavigate('loans')}
                className="px-3.5 py-1.5 bg-white hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                View Account Details
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Key Health Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Metric 1 */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Stress Index</span>
            <span className={`px-2 py-1 rounded-md text-xxs font-semibold border ${stress.color}`}>
              {stress.label}
            </span>
          </div>
          <div className="flex items-baseline space-x-2 mt-4">
            <span className="text-3xl font-extrabold text-slate-900">{stress.score}</span>
            <span className="text-xs text-slate-500">/ 100 pts</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
            <div 
              className={`h-full rounded-full ${
                stress.score > 75 ? 'bg-rose-500' : stress.score > 50 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${stress.score}%` }}
            ></div>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">EMI-to-Income Ratio</span>
            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-500">
              <Activity className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline space-x-1">
              <span className="text-3xl font-extrabold text-slate-900">{emiToIncome}%</span>
            </div>
            <p className="text-slate-500 text-xxs mt-1 truncate">
              {Number(emiToIncome) > 40 ? '⚠️ High risk (target < 35%)' : '✅ Sustainable balance'}
            </p>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Cash Surplus After Debt</span>
            <div className="p-2 bg-emerald-50 rounded-lg text-emerald-500">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className={`text-3xl font-extrabold ${monthlySurplus < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
              {monthlySurplus < 0 ? `-$${Math.abs(monthlySurplus)}` : `$${monthlySurplus}`}
            </span>
            <p className="text-slate-500 text-xxs mt-1">
              {monthlySurplus < 0 ? 'Monthly deficit (requires relief)' : 'Discretionary backup remaining'}
            </p>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Debt Balance</span>
            <div className="p-2 bg-blue-50 rounded-lg text-blue-500">
              <Coins className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-slate-900">${activeOutstanding.toLocaleString()}</span>
            <p className="text-slate-500 text-xxs mt-1">
              Across {activeLoans.length} active credit lines
            </p>
          </div>
        </div>
      </div>

      {/* Visual Analytics Bento Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* SVG Budget Allocation Donut Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-5 flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-slate-900 text-base flex items-center space-x-1.5">
              <span>Monthly Capital Allocation</span>
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">Budget allocation of take-home income including mandatory credit debt.</p>
          </div>

          <div className="flex flex-col items-center justify-center my-6 relative">
            <svg width="180" height="180" viewBox="0 0 180 180" className="transform -rotate-90">
              <circle cx="90" cy="90" r="70" fill="transparent" stroke="#f1f5f9" strokeWidth="22" />
              {donutSegments.map((seg, i) => {
                const radius = 70;
                const circumference = 2 * Math.PI * radius;
                const strokeDasharray = `${(seg.percent / 100) * circumference} ${circumference}`;
                const strokeDashoffset = -((seg.startAngle / 360) * circumference);
                
                return (
                  <circle
                    key={i}
                    cx="90"
                    cy="90"
                    r={radius}
                    fill="transparent"
                    stroke={seg.fill}
                    strokeWidth="22"
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-300"
                  />
                );
              })}
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-xxs uppercase tracking-wider font-semibold text-slate-400">Combined EMIs</span>
              <span className="text-lg font-extrabold text-slate-800">${combinedEMI}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-50">
            {budgetSegments.map((seg, i) => (
              <div key={i} className="flex items-center space-x-2 text-xs text-slate-600">
                <span className={`h-2.5 w-2.5 rounded-full ${seg.color} shrink-0`}></span>
                <span className="truncate">{seg.name}: <strong className="text-slate-800">${seg.val}</strong></span>
              </div>
            ))}
          </div>
        </div>

        {/* Portfolio Table & Loan Prioritization */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center">
              <h3 className="font-semibold text-slate-900 text-base">Debt Account Prioritization</h3>
              <button 
                onClick={() => onNavigate('loans')}
                className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold cursor-pointer"
              >
                Add / Edit Accounts
              </button>
            </div>
            <p className="text-slate-400 text-xs mt-0.5">Prioritized credit list analyzed based on APR, penalty costs, and recovery status.</p>
          </div>

          <div className="overflow-x-auto mt-6">
            {loans.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm">
                No active loans registered. Add accounts to initiate recovery analysis.
              </div>
            ) : (
              <table className="min-w-full divide-y divide-slate-100">
                <thead>
                  <tr className="text-left text-xxs font-semibold uppercase tracking-wider text-slate-400">
                    <th className="pb-3">Lender</th>
                    <th className="pb-3 text-right">Balance</th>
                    <th className="pb-3 text-right">APR</th>
                    <th className="pb-3 text-center">Status</th>
                    <th className="pb-3 text-right">EMI</th>
                    <th className="pb-3 text-center">Delinquency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-xs text-slate-700">
                  {loans.map((loan) => (
                    <tr key={loan.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 font-semibold text-slate-800">{loan.lenderName}</td>
                      <td className="py-3 text-right font-medium">${loan.outstandingBalance.toLocaleString()}</td>
                      <td className="py-3 text-right text-slate-500">{loan.interestRate}%</td>
                      <td className="py-3 text-center">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xxs font-semibold ${
                          loan.status === 'settled' || loan.status === 'paid_off' 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : loan.status === 'negotiating'
                            ? 'bg-amber-100 text-amber-800 animate-pulse'
                            : 'bg-slate-100 text-slate-800'
                        }`}>
                          {loan.status === 'settled' ? 'Settled' : loan.status === 'paid_off' ? 'Paid Off' : loan.status === 'negotiating' ? 'Negotiating' : 'Active'}
                        </span>
                      </td>
                      <td className="py-3 text-right text-slate-500">${loan.monthlyEMI}</td>
                      <td className="py-3 text-center">
                        {loan.overdueMonths > 0 ? (
                          <span className="inline-flex items-center space-x-1 text-rose-600 font-bold bg-rose-50 px-1.5 py-0.5 rounded text-xxs">
                            <BadgeAlert className="h-3.5 w-3.5 shrink-0" />
                            <span>{loan.overdueMonths}m</span>
                          </span>
                        ) : (
                          <span className="text-slate-400">Current</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-100 text-slate-500 text-xs leading-relaxed">
            <span className="font-semibold text-slate-700 block mb-1">💡 Professional Strategy Recommendation</span>
            Always prioritize negotiating high APR unsecured lines or those overdue beyond 3 months. When overdue duration exceeds 90 days, typical lenders are highly compliant with <strong>Lump Sum Settlement Offers of 45-55%</strong> as it saves costly collection litigation.
          </div>
        </div>
      </div>

      {/* Progress tracking Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recovery Journey progress */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-slate-900 text-base flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-emerald-500" />
              <span>Financial Recovery Journey</span>
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">Real-time tracker of overall settled obligations.</p>
          </div>

          <div className="space-y-4 my-6">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-500">Total Debt Resolved</span>
              <span className="text-slate-800">
                ${(totalOriginal - activeOutstanding).toLocaleString()} / ${totalOriginal.toLocaleString()}
              </span>
            </div>
            
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.max(0, Math.min(100, ((totalOriginal - activeOutstanding) / (totalOriginal || 1)) * 100))}%` }}
              ></div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-center bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div>
                <span className="block text-xxs text-slate-400 font-semibold uppercase tracking-wider">Settled & Closed</span>
                <span className="text-base font-extrabold text-slate-800">{settledLoans.length} Accounts</span>
              </div>
              <div>
                <span className="block text-xxs text-slate-400 font-semibold uppercase tracking-wider">Under Active Mediation</span>
                <span className="text-base font-extrabold text-slate-800">
                  {loans.filter(l => l.status === 'negotiating').length} Accounts
                </span>
              </div>
            </div>
          </div>

          <button 
            onClick={() => onNavigate('negotiate')}
            className="w-full text-center text-xs text-indigo-600 hover:text-indigo-700 font-semibold py-2 rounded-xl bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 transition-colors cursor-pointer"
          >
            Review AI Recommendations & Letters &rarr;
          </button>
        </div>

        {/* Real-time financial safety tip */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-semibold text-slate-900 text-base flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-indigo-500" />
              <span>Continuous Recovery Guidance</span>
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">AI-driven actions tailored to your current budget.</p>
          </div>

          <div className="my-5 space-y-3.5 text-xs text-slate-600 leading-relaxed">
            <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 flex items-start space-x-2">
              <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>
                <strong>Freeze Additional Credit</strong>: Do not apply for temporary short-term loans to pay overdue EMIs, as this compounding interest exacerbates overall stress scores.
              </span>
            </div>
            <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 flex items-start space-x-2">
              <CheckCircle className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
              <span>
                <strong>Redirect Surplus Capital</strong>: Your calculated surplus of <strong>${monthlySurplus < 0 ? 0 : monthlySurplus}</strong> should be allocated towards building a small settlement buffer rather than paying nominal interest fees.
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xxs font-semibold uppercase tracking-wider text-slate-400">
            <span>Powered by Gemini 3.5</span>
            <span className="text-emerald-500">Live Grounding Enabled</span>
          </div>
        </div>
      </div>
    </div>
  );
}
