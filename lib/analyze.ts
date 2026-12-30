import extraction from '../briefready_extraction_feilds.json';
import type { Analysis, Requirement } from './schema';

type FieldDef = { field_id: string; name: string; description: string; why_required: string; how_it_helps: string };
type CategoryDef = { category_id: string; category_name: string; fields: FieldDef[] };
const categories = extraction.categories as CategoryDef[];
const vague = ['modern','simple','quickly','asap','user-friendly','flexible','professional','fast','scalable','secure','affordable','high quality','easy to use','easy to navigate','intuitive','robust','reliable','reasonable','clean','minimal','user friendly'];
const fieldPatterns: Record<string, RegExp[]> = {
  deliverable_type: [/\b(?:marketing\s+)?(?:website|site)\b/ig,/\bweb\s+app(?:lication)?\b/ig,/\bmobile\s+app(?:lication)?\b/ig,/\b(?:logo|brand identity|content pack|landing page|e-commerce store|online store|dashboard|wireframe|automation workflow|automate|automation)\b/ig],
  page_or_screen_count: [/\b\d+\s+(?:pages?|screens?|views?|articles?|posts?|products?|deliverables?)\b/ig],
  core_features_and_flows: [/\b(?:contact form|online ordering|orders online|ordering|checkout|menu|bookings?|authentication|login|search|payment|cart|newsletter|user accounts?|integrations?|portfolio|opening hours|contact details|services|CMS)\b/ig],
  out_of_scope_boundaries: [/(?:out of scope|not included|not needed|exclude(?:d)?|won't include|will not include|no need for)[^.!?;]*/ig],
  content_requirements: [/\b(?:phone number|copy|content|text|product catalog|photos?|images?|articles?|data|product descriptions?)\b/ig],
  content_owner: [/(?:I|we|the client|you)(?:['’]ll| will) (?:provide|supply|send|deliver)[^.!?;]*/ig,/(?:client|customer|developer|team) (?:will|is responsible for) (?:providing|supplying|creating|writing)[^.!?;]*/ig],
  visual_style: [/\b(?:modern|minimal|clean|professional|playful|bold|elegant|simple|colorful|colourful|brand colors?|visual style|look and feel)\b/ig],
  usability_and_accessibility: [/\b(?:easy to use|user[- ]friendly|intuitive|mobile[- ]friendly|responsive|mobile first)\b/ig],
  reference_examples: [/(?:inspired by|similar to|reference(?:s)?|examples? include|competitor)[^.!?;]*/ig,/https?:\/\/[^\s)]+/ig],
  target_deadline: [/(?:\bASAP\b|\bquickly\b|\b(?:by|before|on)\s+(?:\w+\s+\d{1,2}(?:,\s*\d{4})?|\d{4}-\d{2}-\d{2})|\bnext (?:week|month|quarter)\b|\bwithin \d+ (?:days?|weeks?|months?)\b)/ig],
  budget_range: [/(?:\$\s?\d[\d,.]*(?:\s?[-–]\s?\$?\d[\d,.]*)?|\b(?:USD|EUR|GBP)\s?\d[\d,.]*|\bbudget[^.!?;]*|\b(?:affordable|flexible|reasonable) budget\b)/ig],
  tech_stack_or_platform: [/\b(?:WordPress|Webflow|Shopify|Next\.js|React|Vue|Angular|iOS|Android|Flutter|Swift|Kotlin|Python|Django|Laravel|Figma)\b/ig],
  integrations_and_hosting: [/\b(?:hosting|domain|deploy(?:ment)?|Stripe|PayPal|Google Maps|CRM|API|Zapier|email provider|payment provider)\b/ig],
  definition_of_done: [/\b(?:acceptance criteria|definition of done|sign[- ]off|approved|launch checklist|handoff|completed when)[^.!?;]*/ig],
  revision_policy: [/\b\d+\s+(?:rounds?|cycles?) of revisions?\b/ig,/\b(?:revision policy|unlimited revisions|revision rounds?)[^.!?;]*/ig],
  decision_maker_approver: [/(?:\b(?:final approver|decision maker|sign[- ]off by|approval from|approved by)\b[^.!?;]*|\b(?:I|we|the client|the owner) (?:will|am|are) (?:approve|the approver|give final sign[- ]off)[^.!?;]*)/ig],
  project_objective_and_outcomes: [/(?:to|so we can|so that|in order to) (?:help|allow|enable|increase|reduce|improve|sell|reach|support)[^.!?;]*/ig,/(?:goal|objective|purpose) (?:is|:)[^.!?;]*/ig,/\b(?:improve|increase|reduce|sell|reach|support) our (?:internal )?(?:process|business|service|product|sales)[^.!?;]*/ig],
  target_users_and_roles: [/(?:for (?:our )?(?:customers?|clients?|users?|members?|staff|employees?|students?|patients?|visitors?|admins?)[^.!?;]*|used by[^.!?;]*|target(?:ed)? at[^.!?;]*|our users are[^.!?;]*)/ig,/\b(?:admins?|customers?|clients?|members?|staff|employees?|students?|patients?|visitors?)\b/ig],
  user_journeys_and_use_cases: [/(?:users? (?:can|should|need to|will)[^.!?;]*|user journey[^.!?;]*|when (?:a )?(?:user|customer|client)[^.!?;]*)/ig],
  quality_and_performance_requirements: [/(?:\b\d+\s?(?:ms|seconds?|minutes?)\b|\b(?:uptime|availability|performance|load time|concurrent users?|reliability|scalability|compatible with)[^.!?;]*)/ig],
  security_privacy_and_data: [/(?:\b(?:privacy|GDPR|CCPA|personal data|sensitive data|encryption|security|secure|permissions?|access control|data retention|backup)[^.!?;]*)/ig],
  accessibility_requirements: [/(?:\b(?:WCAG(?:\s?\d(?:\.\d)?(?:\s?(?:AA|AAA))?)?|accessibility|screen reader|keyboard accessible)[^.!?;]*)/ig],
  milestones_and_delivery_plan: [/(?:\b(?:milestone|phase|sprint|design review|beta|prototype|handoff date|checkpoint)[^.!?;]*|\b\d{4}-\d{2}-\d{2}\b)/ig],
  dependencies_and_risks: [/(?:depends on|blocked by|waiting for|requires? (?:access|approval|credentials|account|content)|dependency|risk|third[- ]party)[^.!?;]*/ig],
  client_and_developer_responsibilities: [/(?:\b(?:client|developer|team|you) (?:will|must|are responsible for) (?:review|own|handle|manage|approve|maintain|pay|operate)[^.!?;]*)/ig],
  maintenance_and_post_launch_support: [/(?:\b(?:maintenance|maintain|support|training|warranty|post[- ]launch|after launch|ongoing)[^.!?;]*)/ig]
};
const fieldPriority: Record<string,'high'|'medium'|'low'> = {
 deliverable_type:'high',core_features_and_flows:'high',page_or_screen_count:'high',target_deadline:'high',budget_range:'high',definition_of_done:'high',project_objective_and_outcomes:'high',dependencies_and_risks:'high',content_owner:'medium',tech_stack_or_platform:'medium',integrations_and_hosting:'medium',target_users_and_roles:'medium',user_journeys_and_use_cases:'medium',security_privacy_and_data:'medium',out_of_scope_boundaries:'medium',client_and_developer_responsibilities:'medium',milestones_and_delivery_plan:'medium',maintenance_and_post_launch_support:'low',revision_policy:'low',decision_maker_approver:'medium'
};
function matches(text:string, patterns:RegExp[]=[]){const found:{quote:string;start:number;end:number}[]=[];for(const pattern of patterns){const re=new RegExp(pattern.source,pattern.flags.includes('g')?pattern.flags:pattern.flags+'g');for(const m of text.matchAll(re)){const quote=m[0].trim();const start=(m.index??0)+(m[0].indexOf(quote));if(quote&&!found.some(x=>x.start===start))found.push({quote,start,end:start+quote.length})}}const seenQuotes=new Set<string>();return found.sort((a,b)=>a.start-b.start).filter(x=>{const key=x.quote.toLocaleLowerCase();if(seenQuotes.has(key))return false;seenQuotes.add(key);return true})}
export function analyze(text:string, requestedDomain='auto', mode:'local'|'hybrid'='local'):Analysis {
 const lower=text.toLowerCase();const has=(terms:string[])=>terms.some(t=>lower.includes(t));
 const domain=requestedDomain==='auto'?(has(['shop','checkout','payment','cart','inventory'])?'ecommerce':has(['logo','wireframe','figma','visual identity'])?'design':has(['mobile','ios','android'])?'mobile':has(['dashboard','login','user account','web application'])?'web application':has(['blog','article','copywriting','social media'])?'content':has(['automate','workflow','zapier'])?'automation':has(['website','web page','landing page','site'])?'website':'generic'):requestedDomain;
 const requirements:Requirement[]=[];let counter=1;
 for(const category of categories){if(category.category_id==='grounding_and_risk_metadata')continue;for(const field of category.fields){const found=matches(text,fieldPatterns[field.field_id]);const quote=found[0]??null;const isVague=found.some(x=>{const q=x.quote.toLowerCase();return vague.some(v=>q.includes(v))||field.field_id==='visual_style'||(field.field_id==='target_deadline'&&/\b(?:asap|quickly)\b/i.test(q))||(field.field_id==='budget_range'&&/\b(?:flexible|affordable|reasonable)\b/i.test(q))||(field.field_id==='usability_and_accessibility'&&/\b(?:easy|user[- ]friendly|intuitive)\b/i.test(q))});const status=quote?(isVague?'unclear':'confirmed'):'missing';requirements.push({id:`REQ-${String(counter++).padStart(3,'0')}`,fieldId:field.field_id,categoryId:category.category_id,category:category.category_name,title:field.name,description:field.description,status,evidence:quote,draftValue:status==='missing'?'To be confirmed':found.map(x=>x.quote).join('; '),importance:fieldPriority[field.field_id]??'medium',confidence:status==='confirmed'?0.94:status==='unclear'?0.82:1,source:quote?'client_request':'domain_template',userModified:false,whyRequired:field.why_required,howItHelps:field.how_it_helps,evidenceSpans:found});}}
 const vagueTerms=matches(text,vague.map(term=>new RegExp(`\\b${term.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\$&')}\\b`,'ig'))).map(x=>({term:x.quote.toLowerCase(),quote:x.quote,start:x.start,end:x.end}));
 const questions=requirementQuestions(requirements);
 return {schemaVersion:'1.0',domain,mode,requirements,vagueTerms,questions,createdAt:new Date().toISOString()};
}
export function requirementQuestions(requirements:Requirement[]){return requirements.filter(r=>r.status!=='confirmed').sort((a,b)=>({high:0,medium:1,low:2}[a.importance]-({high:0,medium:1,low:2}[b.importance]))).slice(0,7).map(r=>({fieldId:r.fieldId,text:r.status==='unclear'?`What specific outcome or criteria do you mean by “${r.evidence?.quote}”?`:`What should we agree for ${r.title.toLowerCase()}?`,category:r.category,impact:r.importance}));}
export const extractionCategories=categories;


