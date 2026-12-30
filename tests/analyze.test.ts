import { describe, expect, it } from 'vitest';
import extraction from '../briefready_extraction_feilds.json';
import { analyze, extractionCategories } from '../lib/analyze';
import { verifyEvidence } from '../lib/schema';

describe('schema driven evidence-grounded requirements',()=>{
  it('includes every client decision field from the configured JSON',()=>{
    const source='We want a bakery website.';
    const result=analyze(source,'website');
    const expected=extraction.categories.filter(c=>c.category_id!=='grounding_and_risk_metadata').flatMap(c=>c.fields.map(f=>f.field_id));
    expect(result.requirements.map(r=>r.fieldId)).toEqual(expected);
    expect(new Set(result.requirements.map(r=>r.fieldId)).size).toBe(expected.length);
    expect(extractionCategories.flatMap(c=>c.fields)).toHaveLength(29);
  });
  it('marks unsupported fields Missing and preserves To be confirmed',()=>{
    const result=analyze('We want a bakery website.','website');
    const field=result.requirements.find(x=>x.fieldId==='target_deadline');
    expect(field?.status).toBe('missing');
    expect(field?.draftValue).toBe('To be confirmed');
    expect(field?.evidence).toBeNull();
  });
  it('classifies subjective deadline and budget language as Unclear',()=>{
    const result=analyze('Build a modern bakery website ASAP. Our budget is flexible.','website');
    expect(result.requirements.find(x=>x.fieldId==='visual_style')?.status).toBe('unclear');
    expect(result.requirements.find(x=>x.fieldId==='target_deadline')?.status).toBe('unclear');
    expect(result.requirements.find(x=>x.fieldId==='budget_range')?.status).toBe('unclear');
  });
  it('verifies every cited substring, including Unicode offsets',()=>{
    const source='✨ Build a modern bakery website with a menu and contact details.';
    const result=analyze(source,'website');
    const spans=result.requirements.flatMap(r=>r.evidenceSpans);
    expect(spans.length).toBeGreaterThan(0);
    expect(spans.every(s=>verifyEvidence(source,s.quote,s.start,s.end))).toBe(true);
  });
  it('deduplicates repeated field quotations and avoids false deadline matches',()=>{
    const source='Show the menu, text for the menu, and help update the menu after launch. We need it ASAP and easy to use on phones.';
    const result=analyze(source,'website');
    const feature=result.requirements.find(x=>x.fieldId==='core_features_and_flows');
    expect(feature?.evidenceSpans.filter(x=>x.quote.toLowerCase()==='menu')).toHaveLength(1);
    expect(result.requirements.find(x=>x.fieldId==='target_deadline')?.evidenceSpans.map(x=>x.quote)).toEqual(['ASAP']);
  });
  it('only proposes questions for unresolved schema fields',()=>{
    const result=analyze('Build a website for customers.','website');
    const open=new Set(result.requirements.filter(r=>r.status!=='confirmed').map(r=>r.fieldId));
    expect(result.questions.every(q=>open.has(q.fieldId))).toBe(true);
    expect(result.questions.length).toBeLessThanOrEqual(7);
  });
});
