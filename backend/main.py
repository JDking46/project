from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime, timedelta

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class UserAuth(BaseModel):
    username: str
    password: str
    role: Optional[str] = "Customer"

class LoanApplication(BaseModel):
    username: str
    amount: float
    tenure: int
    payout_method: str
    account_details: str

class RepaymentModel(BaseModel):
    username: str
    amount: float

class AdminSettings(BaseModel):
    gpay: str
    upi: str
    bank_account: str
    ifsc: str

users_db = {} # username -> dict with password, role
user_loans: Dict[str, Any] = {} # username -> loan info

admin_payment_details = {
    "gpay": "Not Set",
    "upi": "Not Set",
    "bank_account": "Not Set",
    "ifsc": "Not Set"
}

@app.post("/api/register")
def register(user: UserAuth):
    if user.username in users_db:
        raise HTTPException(status_code=400, detail="User already exists")
    users_db[user.username] = {
        "password": user.password,
        "role": user.role
    }
    user_loans[user.username] = None 
    return {"message": "Success", "username": user.username, "role": user.role}

@app.post("/api/login")
def login(user: UserAuth):
    if user.username not in users_db or users_db[user.username]["password"] != user.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return {"message": "Success", "username": user.username, "role": users_db[user.username]["role"]}

@app.get("/api/system-settings")
def get_system_settings():
    return admin_payment_details

@app.post("/api/update-settings")
def update_settings(settings: AdminSettings):
    admin_payment_details["gpay"] = settings.gpay
    admin_payment_details["upi"] = settings.upi
    admin_payment_details["bank_account"] = settings.bank_account
    admin_payment_details["ifsc"] = settings.ifsc
    return {"message": "System Settings Updated Successfully"}

@app.get("/api/check-eligibility")
def check_eligibility(username: str):
    return {
        "max_eligible_amount": 150000,
        "interest_rate": 1.5
    }

@app.post("/api/apply-loan")
def apply_loan(application: LoanApplication):
    username = application.username
    if username not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    
    amount = application.amount
    tenure = application.tenure
    
    total_interest = amount * 0.015 * tenure
    total_repayable = amount + total_interest
    emi = total_repayable / tenure
    
    next_emi_date = (datetime.now() + timedelta(days=30)).strftime("%Y-%m-%d")
    
    user_loans[username] = {
        "active_loan": True,
        "total_approved": amount,
        "outstanding_balance": round(total_repayable, 2),
        "next_emi_amount": round(emi, 2),
        "next_emi_date": next_emi_date,
        "interest_rate": "1.5% per month",
        "tenure_months": tenure,
        "months_paid": 0,
        "payout_method": application.payout_method,
        "account_details": application.account_details,
        "recent_repayments": []
    }
    
    return {"message": "Loan Credited Successfully", "loan_status": user_loans[username]}

@app.get("/api/loan-dashboard")
def get_loan_dashboard(username: str):
    if username not in user_loans or user_loans[username] is None:
        return {"active_loan": False}
    return user_loans[username]

@app.post("/api/make-repayment")
def make_repayment(repayment: RepaymentModel):
    username = repayment.username
    amount = repayment.amount
    
    if username not in user_loans or user_loans[username] is None:
        raise HTTPException(status_code=400, detail="No active loan found")
    
    loan = user_loans[username]
    
    if amount <= 0:
        raise HTTPException(status_code=400, detail="Invalid payment amount")
        
    loan["outstanding_balance"] = round(max(0, loan["outstanding_balance"] - amount), 2)
    
    new_transaction = {
        "id": len(loan["recent_repayments"]) + 1,
        "date": datetime.now().strftime("%Y-%m-%d %H:%M"),
        "amount": amount,
        "status": "Paid",
        "method": "Direct Payment"
    }
    
    loan["recent_repayments"].insert(0, new_transaction)
    
    if loan["outstanding_balance"] == 0:
        loan["next_emi_amount"] = 0
        loan["next_emi_date"] = "Cleared"
        
    return {"message": "Repayment successful", "loan_status": loan}
