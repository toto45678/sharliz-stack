# Read-only: state of the app's In-App Events.
import os, sys
sys.path.insert(0, os.path.dirname(__file__)); from asc import *
st, b = call('GET', f'/apps/{APP}/appEvents?limit=50')
for e in b['data']: a = e['attributes']; log('event', a.get('referenceName'), a.get('eventState'), a.get('territorySchedules', [{}])[0].get('publishStart'), a.get('territorySchedules', [{}])[0].get('eventStart'))
