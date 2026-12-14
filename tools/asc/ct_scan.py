# Read-only: look for the ct=hanukkah campaign in any Analytics report with a campaign/source-info column (sessions, downloads), FROM..TO.
import os, sys, gzip, csv, io, urllib.request, collections
sys.path.insert(0, os.path.dirname(__file__)); from asc import *
FROM, TO = os.environ.get('FROM'), os.environ.get('TO')
RQ = '383444a6-91d7-45f6-9ee9-a4a4bbafa113'
reps = []; url = f'/analyticsReportRequests/{RQ}/reports?limit=200'
while url:
    st, rs = call('GET', url); reps += rs['data']; url = rs.get('links', {}).get('next')
want = [r for r in reps if any(w in r['attributes']['name'] for w in ('Session', 'Downloads Detailed', 'Installation'))]
log('scanning', [r['attributes']['name'] for r in want])
for r in want:
    st, ins = call('GET', f'/analyticsReports/{r["id"]}/instances?filter[granularity]=DAILY&limit=20')
    hits = collections.Counter(); cols = set(); vals = set()
    for d in ins.get('data', []):
        st, sg = call('GET', f'/analyticsReportInstances/{d["id"]}/segments')
        for s in sg.get('data', []):
            raw = urllib.request.urlopen(s['attributes']['url'], timeout=120).read()
            try: raw = gzip.decompress(raw)
            except OSError: pass
            for row in csv.DictReader(io.StringIO(raw.decode('utf-8', 'replace')), delimiter='\t'):
                cols.update(row.keys())
                for k, v in row.items():
                    if k and ('Campaign' in k or 'Source Info' in k) and v: vals.add(f'{k}={v}')
                if any('hanukkah' in str(v).lower() for v in row.values()) and FROM <= row.get('Date', '') <= TO:
                    hits[row['Date']] += int(float(row.get('Sessions') or row.get('Counts') or 0))
    log('###', r['attributes']['name'], 'instances', len(ins.get('data', [])), 'campaign cols:', sorted(c for c in cols if 'Campaign' in c or 'Source' in c), 'values:', sorted(vals)[:20], 'hanukkah:', dict(hits))
