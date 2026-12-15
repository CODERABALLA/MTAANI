import base64
import secrets
import string
from datetime import datetime

import requests
from django.conf import settings


def normalize_phone(phone):
    """Turn 0712345678 / +254712345678 / 254712345678 into 254712345678."""
    phone = str(phone or '').strip().replace(' ', '').replace('-', '')
    if phone.startswith('+'):
        phone = phone[1:]
    if phone.startswith('0'):
        phone = '254' + phone[1:]
    if phone.startswith('7') or phone.startswith('1'):
        phone = '254' + phone
    return phone


def generate_pickup_code(length=6):
    alphabet = string.ascii_uppercase + string.digits
    return ''.join(secrets.choice(alphabet) for _ in range(length))


def get_access_token():
    url = f"{settings.DARAJA_BASE_URL}/oauth/v1/generate?grant_type=client_credentials"
    response = requests.get(
        url,
        auth=(settings.DARAJA_CONSUMER_KEY, settings.DARAJA_CONSUMER_SECRET),
        timeout=30,
    )
    response.raise_for_status()
    return response.json()['access_token']


def stk_push(phone, amount, account_ref, description):
    """Send the M-Pesa prompt to the customer's phone."""
    token = get_access_token()

    timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
    shortcode = settings.DARAJA_SHORTCODE
    password = base64.b64encode(
        f"{shortcode}{settings.DARAJA_PASSKEY}{timestamp}".encode()
    ).decode()

    payload = {
        'BusinessShortCode': shortcode,
        'Password': password,
        'Timestamp': timestamp,
        'TransactionType': 'CustomerPayBillOnline',
        'Amount': int(amount),
        'PartyA': normalize_phone(phone),
        'PartyB': shortcode,
        'PhoneNumber': normalize_phone(phone),
        'CallBackURL': settings.DARAJA_CALLBACK_URL,
        'AccountReference': account_ref[:12],
        'TransactionDesc': description[:13],
    }

    response = requests.post(
        f"{settings.DARAJA_BASE_URL}/mpesa/stkpush/v1/processrequest",
        json=payload,
        headers={'Authorization': f'Bearer {token}'},
        timeout=30,
    )
    return response.json()