# Read-only: keywords per locale on the newest iOS version (live one first).
import os, sys
sys.path.insert(0, os.path.dirname(__file__)); from asc import *
st, b = call('GET', f'/apps/{APP}/appStoreVersions?filter[platform]=IOS&limit=10')
for v in b['data'][:2]:
    a = v['attributes']; log('VERSION', a['versionString'], a.get('appStoreState'))
    st, L = call('GET', f'/appStoreVersions/{v["id"]}/appStoreVersionLocalizations?limit=50')
    for l in L['data']: log('KW', a['versionString'], l['attributes']['locale'], len(l['attributes'].get('keywords') or ''), l['attributes'].get('keywords'))
