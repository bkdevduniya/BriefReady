import { NextResponse } from 'next/server';
export function GET(){return NextResponse.json({status:'ok',analysisMode:'local',llmEndpointMode:'user-configured-browser-endpoint',requestStorage:'none'});}
