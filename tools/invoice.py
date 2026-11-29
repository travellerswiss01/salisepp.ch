"""Create one private CHF payment page for an agreed invoice.
Run: python invoice.py REFERENCE 900.00
Requires reportlab. Set environment variables for the methods to include.
Output contains bearer payment links. Deliver privately to the customer.
"""
import base64
import json
import os
import re
import sys
from decimal import Decimal
from html import escape
from pathlib import Path
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen

from reportlab.graphics.barcode.qrencoder import QRCode, QRErrorCorrectLevel


def bank_code(ref, amount):
    iban = ''.join(os.environ['BANK_IBAN'].upper().split())
    if not re.fullmatch(r'(CH|LI)[0-9]{7}[A-Z0-9]{12}', iban):
        raise ValueError('Schweizer oder Liechtensteiner IBAN erforderlich')
    digits = ''.join(str(ord(c)-55) if c.isalpha() else c for c in iban[4:]+iban[:4])
    if int(digits) % 97 != 1 or 30000 <= int(iban[4:9]) <= 31999:
        raise ValueError('Gültige normale IBAN erforderlich (keine QR-IBAN)')
    fields = []
    for key, limit in [('NAME',70),('STREET',70),('NUMBER',16),('ZIP',16),('CITY',35),('COUNTRY',2)]:
        value = os.environ['BANK_'+key].strip()
        if not value or len(value)>limit or not value.isprintable():
            raise ValueError('Ungültiges Feld BANK_'+key)
        fields.append(value)
    if not re.fullmatch('[A-Z]{2}', fields[-1]):
        raise ValueError('Ländercode prüfen')
    lines = ['SPC','0200','1',iban,'S',*fields,*(['']*7),amount,'CHF',*(['']*7),'NON','',ref,'EPD']
    qr = QRCode(None, QRErrorCorrectLevel.M)
    qr.addData('\r\n'.join(lines))
    qr.make()
    n = qr.getModuleCount()
    dots = ''.join(f'M{x} {y}h1v1h-1z' for y in range(n) for x in range(n) if qr.isDark(y,x))
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="56mm" height="56mm" viewBox="0 0 56 56"><rect width="56" height="56" fill="white"/><svg x="5" y="5" width="46" height="46" viewBox="0 0 {n} {n}"><path d="{dots}"/></svg><rect x="24.5" y="24.5" width="7" height="7" fill="white"/><rect x="24.85" y="24.85" width="6.3" height="6.3"/><path stroke="white" stroke-width="1.3" d="M26 28h4m-2 -2v4"/></svg>'
    return '<h2>Banküberweisung</h2><img alt="Swiss QR Code" src="data:image/svg+xml;base64,'+base64.b64encode(svg.encode()).decode()+'"><p>'+escape(fields[0])+' · '+iban+'</p>'


def post(url, body, headers):
    if urlsplit(url).scheme != 'https':
        raise ValueError('HTTPS erforderlich')
    with urlopen(Request(url, data=body, headers=headers), timeout=30) as response:
        return json.load(response)


def link(label, url):
    if urlsplit(url).scheme != 'https' or not urlsplit(url).hostname:
        raise ValueError('Ungültiger Zahlungslink')
    return '<p><a href="'+escape(url, quote=True)+'">'+label+'</a></p>'


def create(ref, amount):
    if not re.fullmatch('[A-Za-z0-9_-]{1,48}', ref) or not re.fullmatch(r'(0|[1-9][0-9]{0,8})\.[0-9]{2}',amount) or Decimal(amount)<=0:
        raise ValueError('Referenz und positiver CHF-Betrag mit zwei Dezimalstellen erforderlich')
    parts = []
    env = os.environ
    if env.get('BANK_IBAN'):
        parts.append(bank_code(ref, amount))
    if not parts and not any(env.get(k) for k in ('STRIPE_SECRET_KEY','BTCPAY_URL')):
        raise ValueError('Mindestens einen Zahlungsempfänger konfigurieren')
    dest = Path(ref+'.html')
    lock = Path(ref+'.reserved')
    # Keep reservation on ambiguous provider failure, reconcile before retry.
    with lock.open('x') as f:
        f.write(amount)
    if dest.exists():
        raise FileExistsError(dest)
    if env.get('STRIPE_SECRET_KEY'):
        data = {'mode':'payment','client_reference_id':ref,'success_url':env['RETURN_URL'],
                'line_items[0][quantity]':1,'line_items[0][price_data][currency]':'chf',
                'line_items[0][price_data][unit_amount]':int(Decimal(amount)*100),
                'line_items[0][price_data][product_data][name]':'Rechnung '+ref}
        result = post('https://api.stripe.com/v1/checkout/sessions',urlencode(data).encode(),
                      {'Authorization':'Bearer '+env['STRIPE_SECRET_KEY'],'Idempotency-Key':'salisepp-invoice-'+ref})
        parts.append(link('Mit Karte, TWINT oder lokalen Zahlungsarten bezahlen',result['url']))
    if env.get('BTCPAY_URL'):
        from urllib.parse import quote
        endpoint = env['BTCPAY_URL'].rstrip('/')+'/api/v1/stores/'+quote(env['BTCPAY_STORE_ID'],safe='')+'/invoices'
        result = post(endpoint,json.dumps({'amount':amount,'currency':'CHF','metadata':{'orderId':ref}}).encode(),
                      {'Authorization':'token '+env['BTCPAY_API_KEY'],'Content-Type':'application/json'})
        parts.append(link('Mit Krypto bezahlen',result['checkoutLink']))
    html = '<!doctype html><html lang="de-CH"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Rechnung '+ref+'</title><main style="max-width:38em;margin:3em auto;padding:1em;font:18px system-ui"><p>Salisepp.ch</p><h1>Rechnung '+ref+'</h1><p>CHF '+amount+'</p><p>Bitte einmal über eine der verfügbaren Zahlungsarten bezahlen.</p>'+''.join(parts)+'</main></html>'
    with dest.open('x',encoding='utf-8') as f:
        f.write(html)
    return dest


if __name__ == '__main__':
    print(create(*sys.argv[1:]))
