const API_URL = 'http://localhost:8000/api';

export const login = (data) => fetch(`${API_URL}/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
}).then(async res => {
  if (!res.ok) throw new Error((await res.json()).detail || 'Login failed');
  return res.json();
});

export const register = (data) => fetch(`${API_URL}/register`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
}).then(async res => {
  if (!res.ok) throw new Error((await res.json()).detail || 'Registration failed');
  return res.json();
});

export const fetchSystemSettings = () => fetch(`${API_URL}/system-settings`).then(res => res.json());

export const updateSystemSettings = (data) => fetch(`${API_URL}/update-settings`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
}).then(res => res.json());

export const fetchLoanDashboard = (username) => fetch(`${API_URL}/loan-dashboard?username=${username}`).then(res => res.json());

export const checkEligibility = (username) => fetch(`${API_URL}/check-eligibility?username=${username}`).then(res => res.json());

export const applyLoan = (data) => fetch(`${API_URL}/apply-loan`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
}).then(async res => {
  if (!res.ok) throw new Error((await res.json()).detail || 'Loan application failed');
  return res.json();
});

export const makeRepayment = (data) => fetch(`${API_URL}/make-repayment`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
}).then(async res => {
  if (!res.ok) throw new Error((await res.json()).detail || 'Payment failed');
  return res.json();
});
