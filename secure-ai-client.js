/* PhysicsLab secure AI client v1 — Supabase Edge Function only; no provider secrets in the browser. */
(function(){'use strict';
if(window.SUBA_SECURE_FETCH)return;
var URL='https://seqafrzlsvbzhswoemgi.supabase.co';
var ANON='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNlcWFmcnpsc3Ziemhzd29lbWdpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc1ODQ1MDcsImV4cCI6MjEwMzE2MDUwN30.tUDIYAM0R4dZjjMdTv2vM87uPsRRZ_k9uMk1SsgMVxk';
var sb=null;try{if(window.supabase&&window.supabase.createClient){sb=window.PLAB_SB||window.supabase.createClient(URL,ANON);window.PLAB_SB=sb}}catch(e){}
window.SUBA_NEW_USAGE_TOKEN=function(){window.__SUBA_USAGE_TOKEN=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)});return window.__SUBA_USAGE_TOKEN};
window.SUBA_SECURE_FETCH=async function(provider,model,payload){if(!sb)return{ok:false,status:503,json:async function(){return{error:{message:'Secure AI client unavailable'}}}};if(!window.__SUBA_USAGE_TOKEN)window.SUBA_NEW_USAGE_TOKEN();try{var r=await sb.functions.invoke('ai-proxy',{body:{provider:provider,model:model,payload:payload,usage_token:window.__SUBA_USAGE_TOKEN}}),data=r.data,error=r.error;if(error)return{ok:false,status:(error.context&&error.context.status)||500,json:async function(){return{error:{message:error.message||'Secure AI route unavailable'}}}};var status=Number(data&&data.status||200),body=data&&data.data!==undefined?data.data:data;return{ok:status>=200&&status<300,status:status,json:async function(){return body}}}catch(e){return{ok:false,status:500,json:async function(){return{error:{message:e.message||'Secure AI route unavailable'}}}}}};
})();
