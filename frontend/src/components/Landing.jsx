import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Banknote, CalendarDays, ShieldCheck, FileText, Smartphone, CheckCircle, Calculator, Phone } from 'lucide-react';
import * as api from '../api';

export default function Landing({ onLogin }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Customer'); // Default for Registration
  
  const [error, setError] = useState(null);

  const openModal = (mode) => {
    setIsLogin(mode === 'login');
    setModalOpen(true);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      let res;
      if (isLogin) {
        // Login ignores the Dropdown, backend figures out role
        res = await api.login({ username, password });
      } else {
        res = await api.register({ username, password, role });
      }
      onLogin({ username: res.username, role: res.role });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <nav className="nav-container">
        <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Zap size={24} color="var(--primary-gold)" /> CashBee
        </div>
        <div className="nav-links">
          <a href="#how-it-works" className="nav-item">How it Works</a>
          <a href="#security" className="nav-item">Security</a>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => openModal('login')} className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>Login</button>
          <button onClick={() => openModal('signup')} className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>Apply Now</button>
        </div>
      </nav>

      {/* Auth Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="modal-overlay">
            <motion.div 
              className="modal-content glass-panel"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <button className="modal-close" onClick={() => setModalOpen(false)}>✕</button>
              <h2 className="section-title" style={{ fontSize: '2rem', marginBottom: '1.5rem', textAlign: 'center' }}>
                {isLogin ? 'Welcome Back' : 'Get Your Loan'}
              </h2>
              {error && <p style={{ color: 'var(--danger)', marginBottom: '1rem', textAlign: 'center' }}>{error}</p>}
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Phone / Username</label>
                  <input type="text" className="modal-input" placeholder="e.g. 9876543210" value={username} onChange={e => setUsername(e.target.value)} required />
                </div>
                
                <div style={{ marginBottom: isLogin ? '1.5rem' : '1rem' }}>
                  <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Password / Secure PIN</label>
                  <input type="password" className="modal-input" value={password} onChange={e => setPassword(e.target.value)} required />
                </div>

                {/* Only ask for Role during registration */}
                {!isLogin && (
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Register Account As</label>
                    <select className="modal-input" value={role} onChange={e => setRole(e.target.value)}>
                      <option value="Customer">Verified Customer</option>
                      <option value="Admin">Administrator</option>
                    </select>
                  </div>
                )}

                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: '1rem' }}>
                  {isLogin ? 'Login to Dashboard' : 'Start Application'}
                </button>
                <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  {isLogin ? "Need a loan? " : "Already applied? "}
                  <span style={{ color: 'var(--primary-gold)', cursor: 'pointer', fontWeight: 'bold' }} onClick={() => { setIsLogin(!isLogin); setError(null); }}>
                    {isLogin ? 'Apply Now' : 'Login'}
                  </span>
                </p>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <section className="hero">
        <motion.h1 
          className="hero-title"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Money when you need it.<br/><span style={{ color: "var(--text-main)"}}>Zero stress.</span>
        </motion.h1>
        <motion.p 
          className="hero-subtitle"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Get instant loans anytime, anywhere. Fast, secure, and hassle-free. Apply for loans from ₹5,000 to ₹2,00,000 with minimal documents.
        </motion.p>
        <motion.div 
          className="cta-group"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <button onClick={() => openModal('signup')} className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>👉 Apply Now</button>
        </motion.div>

        <motion.div 
          style={{ display: 'flex', gap: '2rem', marginTop: '4rem', flexWrap: 'wrap', justifyContent: 'center' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-gold)', fontWeight: 'bold' }}>
            <Zap size={20} /> Instant Approval
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-gold)', fontWeight: 'bold' }}>
            <Banknote size={20} /> Up to ₹2,00,000
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-gold)', fontWeight: 'bold' }}>
            <CalendarDays size={20} /> Flexible Repayment
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-gold)', fontWeight: 'bold' }}>
            <ShieldCheck size={20} /> 100% Secure
          </div>
        </motion.div>
      </section>

      <section id="how-it-works" className="section" style={{ background: 'var(--panel-bg)' }}>
        <div className="section-header">
          <h2 className="section-title">Apply in 3 Easy Steps</h2>
          <p className="section-subtitle">Fast cash. Smart choice. Apply. Approve. Receive.</p>
        </div>
        
        <div className="features-grid">
          <div className="card">
            <h3 className="card-title" style={{ color: 'var(--primary-gold)' }}>1. Fill Basic Details</h3>
            <p className="card-desc">Enter your required loan amount and basic personal information.</p>
          </div>
          <div className="card">
            <h3 className="card-title" style={{ color: 'var(--primary-gold)' }}>2. Upload Documents</h3>
            <p className="card-desc">Provide Aadhaar Card, PAN Card, Bank Statement, and a quick Selfie.</p>
          </div>
          <div className="card">
            <h3 className="card-title" style={{ color: 'var(--primary-gold)' }}>3. Instant Approval</h3>
            <p className="card-desc">Get approved within minutes and receive the cash directly to your bank account.</p>
          </div>
        </div>
        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
           <button onClick={() => openModal('signup')} className="btn btn-primary">👉 Start Application</button>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Loan Details & Features</h2>
        </div>
        <div className="features-grid">
          <motion.div className="card" whileHover={{ y: -5 }}>
            <div className="card-icon"><Calculator size={24} /></div>
            <h3 className="card-title">Low Interest Rate</h3>
            <p className="card-desc">Starting from just 1.5% per month inside your pocket.</p>
          </motion.div>
          <motion.div className="card" whileHover={{ y: -5 }}>
            <div className="card-icon"><CalendarDays size={24} /></div>
            <h3 className="card-title">Flexible Tenure</h3>
            <p className="card-desc">Choose a repayment tenure that suits you, from 3 to 24 months.</p>
          </motion.div>
          <motion.div className="card" whileHover={{ y: -5 }}>
            <div className="card-icon"><CheckCircle size={24} /></div>
            <h3 className="card-title">Why Choose Us</h3>
            <p className="card-desc">No hidden charges. Quick disbursal. Easy repayment. Trusted by thousands.</p>
          </motion.div>
        </div>
      </section>

      <section id="security" className="cta-section" style={{ background: "rgba(0,0,0,0.8)" }}>
        <h2 className="section-title">Your Data is सुरक्षित (Safe)</h2>
        <p className="section-subtitle" style={{ maxWidth: '600px', margin: '0 auto 2rem auto' }}>
          We use advanced military-grade encryption to protect your personal and financial information. 100% compliant with RBI guidelines.
        </p>
        <button onClick={() => openModal('signup')} className="btn btn-primary">Check EMI Capabilities</button>
      </section>

      <section className="section" style={{ textAlign: 'center' }}>
        <h2 className="section-title" style={{ marginBottom: '1.5rem' }}>Need Help?</h2>
        <p className="section-subtitle" style={{ marginBottom: '1.5rem' }}>Our support team is available 24/7</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-gold)' }}><FileText size={20}/> support@cashbee.com</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-gold)' }}><Phone size={20}/> +91 XXXXX XXXXX</div>
        </div>
      </section>

      <footer className="footer" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '2rem' }}>
        <p style={{ marginBottom: '1rem', fontSize: '0.8rem' }}>Terms: Loan approval is subject to eligibility. Interest rates may vary based on profile.</p>
        <p>© 2026 CashBee Instant Loans. All rights reserved.</p>
      </footer>
    </>
  );
}
