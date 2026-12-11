"""
Transactional email through Brevo's HTTP API (same approach as the WIWA
site: POST https://api.brevo.com/v3/smtp/email with an API key).

Needs these environment variables (set them in Render -> Environment):
    BREVO_API_KEY     Brevo -> SMTP & API -> API Keys (NOT the SMTP key)
    MAIL_FROM_EMAIL   a sender verified in Brevo
    MAIL_FROM_NAME    shown as the sender name, e.g. NatureVeda
    SITE_URL          public site address used in email links

If they are missing, mail_configured() is False and callers skip sending,
so the rest of the app keeps working.
"""

import html as _html
import os
from datetime import datetime, timedelta, timezone

import requests

BREVO_URL = "https://api.brevo.com/v3/smtp/email"
GREEN = "#2F6B3A"
IST = timezone(timedelta(hours=5, minutes=30))


# Last outcome, so /api/auth/mail-status can say why mail isn't going out.
STATE = {"last_error": None, "last_ok": None}


def mail_configured() -> bool:
    return bool(os.environ.get("BREVO_API_KEY") and os.environ.get("MAIL_FROM_EMAIL"))


def site_url() -> str:
    return os.environ.get("SITE_URL", "https://nature-veda.vercel.app").rstrip("/")


def esc(value) -> str:
    return _html.escape(str(value if value is not None else ""), quote=True)


def esc_multiline(value) -> str:
    return esc(value).replace("\n", "<br>")


def now_ist_text() -> str:
    return datetime.now(IST).strftime("%d %b %Y, %I:%M %p") + " IST"


def send_mail(to_email, subject, html_content, to_name=None, reply_to=None):
    """Sends one email. Raises RuntimeError on any failure."""
    sender = {
        "email": os.environ["MAIL_FROM_EMAIL"],
        "name": os.environ.get("MAIL_FROM_NAME", "NatureVeda"),
    }
    recipient = {"email": to_email}
    if to_name:
        recipient["name"] = to_name
    payload = {
        "sender": sender,
        "to": [recipient],
        "subject": subject,
        "htmlContent": html_content,
    }
    if reply_to:
        payload["replyTo"] = {"email": reply_to}

    try:
        resp = requests.post(
            BREVO_URL,
            headers={
                "api-key": os.environ["BREVO_API_KEY"],
                "content-type": "application/json",
                "accept": "application/json",
            },
            json=payload,
            timeout=15,
        )
        if resp.status_code >= 300:
            raise RuntimeError(f"Brevo {resp.status_code}: {resp.text[:200]}")
    except Exception as e:
        STATE["last_error"] = str(e)[:300]
        raise
    STATE["last_ok"] = now_ist_text()
    STATE["last_error"] = None
    return resp.json().get("messageId", "")


# ---------- templates ----------

def _wrap(body: str, footer: str) -> str:
    return f"""<!doctype html><html><body style="margin:0;background:#f3f6f1;font-family:Arial,Helvetica,sans-serif;color:#2b2b24">
<div style="max-width:560px;margin:0 auto;padding:24px">
<div style="background:#fff;border-radius:16px;overflow:hidden;border:1px solid #e1e8dc">
<div style="background:{GREEN};padding:20px 26px;color:#fff;font-size:22px;font-weight:bold;font-family:Georgia,serif">NatureVeda</div>
<div style="padding:26px;line-height:1.65;font-size:15px">{body}</div></div>
<p style="font-size:12px;color:#6f6f62;text-align:center;margin-top:14px;line-height:1.5">{footer}</p>
</div></body></html>"""


def _button(href: str, label: str) -> str:
    return (
        f'<p style="margin:22px 0"><a href="{esc(href)}" style="background:{GREEN};color:#fff;'
        f'text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold;'
        f'display:inline-block">{esc(label)}</a></p>'
    )


DISCLAIMER = (
    "NatureVeda shares traditional Ayurvedic and Homeopathic wellness information. "
    "It is not medical advice, diagnosis or treatment."
)


def welcome_html(name: str) -> str:
    base = site_url()
    body = (
        f"<h2 style='margin:0 0 10px;font-family:Georgia,serif'>Welcome, {esc(name)}</h2>"
        "<p>Your NatureVeda account is ready. Here is what you can do:</p>"
        "<ul style='padding-left:20px;margin:8px 0'>"
        "<li>Identify a medicinal plant from a photo</li>"
        "<li>Describe symptoms in English, Hindi or Hinglish</li>"
        "<li>Scan a lab report and see flagged values with remedies</li>"
        "<li>Find your dosha and get a personal plan</li>"
        "<li>Find pharmacies and Ayurvedic stores near you</li>"
        "</ul>"
        "<p>Your scans and results are saved to your account, and only you can see them. "
        "To find nearby stores, allow location access when the site asks.</p>"
        f"{_button(base, 'Open NatureVeda')}"
    )
    return _wrap(body, esc(DISCLAIMER))


def login_alert_html(name: str) -> str:
    base = site_url()
    body = (
        f"<h2 style='margin:0 0 10px;font-family:Georgia,serif'>New sign-in to NatureVeda</h2>"
        f"<p>Hi {esc(name)}, you signed in on <b>{esc(now_ist_text())}</b>.</p>"
        "<p>If this was you, there is nothing to do. If it wasn't, change your password "
        "right away from the sign-in page using &quot;Forgot password&quot;, or reply to this email.</p>"
        f"{_button(base, 'Open NatureVeda')}"
    )
    return _wrap(body, esc(DISCLAIMER))


def contact_alert_html(name, email, subject, message) -> str:
    body = (
        "<h2 style='margin:0 0 10px;font-family:Georgia,serif'>New message on NatureVeda</h2>"
        f"<p><b>{esc(name)}</b> ({esc(email)})<br><b>Topic:</b> {esc(subject)}</p>"
        f"<p style='background:#f3f6f1;border-radius:10px;padding:14px'>{esc_multiline(message)}</p>"
        f"<p style='font-size:13px;color:#6f6f62'>Reply to this email to answer {esc(name)} directly.</p>"
    )
    return _wrap(body, "NatureVeda contact form")


def contact_ack_html(name, subject, message) -> str:
    body = (
        f"<h2 style='margin:0 0 10px;font-family:Georgia,serif'>Thanks, {esc(name)}. We got your message.</h2>"
        "<p>We will reply to this email address as soon as we can. A copy of what you sent:</p>"
        f"<p style='background:#f3f6f1;border-radius:10px;padding:14px'><b>{esc(subject)}</b><br><br>"
        f"{esc_multiline(message)}</p>"
    )
    return _wrap(body, esc(DISCLAIMER))
