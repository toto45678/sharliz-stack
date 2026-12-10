# Read-only rank check of the 1.5 keyword candidates (iTunes Search API top 200) + the current words they would replace.
import json, urllib.request, urllib.parse, time
APP = 6819720504
T = {'il': ['בוסים', 'חללית', 'הרפתקה', 'משחק ערימה', 'קוביות', 'בנייה', 'בלוקים', 'בוס', 'מגדל', 'מגדלים', 'ערימה', 'איזון'],
     'us': ['stacker', 'bosses', 'spaceship', 'stickers', 'block', 'drop', 'build', 'casual', 'stack tower', 'sharliz']}
out = {}
for c, terms in T.items():
    for t in terms:
        u = 'https://itunes.apple.com/search?' + urllib.parse.urlencode({'term': t, 'country': c, 'entity': 'software', 'limit': 200})
        r = {'results': []}
        for i in range(3):
            try: r = json.load(urllib.request.urlopen(u, timeout=30)); break
            except Exception: time.sleep(10)
        ids = [x.get('trackId') for x in r.get('results', [])]
        out[f'{c}:{t}'] = [ids.index(APP) + 1 if APP in ids else None, len(ids)]
        time.sleep(3.2)
print("RANKS15_JSON", json.dumps(out, ensure_ascii=False))
