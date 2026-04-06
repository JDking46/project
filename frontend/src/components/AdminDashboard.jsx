import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LogOut, Settings, Save, IndianRupee } from 'lucide-react';
import * as api from '../api';

export default function AdminDashboard({ user, onLogout }) {
  const [settings, setSettings] = useState({
    gpay: '',
    upi: '',
    bank_account: '',
    ifsc: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.fetchSystemSettings().then(data => {
      setSettings(data);
      setLoading(false);
    }).catch(console.error);
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateSystemSettings(settings);
      alert('System payment settings updated successfully!');
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <nav className="nav-container">
        <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <IndianRupee size={24} color="var(--primary-gold)" /> CashBee Admin
        </div>
        <div className="nav-links">
          <span className="nav-item">Welcome, Administrator {user.username}</span>
        </div>
        <div>
          <button onClick={onLogout} className="btn btn-outline" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </nav>

      <div className="section" style={{ minHeight: '80vh', paddingTop: '4rem', display: 'flex', justifyContent: 'center' }}>
        <motion.div 
          className="glass-panel" 
          style={{ maxWidth: '600px', width: '100%', padding: '2rem' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
            <Settings size={32} color="var(--primary-gold)" />
            <h2 className="section-title" style={{ fontSize: '1.8rem', margin: 0 }}>Global Payment Configuration</h2>
          </div>
          
          <p className="text-muted" style={{ marginBottom: '2rem' }}>
            Configure the destination accounts where customers will transfer their EMI payments. All changes are globally live instantly.
          </p>

          {loading ? (
            <p>Loading current settings...</p>
          ) : (
            <form onSubmit={handleSave}>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Admin GPay Number</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={settings.gpay} 
                  onChange={e => setSettings({...settings, gpay: e.target.value})} 
                  required 
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Admin UPI ID</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={settings.upi} 
                  onChange={e => setSettings({...settings, upi: e.target.value})} 
                  required 
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Corporate Bank Account Number</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={settings.bank_account} 
                  onChange={e => setSettings({...settings, bank_account: e.target.value})} 
                  required 
                />
              </div>

              <div style={{ marginBottom: '2rem' }}>
                <label style={{ display: 'block', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Bank IFSC Code</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={settings.ifsc} 
                  onChange={e => setSettings({...settings, ifsc: e.target.value})} 
                  required 
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem' }} disabled={saving}>
                <Save size={20} /> {saving ? 'Saving Globally...' : 'Update Global Settings'}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </>
  );
}
