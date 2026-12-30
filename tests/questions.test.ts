import { afterEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../app/api/questions/route';

afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals()});
const body={sourceText:'Build a bakery website. We want it ASAP.',brief:'Website project.',fields:[{fieldId:'target_deadline',name:'Target deadline',category:'Timeline',status:'unclear',value:'ASAP',quote:'ASAP',impact:'high'},{fieldId:'target_users_and_roles',name:'Target users',category:'Users',status:'missing',value:'To be confirmed',quote:null,impact:'medium'},{fieldId:'deliverable_type',name:'Deliverable',category:'Scope',status:'confirmed',value:'website',quote:'website',impact:'high'}]};
const request=(value:unknown)=>new Request('http://local/api/questions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(value)});

describe('client question generation',()=>{
  it('returns local fallback when no provider credentials are set',async()=>{
    vi.stubEnv('OPENAI_API_KEY','');vi.stubEnv('OPENAI_MODEL','');
    const response=await POST(request(body));const data=await response.json();
    expect(response.status).toBe(200);expect(data.provider).toBe('local');expect(data.questions.length).toBeGreaterThan(0);expect(data.questions.every((q:{fieldId:string})=>body.fields.some(f=>f.fieldId===q.fieldId&&f.status!=='confirmed'))).toBe(true);
  });
  it('never calls a provider from the BriefReady API; LLM calls use configured browser endpoints',async()=>{
    vi.stubEnv('OPENAI_API_KEY','server-secret');vi.stubEnv('OPENAI_MODEL','test-model');
    const fetchMock=vi.fn();vi.stubGlobal('fetch',fetchMock);
    const response=await POST(request(body));const data=await response.json();
    expect(response.status).toBe(200);expect(data.provider).toBe('local');expect(fetchMock).not.toHaveBeenCalled();
    expect(data.questions.every((q:{fieldId:string})=>body.fields.some(f=>f.fieldId===q.fieldId&&f.status!=='confirmed'))).toBe(true);
  });
});
