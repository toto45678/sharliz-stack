# Read-only: In-App Event report for the Christmas event (card live from 1.12). Lists every report whose name or category mentions events,
# and from Discovery/Engagement + Downloads keeps rows whose Source Type / Page Type / any column mentions an event. FROM..TO dates.
import os, sys, gzip, csv, io, urllib.request, collections
sys.path.insert(0, os.path.dirname(__file__)); from asc import *
FROM, TO = os.environ.get('FROM', '2026-12-01'), os.environ.get('TO', '2026-12-07')
RQ = '383444a6-91d7-45f6-9ee9-a4a4bbafa113'
reps = []; url = f'/analyticsReportRequests/{RQ}/reports?limit=200'
while url:
    st, rs = call('GET', url); reps += rs['data']; url = rs.get('links', {}).get('next')
log('reports:', len(reps)); log('event-ish reports:', [(x['attributes']['name'], x['attributes'].get('category')) for x in reps if 'event' in x['attributes']['name'].lower()])
names = [x for x in reps if 'event' in x['attributes']['name'].lower() or x['attributes']['name'] in ('App Store Discovery and Engagement Standard', 'App Downloads Standard')]
for r in names:
    st, ins = call('GET', f'/analyticsReports/{r["id"]}/instances?filter[granularity]=DAILY&limit=60')
    best = {}; cols = set(); vals = collections.defaultdict(set)
    for d in sorted(ins.get('data', []), key=lambda i: i['attributes']['processingDate']):
        day = collections.defaultdict(collections.Counter)
        st, sg = call('GET', f'/analyticsReportInstances/{d["id"]}/segments')
        for s in sg.get('data', []):
            raw = urllib.request.urlopen(s['attributes']['url'], timeout=120).read()
            try: raw = gzip.decompress(raw)
            except OSError: pass
            for row in csv.DictReader(io.StringIO(raw.decode('utf-8', 'replace')), delimiter='\t'):
                cols.update(row.keys())
                for k in ('Source Type', 'Page Type', 'Event', 'Download Type', 'Source Info'): 
                    if row.get(k): vals[k].add(row[k])
                if not (FROM <= row.get('Date', '') <= TO): continue
                evrow = 'event' in r['attributes']['name'].lower() or any('event' in (row.get(k) or '').lower() for k in ('Source Type', 'Page Type', 'Source Info'))
                if not evrow: continue
                n = int(float(row.get('Counts') or 0))
                k = ' | '.join(str(row.get(c)) for c in ('Event', 'Download Type', 'Source Type', 'Page Type', 'Territory') if c in row)
                day[row['Date']][k] += n
        for dt, c in day.items(): best[dt] = c
    log('###', r['attributes']['name'], 'instances', len(ins.get('data', [])))
    log('columns:', sorted(cols)); log('values:', {k: sorted(v)[:40] for k, v in vals.items()})
    for dt in sorted(best): log(dt, dict(best[dt]))
