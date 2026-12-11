"""
Contact-us form. Emails the team (reply-to is the visitor) and sends the
visitor a confirmation copy. Also saves the message to Supabase when the
contact_messages table exists (see supabase/contact_messages.sql); that
part is best effort and never blocks the email.
"""

import os
import re
import threading
import time
from typing import Optional

import requests
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from services.mailer import (
    contact_ack_html,
    contact_alert_html,
    mail_configured,
    send_mail,
)

router = APIRouter()

SUBJECTS = [
    "General enquiry",
    "Feedback or bug report",
    "Collaboration",
    "Correction to remedy data",
    "Other",
]
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]{2,}$")

_hits = {}
_hits_lock = threading.Lock()
LIMIT, WINDOW = 5, 600  # 5 messages per 10 minutes per IP


def _limited(ip: str) -> bool:
    now = time.time()
    with _hits_lock:
        recent = [t for t in _hits.get(ip, []) if now - t < WINDOW]
        if len(recent) >= LIMIT:
            _hits[ip] = recent
            return True
        recent.append(now)
        _hits[ip] = recent
    return False


class ContactIn(BaseModel):
    name: str
    email: str
    subject: str
    message: str
    website: Optional[str] = None  # honeypot, real users never fill this


def _save(name, email, subject, message) -> bool:
    url = os.environ.get("SUPABASE_URL", "").rstrip("/")
    key = os.environ.get("SUPABASE_ANON_KEY", "")
    if not url or not key:
        return False
    try:
        r = requests.post(
            f"{url}/rest/v1/contact_messages",
            headers={"apikey": key, "Authorization": f"Bearer {key}",
                     "Content-Type": "application/json", "Prefer": "return=minimal"},
            json={"name": name, "email": email, "subject": subject, "message": message},
            timeout=10,
        )
        return r.status_code < 300
    except requests.RequestException:
        return False


@router.post("")
def send_contact(body: ContactIn, request: Request):
    if body.website:  # honeypot tripped: pretend success
        return {"ok": True}

    fwd = request.headers.get("x-forwarded-for", "")
    ip = fwd.split(",")[0].strip() or (request.client.host if request.client else "unknown")
    if _limited(ip):
        raise HTTPException(429, "Too many messages. Please try again in a few minutes.")

    name = body.name.strip()
    email = body.email.strip().lower()
    subject = body.subject.strip()
    message = body.message.strip()
    if not (2 <= len(name) <= 100):
        raise HTTPException(400, "Please enter your name.")
    if not EMAIL_RE.match(email) or len(email) > 254:
        raise HTTPException(400, "Please enter a valid email address.")
    if subject not in SUBJECTS:
        raise HTTPException(400, "Please choose a topic.")
    if not (5 <= len(message) <= 2000):
        raise HTTPException(400, "Please write between 5 and 2000 characters.")

    saved = _save(name, email, subject, message)

    notified = False
    if mail_configured():
        team = os.environ.get("CONTACT_NOTIFY_EMAIL") or os.environ["MAIL_FROM_EMAIL"]
        try:
            send_mail(team, f"NatureVeda message: {subject}",
                      contact_alert_html(name, email, subject, message), reply_to=email)
            notified = True
        except Exception as e:
            print("CONTACT ALERT ERROR:", str(e)[:200])
        try:
            send_mail(email, "We received your message", contact_ack_html(name, subject, message), to_name=name)
        except Exception as e:
            print("CONTACT ACK ERROR:", str(e)[:200])

    if not (saved or notified):
        raise HTTPException(503, "Messages can't be delivered right now. Please try again later.")
    return {"ok": True, "emailed": notified}
