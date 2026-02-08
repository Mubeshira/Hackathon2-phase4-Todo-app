from fastapi import APIRouter, HTTPException, status, Depends
from datetime import datetime, timedelta, timezone
from typing import Optional
import jwt
from passlib.context import CryptContext
from fastapi.security import HTTPBearer, OAuth2PasswordRequestForm
from sqlmodel import Session, select
from pydantic import BaseModel
import uuid
from uuid import UUID # <--- Isko zaroori add karein

from app.database import get_session
from app.models import User

# --- FIXED HASHING CONFIGURATION ---
pwd_context = CryptContext(
    schemes=["bcrypt"], 
    deprecated="auto"
)

SECRET_KEY = "your-secret-key" 
ALGORITHM = "HS256"

router = APIRouter()
security = HTTPBearer()

# --- SCHEMAS ---
class UserCreate(BaseModel):
    email: str
    password: str
    first_name: str
    last_name: str

# --- ROUTES ---

@router.post("/register")
async def register(user_data: UserCreate, session: Session = Depends(get_session)):
    email_clean = user_data.email.strip().lower()
    statement = select(User).where(User.email == email_clean)
    existing_user = session.exec(statement).first()
    
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    try:
        safe_password = user_data.password[:72]
        hashed_pwd = pwd_context.hash(safe_password)
        
        new_user = User(
            email=email_clean,
            password_hash=hashed_pwd, 
            first_name=user_data.first_name,
            last_name=user_data.last_name
        )
        
        session.add(new_user)
        session.commit()
        session.refresh(new_user)
        return {"message": "User created successfully", "user_id": str(new_user.id)}
    except Exception as e:
        session.rollback()
        print(f"Registration Error: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal Server Error during registration")

@router.post("/login")
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(), 
    session: Session = Depends(get_session)
):
    email_to_check = form_data.username.strip().lower()
    statement = select(User).where(User.email == email_to_check)
    user = session.exec(statement).first()
    
    if not user:
        print(f"Login Attempt Failed: User '{email_to_check}' not found.")
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not pwd_context.verify(form_data.password[:72], user.password_hash):
        print(f"Login Attempt Failed: Password mismatch for user '{email_to_check}'.")
        raise HTTPException(status_code=401, detail="Invalid email or password")

    expire = datetime.now(timezone.utc) + timedelta(minutes=60)
    # Ensure ID is a clean string for the token payload
    token_data = {"sub": str(user.id), "exp": expire} 
    token = jwt.encode(token_data, SECRET_KEY, algorithm=ALGORITHM)
    
    print(f"Login Successful: {email_to_check}")
    return {
        "access_token": token, 
        "token_type": "bearer", 
        "user": {"email": user.email, "id": str(user.id)}
    }

# --- IMPROVED DEPENDENCY ---
def get_current_user(credentials=Depends(security), session: Session = Depends(get_session)):
    try:
        token = credentials.credentials.strip()
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id_str: str = payload.get("sub")
        
        if user_id_str is None:
            raise HTTPException(status_code=401, detail="Invalid token payload")
        
        # --- FIX: ID conversion check ---
        # Pehle try karein ke ID ko UUID object mein convert karein
        try:
            target_id = UUID(user_id_str)
        except ValueError:
            target_id = user_id_str # Agar string hai toh string hi sahi

        # Query ko robust banayein
        user = session.get(User, target_id)
        
        if not user:
            # Aik aakhri koshish select statement ke sath
            statement = select(User).where(User.id == target_id)
            user = session.exec(statement).first()
        
        if not user:
            print(f"Auth Debug: User ID {user_id_str} not found in DB")
            raise HTTPException(status_code=401, detail="User not found")
            
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except Exception as e:
        print(f"Auth Error: {str(e)}") # Ab yahan .hex wala error nahi aana chahiye
        raise HTTPException(status_code=401, detail="Could not validate credentials")