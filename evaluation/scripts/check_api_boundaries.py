"""Validate /api/health, analysis limits, and local question fallback."""
import json, urllib.request, urllib.error
BASE='http://127.0.0.1:3000'
health=json.load(urllib.request.urlopen(BASE+'/api/health',timeout=5))
assert health['status']=='ok' and health['requestStorage']=='none', health
print('health: PASS',health)
def post(path,payload):
    req=urllib.request.Request(BASE+path,data=json.dumps(payload).encode(),headers={'Content-Type':'application/json'},method='POST')
    try:
        with urllib.request.urlopen(req,timeout=12) as response: return response.status,json.load(response)
    except urllib.error.HTTPError as exc: return exc.code,json.loads(exc.read())
assert post('/api/analyze',{'requestText':'short'})[0]==400, 'short request should return 400'
assert post('/api/analyze',{'requestText':'x'*12001})[0]==413, 'oversize request should return 413'
status,analysis=post('/api/analyze',{'requestText':'Build a modern website for a bakery. It should show the menu. We need it ASAP and our budget is flexible.'})
assert status==200 and len(analysis['requirements'])==26, f'expected 26 schema fields, got {status} / {len(analysis.get("requirements",[]))}'
qstatus,questions=post('/api/questions',{'sourceText':'Build a bakery website.','brief':'Bakery website.', 'fields':[{'fieldId':'target_deadline','name':'Target deadline','category':'Timeline','status':'unclear','value':'ASAP','quote':'ASAP','impact':'high'},{'fieldId':'deliverable_type','name':'Deliverable','category':'Scope','status':'confirmed','value':'Website','quote':'website','impact':'high'}]})
assert qstatus==200 and questions['provider']=='local' and questions['questions'][0]['fieldId']=='target_deadline', 'local question fallback failed'
print('input boundaries: PASS (short 400, valid 200, oversize 413)')
print('schema coverage: PASS (26 project decision fields)')
print('question fallback: PASS (no model credentials; unresolved only)')
