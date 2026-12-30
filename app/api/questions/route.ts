import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requirementQuestions } from '../../../lib/analyze';

const Input=z.object({sourceText:z.string().min(12),brief:z.string().max(20000),fields:z.array(z.object({fieldId:z.string(),name:z.string(),category:z.string(),status:z.enum(['confirmed','unclear','missing']),value:z.string().max(2000),quote:z.string().max(500).nullable(),impact:z.enum(['high','medium','low'])})).max(40)});
const Output=z.object({questions:z.array(z.object({fieldId:z.string().min(1),text:z.string().min(8).max(400)})).max(5)});
export const runtime='nodejs';
export async function POST(request:Request){
 let body:unknown;try{body=await request.json()}catch{return NextResponse.json({error:'Invalid JSON body.'},{status:400})}
 const parsed=Input.safeParse(body);if(!parsed.success)return NextResponse.json({error:'Invalid question-generation request.'},{status:400});
 const priority={high:0,medium:1,low:2};const unresolved=parsed.data.fields.filter(x=>x.status!=='confirmed').sort((a,b)=>priority[a.impact]-priority[b.impact]);
 const fallback=requirementQuestions(unresolved.map((x,i)=>({id:`REQ-${i}`,fieldId:x.fieldId,categoryId:'',category:x.category,title:x.name,description:'',status:x.status,evidence:x.quote?{quote:x.quote,start:parsed.data.sourceText.indexOf(x.quote),end:parsed.data.sourceText.indexOf(x.quote)+x.quote.length}:null,evidenceSpans:[],importance:x.impact,confidence:0,source:x.quote?'client_request':'domain_template',draftValue:x.value,userModified:false,whyRequired:'',howItHelps:''}))).slice(0,5);
 return NextResponse.json({provider:'local',questions:fallback});
}
