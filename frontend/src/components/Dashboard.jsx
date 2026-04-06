import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Calendar, IndianRupee, ArrowUpRight, Search, Landmark, Smartphone, X } from 'lucide-react';
import * as api from '../api';

export default function Dashboard({ user, onLogout }) {
  const [dashboardData, setDashboardData] = useState(null);
  const [eligibilityData, setEligibilityData] = useState(null);
  const [adminSettings, setAdminSettings] = useState(null);
  
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState(50000);
  const [tenure, setTenure] = useState(12);
  const [payoutMethod, setPayoutMethod] = useState('bank');
  const [accountDetails, setAccountDetails] = useState('');
  const [loadingAction, setLoadingAction] = useState(false);

  // Payment Modal States
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payAmount, setPayAmount] = useState('');

  useEffect(() => {
    loadDashboard();
    api.fetchSystemSettings().then(setAdminSettings).catch(console.error);
  }, [user]);

  const loadDashboard = () => {
    api.fetchLoanDashboard(user.username)
      .then(setDashboardData)
      .catch(console.error);
  };

  const handleCheckEligibility = async () => {
    setLoadingAction(true);
    try {
      const res = await api.checkEligibility(user.username);
      setEligibilityData(res);
      setStep(2);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAction(false);
    }
  };

  const handleApplyLoan = async (e) => {
    e.preventDefault();
    if (!accountDetails) return alert('Enter account details first!');
    
    setLoadingAction(true);
    try {
      await api.applyLoan({
        username: user.username,
        amount: parseFloat(amount),
        tenure: parseInt(tenure),
        payout_method: payoutMethod,
        account_details: accountDetails
      });
      await loadDashboard();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoadingAction(false);
    }
  };

  const handleMakePayment = async (e) => {
    e.preventDefault();
    if (!payAmount || parseFloat(payAmount) < 1) {
      return alert('Enter a valid amount of at least ₹1');
    }
    
    setLoadingAction(true);
    try {
      await api.makeRepayment({
        username: user.username,
        amount: parseFloat(payAmount)
      });
      setPayModalOpen(false);
      setPayAmount('');
      await loadDashboard();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoadingAction(false);
    }
  };

  if (!dashboardData) return <div style={{ padding: '4rem', textAlign: 'center' }}>Loading your secure vault...</div>;

  // 1) NO ACTIVE LOAN FLOW
  if (dashboardData.active_loan === false) {
    return (
      <>
        <nav className="nav-container">
          <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <IndianRupee size={24} color="var(--primary-gold)" /> CashBee
          </div>
          <div>
            <button onClick={onLogout} className="btn btn-outline" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               <LogOut size={16} /> Logout
            </button>
          </div>
        </nav>

        <div className="section" style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <AnimatePresence mode="wait">
            
            {step === 1 && (
              <motion.div 
                key="step1"
                className="glass-panel" style={{ maxWidth: '500px', width: '100%', textAlign: 'center' }}
                initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }}
              >
                <Search size={48} color="var(--primary-gold)" style={{ marginBottom: '1rem' }} />
                <h2 className="section-title" style={{ fontSize: '1.8rem', marginBottom: '1rem' }}>Get Instant Cash Today</h2>
                <p className="text-muted" style={{ marginBottom: '2rem' }}>Welcome, {user.username}. Check how much you can borrow instantly. No credit score impact.</p>
                <button onClick={handleCheckEligibility} className="btn btn-primary" style={{ width: '100%', fontSize: '1.1rem', padding: '1rem' }}>
                  {loadingAction ? 'Analyzing Profile...' : 'Check Available Limit'}
                </button>
              </motion.div>
            )}

            {step === 2 && eligibilityData && (
              <motion.div 
                key="step2"
                className="glass-panel" style={{ maxWidth: '600px', width: '100%' }}
                initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
              >
                <h2 className="section-title" style={{ fontSize: '1.5rem', marginBottom: '0.5rem', textAlign: 'center' }}>Congratulations!</h2>
                <p className="text-muted" style={{ textAlign: 'center', marginBottom: '2rem' }}>You are eligible for up to <span style={{ color: 'var(--primary-gold)', fontWeight: 'bold' }}>₹{eligibilityData.max_eligible_amount.toLocaleString()}</span></p>
                
                <form onSubmit={handleApplyLoan}>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Loan Amount: ₹{amount}</label>
                    <input 
                      type="range" 
                      min="5000" max={eligibilityData.max_eligible_amount} step="5000"
                      value={amount} onChange={e => setAmount(e.target.value)} 
                      style={{ width: '100%' }}
                    />
                  </div>
                  
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Tenure (Months): {tenure}</label>
                    <input 
                      type="range" 
                      min="3" max="24" step="1"
                      value={tenure} onChange={e => setTenure(e.target.value)} 
                      style={{ width: '100%' }}
                    />
                  </div>

                  <div style={{ background: 'rgba(212, 175, 55, 0.1)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Estimated Monthly EMI:</span>
                    <strong style={{ color: 'var(--primary-gold)' }}>₹{Math.round((amount * (1 + (0.015 * tenure))) / tenure).toLocaleString()}</strong>
                  </div>

                  <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Where should we send the money?</h3>
                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                    <button 
                      type="button" 
                      className={`btn ${payoutMethod === 'bank' ? 'btn-primary' : 'btn-outline'}`} 
                      style={{ flex: 1, padding: '0.5rem' }}
                      onClick={() => setPayoutMethod('bank')}
                    >
                      <Landmark size={18} style={{ marginRight: '0.5rem' }}/> Bank Account
                    </button>
                    <button 
                      type="button" 
                      className={`btn ${payoutMethod === 'gpay' ? 'btn-primary' : 'btn-outline'}`} 
                      style={{ flex: 1, padding: '0.5rem' }}
                      onClick={() => setPayoutMethod('gpay')}
                    >
                      <Smartphone size={18} style={{ marginRight: '0.5rem' }}/> GPay / UPI
                    </button>
                  </div>

                  <div style={{ marginBottom: '2rem' }}>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder={payoutMethod === 'bank' ? 'Enter Account Number' : 'Enter UPI ID / GPay Number'}
                      value={accountDetails}
                      onChange={e => setAccountDetails(e.target.value)}
                      required 
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }} disabled={loadingAction}>
                    {loadingAction ? 'Processing Disbursement...' : 'Credit to my Account'}
                  </button>

                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </>
    );
  }

  // 2) ACTIVE LOAN FLOW
  return (
    <>
      <nav className="nav-container">
        <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <IndianRupee size={24} color="var(--primary-gold)" /> CashBee
        </div>
        <div className="nav-links">
          <span className="nav-item">Welcome, {user.username}</span>
        </div>
        <div>
          <button onClick={onLogout} className="btn btn-outline" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </nav>

      {/* Payment Modal */}
      <AnimatePresence>
        {payModalOpen && (
          <div className="modal-overlay">
            <motion.div 
              className="modal-content glass-panel"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <button className="modal-close" onClick={() => setPayModalOpen(false)}><X size={24} color="var(--text-muted)" /></button>
              <h2 className="section-title" style={{ fontSize: '1.5rem', marginBottom: '1.5rem', textAlign: 'center' }}>
                Make a Repayment
              </h2>
              
              <div style={{ background: 'rgba(0,0,0,0.5)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                <p style={{ color: 'var(--primary-gold)', fontWeight: 'bold', marginBottom: '0.5rem' }}>Transfer Funds exactly to Admin routing:</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}><span>GPay Number:</span> <strong style={{ color: 'var(--text-main)'}}>{adminSettings?.gpay || 'Not Set'}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}><span>UPI ID:</span> <strong style={{ color: 'var(--text-main)'}}>{adminSettings?.upi || 'Not Set'}</strong></div>
                <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '0.5rem 0' }}/>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}><span>Bank Account:</span> <strong style={{ color: 'var(--text-main)'}}>{adminSettings?.bank_account || 'Not Set'}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>IFSC Code:</span> <strong style={{ color: 'var(--text-main)'}}>{adminSettings?.ifsc || 'Not Set'}</strong></div>
              </div>

              <form onSubmit={handleMakePayment}>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Enter Amount Transferred (₹)</label>
                  <input 
                    type="number" 
                    className="modal-input" 
                    placeholder="e.g. 1000" 
                    min="1"
                    value={payAmount} 
                    onChange={e => setPayAmount(e.target.value)} 
                    required 
                  />
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>You can pay any amount, even ₹1</p>
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.8rem' }} disabled={loadingAction}>
                  {loadingAction ? 'Processing...' : 'Confirm System Payment'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="section" style={{ minHeight: '80vh', paddingTop: '4rem' }}>
        <div className="section-header" style={{ marginBottom: '2rem', textAlign: 'left' }}>
          <h2 className="section-title" style={{ fontSize: '2rem' }}>Active Loan Request</h2>
          <p className="section-subtitle">Manage your EMIs and outstanding balances securely.</p>
        </div>

        <div className="features-grid" style={{ marginBottom: '3rem' }}>
          {/* Outstanding Balance */}
          <motion.div className="card" style={{ background: 'rgba(212, 175, 55, 0.05)' }}>
            <h3 style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Outstanding Repayable Balance</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary-gold)', margin: '0.5rem 0' }}>₹{dashboardData.outstanding_balance.toLocaleString()}</p>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Total Approved: ₹{dashboardData.total_approved.toLocaleString()}</p>
          </motion.div>

          {/* Next EMI */}
          <motion.div className="card">
            <h3 style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Next EMI Due</h3>
            <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0' }}>₹{dashboardData.next_emi_amount.toLocaleString()}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--danger)', fontWeight: 'bold' }}>
              <Calendar size={18} /> Due By: {dashboardData.next_emi_date}
            </div>
            <button className="btn btn-primary" onClick={() => setPayModalOpen(true)} style={{ width: '100%', marginTop: '1rem', padding: '0.5rem' }}>Make a Payment</button>
          </motion.div>

          {/* Loan Details */}
          <motion.div className="card">
            <h3 style={{ color: 'var(--text-muted)', fontSize: '1rem', marginBottom: '1rem' }}>Loan Settings</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Interest Rate</span>
              <span>{dashboardData.interest_rate}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Total Tenure</span>
              <span>{dashboardData.tenure_months} Months</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Payout Target</span>
              <span style={{ color: 'var(--success)' }}>{dashboardData.account_details}</span>
            </div>
          </motion.div>
        </div>

        {/* Repayments History */}
        <h3 className="section-title" style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Recent Repayments</h3>
        <div style={{ background: 'var(--panel-bg)', borderRadius: '16px', border: '1px solid var(--border-color)', padding: '1rem' }}>
          {dashboardData.recent_repayments.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>No repayments made yet. Your first EMI is scheduled shortly.</p>
          ) : (
            dashboardData.recent_repayments.map((txn, index) => (
              <div key={txn.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderBottom: index < dashboardData.recent_repayments.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ background: 'rgba(52, 211, 153, 0.1)', color: 'var(--success)', padding: '0.5rem', borderRadius: '50%' }}>
                    <ArrowUpRight size={20} />
                  </div>
                  <div>
                    <p style={{ fontWeight: 'bold' }}>EMI Paid - {txn.method}</p>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{txn.date}</p>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontWeight: 'bold', color: 'var(--success)' }}>₹{txn.amount.toLocaleString()}</p>
                  <div style={{ fontSize: '0.8rem', background: 'rgba(52, 211, 153, 0.2)', color: 'var(--success)', display: 'inline-block', padding: '0.2rem 0.5rem', borderRadius: '4px', marginTop: '0.25rem' }}>✓ {txn.status}</div>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </>
  );
}
