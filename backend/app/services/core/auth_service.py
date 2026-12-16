from app.core.exceptions import ResourceNotFoundError, ValidationError, AuthenticationError
from sqlalchemy.orm import Session
from jose import jwt, JOSEError
from app.core.config import settings
from app.core.security import create_access_token, create_refresh_token
from app.repositories.user_repository import UserRepository
import os
import time
from datetime import datetime, timedelta, timezone
from jose import jwt, JOSEError
import uuid
from app.core.security import get_password_hash, verify_password
from app.repositories.user_repository import AuthRepository
from app.services.core.email_service import send_registration_verification_email, send_password_reset_email
from fastapi import BackgroundTasks

API_URL = "https://www.googleapis.com/oauth2/v3/userinfo?access_token="

CLIENT_ID = settings.GOOGLE_CLIENT_ID

class AuthService:
    def __init__(self, db: Session):
        self.db = db
        self.user_repo = UserRepository(db)
        self.auth_repo = AuthRepository()

    def create_verification_token(self, email: str) -> str:
        expire = datetime.now(timezone.utc) + timedelta(hours=24)
        to_encode = {"exp": expire, "sub": email, "type": "verification"}
        return jwt.encode(to_encode, settings.SECRET_KEY, algorithm="HS256")

    def create_password_reset_token(self, email: str) -> str:
        expire = datetime.now(timezone.utc) + timedelta(hours=1)
        to_encode = {"exp": expire, "sub": email, "type": "password_reset"}
        return jwt.encode(to_encode, settings.SECRET_KEY, algorithm="HS256")

    async def revoke_token(self,token:str):
        try:
            payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
            exp = payload.get("exp")
            now = int(time.time())
            ttl = exp - now
            if ttl > 0:
                await self.auth_repo.save_access_token(token, ttl)
        except:
            pass 

    def register(self, email: str, name: str, password: str, age: int | None = None, background_tasks: BackgroundTasks = None):
        if age is not None and age < 16:
            raise ValidationError("You must be at least 16 years old to register.")

        existing_user = self.user_repo.get_user_by_email(email)
        if existing_user:
            raise ValidationError("Email already registered")
        
        hashed_pw = get_password_hash(password)
        user_id = str(uuid.uuid4())
        
        user = self.user_repo.create_user(
            id=user_id, 
            email=email, 
            name=name, 
            age=age, 
            hashed_password=hashed_pw,
            is_verified=False
        )
        
        token = self.create_verification_token(email)
        if background_tasks:
            background_tasks.add_task(send_registration_verification_email, email, token)
        else:
            send_registration_verification_email(email, token)
        
        return {"status": True, "detail": "User registered successfully. Please verify your email."}

    def verify_email(self, token: str):
        try:
            payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
            if payload.get("type") != "verification":
                raise ValidationError("Invalid token type")
            
            email = payload.get("sub")
            user = self.user_repo.get_user_by_email(email)
            if not user:
                raise ResourceNotFoundError("User not found")
            
            if user.is_verified:
                return {"status": True, "detail": "User already verified"}
                
            user.is_verified = True
            self.db.commit()
            return {"status": True, "detail": "Email verified successfully"}
            
        except JOSEError:
            raise ValidationError("Invalid or expired verification token")

    def request_password_reset(self, email: str, background_tasks: BackgroundTasks = None):
        user = self.user_repo.get_user_by_email(email)
        if not user:
            # For security, we don't want to confirm if the user exists
            return {"status": True, "detail": "If the email is registered, a password reset link has been sent."}
            
        token = self.create_password_reset_token(email)
        if background_tasks:
            background_tasks.add_task(send_password_reset_email, email, token)
        else:
            send_password_reset_email(email, token)
            
        return {"status": True, "detail": "If the email is registered, a password reset link has been sent."}

    def reset_password(self, token: str, new_password: str):
        try:
            payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
            if payload.get("type") != "password_reset":
                raise ValidationError("Invalid token type")
            
            email = payload.get("sub")
            user = self.user_repo.get_user_by_email(email)
            if not user:
                raise ResourceNotFoundError("User not found")
            
            hashed_pw = get_password_hash(new_password)
            user.hashed_password = hashed_pw
            self.db.commit()
            
            return {"status": True, "detail": "Password has been reset successfully"}
            
        except JOSEError:
            raise ValidationError("Invalid or expired reset token")

    def traditional_login(self, email: str, password: str):
        user = self.user_repo.get_user_by_email(email)
        if not user:
            raise AuthenticationError("Invalid credentials")
        
        if not user.hashed_password or not verify_password(password, user.hashed_password):
            raise AuthenticationError("Invalid credentials")
            
        if not user.is_active:
            raise ValidationError("Inactive user")
            
        if not user.is_verified:
            raise ValidationError("Please verify your email first")

        access_token = create_access_token(
            subject=user.id, 
            extra_data={"email": user.email, "username": user.name}
        )
        refresh_token, jti, refresh_expire = create_refresh_token(subject=user.id)
        self.user_repo.save_refresh_token(user_id=user.id, jti=jti, expires_at=refresh_expire)

        return {
            "status": True,
            "access_token": access_token,
            "refresh_token": refresh_token,
            "user": {"id": user.id, "username": user.name, "email": user.email, "subscription_tier": user.subscription_tier}
        }

    async def verify_google_token(self, id_token: str) -> dict:
        import httpx
        async with httpx.AsyncClient() as client:
            response = await client.get(API_URL + id_token)
            if response.status_code != 200:
                raise AuthenticationError("Invalid Google token")
            user_info = response.json()
            if not user_info.get("email_verified"):
                raise AuthenticationError("Google account email is not verified")
            return user_info

    async def login_with_google(self, id_token: str):
        user_info = await self.verify_google_token(id_token)
        email = user_info.get("email")
        sub = user_info.get("sub")
        name = user_info.get("name")

        if not email or not sub:
            raise ValidationError("Missing email or sub in token")

        user = self.user_repo.get_user_by_email(email)
        if not user:
            # Auto-register new users from Google
            user_id = str(uuid.uuid4())
            user = self.user_repo.create_user(
                id=user_id,
                email=email,
                name=name or email.split("@")[0],
                age=None,
                hashed_password=None,
                is_verified=True
            )
        
        if not user.is_active:
            raise ValidationError("Inactive user")
            
        # Ensure Google users are marked as verified
        if not user.is_verified:
            user.is_verified = True
            self.db.commit()

        # Create access token
        access_token = create_access_token(
            subject=user.id, 
            extra_data={"email": user.email, "username": user.name}
        )

        # Create refresh token
        refresh_token, jti, refresh_expire = create_refresh_token(subject=user.id)
        
        # Save refresh token
        self.user_repo.save_refresh_token(user_id=user.id, jti=jti, expires_at=refresh_expire)

        return {
            "status": True,
            "access_token": access_token,
            "refresh_token": refresh_token,
            "user": {
                "id": user.id,
                "username": user.name,
                "email": user.email,
                "subscription_tier": user.subscription_tier
            }
        }

    def rotate_refresh_token(self, old_refresh_token: str):
        try:
            payload = jwt.decode(old_refresh_token, settings.SECRET_KEY, algorithms=["HS256"])
            if payload.get("type") != "refresh":
                raise AuthenticationError("Invalid token type")
            user_id = payload.get("sub")
            old_jti = payload.get("jti")
            
            if not user_id or not old_jti:
                raise AuthenticationError("Invalid token payload")

            # Verify and delete old token (Rotation)
            deleted = self.user_repo.delete_refresh_token(jti=old_jti, user_id=user_id)
            if not deleted:
                # Token reuse detected, Delete all refresh tokens for this user to revoke access for everyone (including the attacker)
                self.user_repo.delete_all_refresh_tokens_for_user(user_id)
                raise AuthenticationError("Security Breach: Token reuse detected. Please log in again.")
            
            user = self.user_repo.get_user_by_id(user_id)
            if not user or not user.is_active:
                 raise AuthenticationError("User not found or inactive")

            new_access_token = create_access_token(
                subject=user.id, 
                extra_data={"email": user.email, "username": user.name}
            )
            new_refresh_token, new_jti, new_expire = create_refresh_token(subject=user.id)
            
            self.user_repo.save_refresh_token(user_id=user.id, jti=new_jti, expires_at=new_expire)

            return {
                "access_token": new_access_token,
                "refresh_token": new_refresh_token
            }
        except JOSEError:
            raise AuthenticationError("Invalid refresh token")

    async def logout(self, refresh_token: str | None, access_token: str | None):
        if access_token:
            await self.revoke_token(access_token)
            
        if refresh_token:
            try:
                payload = jwt.decode(refresh_token, settings.SECRET_KEY, algorithms=["HS256"])
                user_id = payload.get("sub")
                jti = payload.get("jti")
                if user_id and jti:
                    self.user_repo.delete_refresh_token(jti=jti, user_id=user_id)
            except JOSEError:
                pass
