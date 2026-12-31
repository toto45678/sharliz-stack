# WRITES (Tzach 31.12 13:09 UTC: "the App Store page must stop showing Christmas"): en-US promotional text on the newest live version
# goes back to the general text Tzach approved 4.11. Also prints the description lines that still mention Christmas (they change only with a new version).
import os, sys, re
sys.path.insert(0, os.path.dirname(__file__)); from asc import *
PROMO = 'Stack your tower, beat 50 bosses, fly into space! 500 levels free. No loot boxes, and nothing random is ever sold.'
if len(PROMO) > 170 or 'android' in PROMO.lower(): sys.exit('bad promo')
RX = re.compile(r'christmas|noël|navidad|weihnacht|クリスマス|חג המולד', re.I)
st, b = call('GET', f'/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=5')
V = next(v for v in b['data'] if v['attributes']['appStoreState'] == 'READY_FOR_SALE')
log('live', V['attributes']['versionString'])
st, L = call('GET', f'/appStoreVersions/{V["id"]}/appStoreVersionLocalizations?limit=50')
for l in L['data']:
    la = l['attributes']
    for line in (la.get('description') or '').split('\n'):
        if RX.search(line): log(' ', la['locale'], 'desc line:', line)
en = next(l for l in L['data'] if l['attributes']['locale'] == 'en-US')
if en['attributes'].get('promotionalText') == PROMO: log('promo already set')
else:
    st, r = call('PATCH', f'/appStoreVersionLocalizations/{en["id"]}', {'data': {'type': 'appStoreVersionLocalizations', 'id': en['id'], 'attributes': {'promotionalText': PROMO}}})
    log('promo PATCH', st, r['data']['attributes']['promotionalText'] if st == 200 else r)
st, L = call('GET', f'/appStoreVersions/{V["id"]}/appStoreVersionLocalizations?limit=50')
for l in L['data']: log(' now', l['attributes']['locale'], 'promo:', l['attributes'].get('promotionalText'))
