"""Run a smoke evaluation against a running BriefReady API; writes honest, limited metrics."""
import argparse, json, time, math, urllib.request, urllib.error
from pathlib import Path
p=argparse.ArgumentParser(); p.add_argument('--url',default='http://localhost:3000/api/analyze'); p.add_argument('--dataset',default='evaluation/datasets/processed/synthetic-v0.2.json'); p.add_argument('--out',default='evaluation/reports/smoke-v0.2.json'); args=p.parse_args()
data=json.loads(Path(args.dataset).read_text(encoding='utf-8')); outcomes=[]; errors=[]; lat=[]
for row in data['examples']:
    payload=json.dumps({'requestText':row['text'],'domain':'auto','mode':'local'}).encode()
    req=urllib.request.Request(args.url,data=payload,headers={'Content-Type':'application/json'},method='POST')
    started=time.perf_counter()
    try:
        with urllib.request.urlopen(req,timeout=15) as response: result=json.loads(response.read()); status=response.status
        elapsed=(time.perf_counter()-started)*1000; lat.append(elapsed)
        evidence=result.get('requirements',[]); quoted_rows=[r for r in evidence if r.get('evidence')]; valid=sum(1 for r in quoted_rows if row['text'][r['evidence']['start']:r['evidence']['end']]==r['evidence']['quote'])
        found=[r['evidence']['quote'].casefold() for r in quoted_rows]
        expected_found=sum(1 for term in row['expected_terms'] if any(term.casefold() in quote for quote in found))
        quoted=sum(1 for r in evidence if r.get('evidence'))
        domain_ok=result.get('domain')==row['domain']
        term_hits=sum(1 for t in row['expected_terms'] if t.casefold() in row['text'].casefold())
        outcomes.append({'id':row['id'],'http_status':status,'expected_domain':row['domain'],'detected_domain':result.get('domain'),'domain_match':domain_ok,'expected_terms_in_source':term_hits,'expected_terms_extracted':expected_found,'expected_term_recall':round(expected_found/len(row['expected_terms']),4) if row['expected_terms'] else None,'quote_spans_valid':valid,'quoted_findings':quoted,'latency_ms':round(elapsed,2),'question_count':len(result.get('questions',[]))})
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, KeyError) as exc:
        errors.append({'id':row['id'],'error':str(exc)})
passed=len(outcomes); total=len(data['examples']); valid=sum(x['quote_spans_valid'] for x in outcomes); quotes=sum(x['quoted_findings'] for x in outcomes)
expected_total=sum(len(row['expected_terms']) for row in data['examples']); extracted_total=sum(x['expected_terms_extracted'] for x in outcomes)
report={'dataset':data['dataset'],'version':data['version'],'kind':'synthetic smoke evaluation; not a representative model-quality benchmark','sample_count':total,'completed':passed,'errors':errors,'domain_accuracy_on_synthetic_set':round(sum(x['domain_match'] for x in outcomes)/passed,4) if passed else None,'expected_phrase_recall_on_synthetic_set':round(extracted_total/expected_total,4) if expected_total else None,'evidence_span_integrity':round(valid/quotes,4) if quotes else None,'mean_latency_ms':round(sum(lat)/len(lat),2) if lat else None,'p95_latency_ms':round(sorted(lat)[max(0,math.ceil(len(lat)*.95)-1)],2) if lat else None,'per_example':outcomes,'limitations':'Expected phrases are fixture assertions, not independently human-annotated labels. Domain/phrase values are smoke checks only. No classification F1, missing-field recall, question quality, cost, or production throughput is measured.'}
out=Path(args.out); out.parent.mkdir(parents=True,exist_ok=True); out.write_text(json.dumps(report,indent=2)+"\n",encoding='utf-8'); print(json.dumps({k:v for k,v in report.items() if k not in ('per_example','errors')},indent=2))
if errors: raise SystemExit(1)


