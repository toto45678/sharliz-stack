# Read-only (Tzach 31.12: the store page must stop showing Christmas): every text field of every locale that mentions Christmas, + event states.
import os, sys, re
sys.path.insert(0, os.path.dirname(__file__)); from asc import *
RX = re.compile(r'christmas|xmas|santa|yeti|dec\s*15|candy cane|noël|noel|navidad|natal|weihnacht|natale|рожд|noel|クリスマス|크리스마스|圣诞|聖誕|natal|חג המולד|סנטה|שלג|היטי|15\.12|كريسماس|عيد الميلاد|Noel', re.I)
st, b = call('GET', f'/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=5')
for V in b['data']:
    a = V['attributes']; log('VERSION', a['versionString'], a['appStoreState'])
    if a['appStoreState'] not in ('READY_FOR_SALE', 'PREPARE_FOR_SUBMISSION', 'WAITING_FOR_REVIEW', 'PENDING_DEVELOPER_RELEASE'): continue
    st, L = call('GET', f'/appStoreVersions/{V["id"]}/appStoreVersionLocalizations?limit=50')
    for l in L['data']:
        la = l['attributes']
        for f in ('promotionalText', 'description', 'whatsNew', 'keywords'):
            v = la.get(f) or ''
            if f == 'promotionalText': log(' ', la['locale'], 'promo:', v)
            elif RX.search(v): log(' ', la['locale'], f, 'HIT:', [m.group(0) for m in RX.finditer(v)][:5], '|', v[:200].replace('\n', ' '))
st, b = call('GET', f'/apps/{APP}/appEvents?limit=50')
for e in b['data']:
    a = e['attributes']; t = (a.get('territorySchedules') or [{}])[0]
    log('EVENT', a.get('referenceName'), a.get('eventState'), t.get('publishStart'), t.get('eventStart'), t.get('eventEnd'))
st, b = call('GET', f'/apps/{APP}/appInfos?limit=5')
for i in b['data']:
    st, L = call('GET', f'/appInfos/{i["id"]}/appInfoLocalizations?limit=50')
    for l in L['data']:
        la = l['attributes']
        for f in ('name', 'subtitle'):
            if RX.search(la.get(f) or ''): log(' appinfo', la['locale'], f, 'HIT:', la.get(f))
