"""
Sends the welcome / sign-in emails.

The browser calls POST /api/auth/notify with the user's Supabase access
token. The token is verified with Supabase and the email address comes
from Supabase's answer, never from the request, so nobody can use this to
send email to an address that isn't theirs.

First sign-in after the account is confirmed -> welcome email.
Any later sign-in -> sign-in alert email.
"""

import os
import threading
import time
from datetime import datetime
from typing import Optional

import requests
from fastapi import APIRouter, Header

from services.mailer import (
    login_alert_html,
    mail_configured,
    send_mail,
    welcome_html,
)

router = APIRouter()

_seen = {}  # "<user id>:<last_sign_in_at>" -> time sent
_seen_lock = threading.Lock()
MIN_GAP_SECONDS = 60


def _parse(ts: Optional[str]):
    if not ts:
        return None
    try:
        return datetime.fromisoformat(ts.replace("Z", "+00:00"))
    except ValueError:
        return None


def _already_sent(user_id: str, last_sign_in: str) -> bool:
    key = f"{user_id}:{last_sign_in}"
    now = time.time()
    with _seen_lock:
        for k in [k for k, t in _seen.items() if now - t > 86400]:
            _seen.pop(k, None)
        if key in _seen:
            return True
        # also stop rapid repeats for the same user
        for k, t in _seen.items():
            if k.startswith(user_id + ":") and now - t < MIN_GAP_SECONDS:
                return True
        _seen[key] = now
    return False


def _is_first_signin(user: dict) -> bool:
    confirmed = _parse(user.get("email_confirmed_at") or user.get("confirmed_at"))
    last = _parse(user.get("last_sign_in_at"))
    if not confirmed or not last:
        return False
    return abs((last - confirmed).total_seconds()) < 180


@router.post("/notify")
def notify(authorization: Optional[str] = Header(None)):
    if not mail_configured():
        return {"sent": False, "reason": "mail_not_configured"}

    if not authorization or not authorization.lower().startswith("bearer "):
        return {"sent": False, "reason": "no_token"}
    token = authorization.split(" ", 1)[1].strip()

    supabase_url = os.environ.get("SUPABASE_URL", "").rstrip("/")
    anon_key = os.environ.get("SUPABASE_ANON_KEY", "")
    if not supabase_url or not anon_key:
        return {"sent": False, "reason": "supabase_not_configured"}

    try:
        resp = requests.get(
            f"{supabase_url}/auth/v1/user",
            headers={"Authorization": f"Bearer {token}", "apikey": anon_key},
            timeout=10,
        )
    except requests.RequestException:
        return {"sent": False, "reason": "auth_check_failed"}
    if resp.status_code != 200:
        return {"sent": False, "reason": "invalid_token"}

    user = resp.json()
    email = user.get("email")
    if not email:
        return {"sent": False, "reason": "no_email_on_account"}  # e.g. phone-only sign-in

    last_sign_in = user.get("last_sign_in_at") or ""
    if _already_sent(user.get("id", ""), last_sign_in):
        return {"sent": False, "reason": "already_sent"}

    meta = user.get("user_metadata") or {}
    name = meta.get("full_name") or meta.get("name") or email.split("@")[0]
    first = _is_first_signin(user)

    try:
        if first:
            send_mail(email, "Welcome to NatureVeda", welcome_html(name), to_name=name)
        else:
            send_mail(email, "New sign-in to your NatureVeda account", login_alert_html(name), to_name=name)
    except Exception as e:
        print("AUTH EMAIL ERROR:", str(e)[:200])
        return {"sent": False, "reason": "mail_failed"}

    return {"sent": True, "kind": "welcome" if first else "login"}
