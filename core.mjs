export const VERSION=1,MAX_BYTES=1048576;
export const KINDS=["concern","symptom","medicine","allergy","report","question","instruction"];
export const SOURCES=["patient","prescription","report","clinician","unknown"];
export const STATUSES=["recorded","open","answered","planned","done","not-recorded"];
const LABELS={concern:"Priorities",symptom:"Symptoms",medicine:"Medicines",allergy:"Allergies / reactions",report:"Report notes",question:"Questions",instruction:"Clinician instructions / next steps"};
const HINDI={concern:"प्राथमिकताएँ",symptom:"लक्षण",medicine:"दवाइयाँ",allergy:"एलर्जी / प्रतिक्रिया",report:"रिपोर्ट नोट्स",question:"सवाल",instruction:"डॉक्टर के निर्देश / अगले काम"};
const SRC={patient:"patient/caregiver reported",prescription:"copied from prescription",report:"copied from report",clinician:"clinician instruction as recorded",unknown:"source not recorded"};
const HI_SRC={patient:"मरीज़ / देखभालकर्ता का नोट",prescription:"प्रिस्क्रिप्शन से दर्ज",report:"रिपोर्ट से दर्ज",clinician:"डॉक्टर के निर्देश जैसा दर्ज",unknown:"स्रोत दर्ज नहीं"};
const isObj=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
function fields(x,allowed){if(!isObj(x)||Object.keys(x).some(k=>!allowed.includes(k)))throw Error("Invalid notebook data or unsupported field.");}
function str(x,max,required=false){if(typeof x!=="string"||x.length>max||required&&!x.trim()||/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(x))throw Error("Invalid or overlong text field.");return x;}
function date(x){str(x,10);if(x==="")return x;if(!/^\d{4}-\d{2}-\d{2}$/.test(x))throw Error("Use a valid calendar date.");const d=new Date(x+"T00:00:00Z");if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==x)throw Error("Use a valid calendar date.");return x;}
function idValue(x){if(typeof x!=="string"||!/^v?[a-zA-Z0-9_-]{1,80}$/.test(x))throw Error("Invalid record ID.");return x;}
function choice(x,arr){if(!arr.includes(x))throw Error("Invalid selection.");return x;}
function copy(x){return JSON.parse(JSON.stringify(x));}
export function newId(){return globalThis.crypto?.randomUUID?.()??"v"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2);}
export function emptyNotebook(){return {version:VERSION,alias:"",visits:[]};}
export function validateNotebook(raw){
 fields(raw,["version","alias","visits"]);if(raw.version!==VERSION||!Array.isArray(raw.visits)||raw.visits.length>40)throw Error("Unsupported notebook or too many visits (max 40).");
 const ids=new Set();let entries=0;
 const n={version:VERSION,alias:str(raw.alias,100),visits:[]};
 for(const v of raw.visits){
  fields(v,["id","date","label","entries"]);if(!Array.isArray(v.entries)||v.entries.length>200)throw Error("Too many entries in one visit.");
  const vi={id:idValue(v.id),date:date(v.date),label:str(v.label,120,true),entries:[]};
  if(ids.has(vi.id))throw Error("Duplicate record ID.");ids.add(vi.id);
  for(const e of v.entries){
   if(++entries>1000)throw Error("Notebook has too many entries (max 1,000).");
   fields(e,["id","kind","title","detail","written","actual","source","date","status","priority","origin"]);
   const entry={id:idValue(e.id),kind:choice(e.kind,KINDS),title:str(e.title,180,true),detail:str(e.detail,2000),written:str(e.written,600),actual:str(e.actual,600),source:choice(e.source,SOURCES),date:date(e.date),status:choice(e.status,STATUSES),priority:e.priority,origin:e.origin===null?null:idValue(e.origin)};
   if(typeof e.priority!=="boolean")throw Error("Invalid priority flag.");
   if(ids.has(entry.id))throw Error("Duplicate record ID.");ids.add(entry.id);
   vi.entries.push(entry);
  }
  n.visits.push(vi);
 }
 if(new TextEncoder().encode(JSON.stringify(n)).length>MAX_BYTES)throw Error("Notebook exceeds 1 MiB.");
 return n;
}
export function parseNotebook(text){if(typeof text!=="string"||new TextEncoder().encode(text).length>MAX_BYTES)throw Error("Invalid or oversized notebook.");let x;try{x=JSON.parse(text);}catch{throw Error("Invalid notebook JSON.");}return validateNotebook(x);}
export function addVisit(raw,{id=newId(),date:d="",label}){
 const n=validateNotebook(raw);n.visits.push({id,date:d,label,entries:[]});return validateNotebook(n);
}
export function setAlias(raw,alias){const n=validateNotebook(raw);n.alias=alias;return validateNotebook(n);}
function visit(n,id){const v=n.visits.find(x=>x.id===id);if(!v)throw Error("Select a visit.");return v;}
export function saveEntry(raw,visitId,input){
 const n=validateNotebook(raw),v=visit(n,visitId);const existing=input.id?v.entries.find(x=>x.id===input.id):null;
 if(input.id&&!existing)throw Error("Entry not found in this visit.");
 const e={id:existing?.id??newId(),kind:input.kind,title:input.title,detail:input.detail??"",written:input.written??"",actual:input.actual??"",source:input.source??"unknown",date:input.date??"",status:input.status??"not-recorded",priority:input.priority??false,origin:existing?.origin??null};
 if(existing)v.entries[v.entries.indexOf(existing)]=e;else v.entries.push(e);
 return validateNotebook(n);
}
export function removeEntry(raw,visitId,entryId){const n=validateNotebook(raw),v=visit(n,visitId);if(!v.entries.some(e=>e.id===entryId))throw Error("Entry not found.");v.entries=v.entries.filter(e=>e.id!==entryId);return validateNotebook(n);}
export function deleteVisit(raw,visitId){const n=validateNotebook(raw);visit(n,visitId);n.visits=n.visits.filter(v=>v.id!==visitId);return validateNotebook(n);}
export function carryOpen(raw,fromId,toId){
 const n=validateNotebook(raw);if(fromId===toId)throw Error("Choose different visits.");const from=visit(n,fromId),to=visit(n,toId);
 for(const e of from.entries){
   if(!["question","instruction"].includes(e.kind)||!["open","planned"].includes(e.status))continue;
   const origin=e.origin??e.id;
   if(to.entries.some(x=>x.origin===origin||x.id===origin))continue;
   to.entries.push({...copy(e),id:newId(),origin});
 }
 return validateNotebook(n);
}
export function compareVisits(raw,fromId,toId){
 const n=validateNotebook(raw);if(fromId===toId)throw Error("Choose different visits.");
 const from=visit(n,fromId),to=visit(n,toId),key=e=>e.kind+"\0"+e.title;
 const group=v=>{const m=new Map;for(const e of v.entries){const k=key(e),arr=m.get(k)??[];arr.push(e);m.set(k,arr);}return m;};
 const A=group(from),B=group(to),out=[];
 for(const k of new Set([...A.keys(),...B.keys()])){
  const a=A.get(k)??[],b=B.get(k)??[],entry=a[0]??b[0];
  const same=a.length===1&&b.length===1&&["detail","written","actual","source","date","status","priority"].every(f=>a[0][f]===b[0][f]);
  const change=a.length>1||b.length>1?"ambiguous":!a.length?"only-current":!b.length?"only-previous":same?"unchanged":"different";
  const display=e=>({detail:e.detail,written:e.written,actual:e.actual,source:e.source,date:e.date,status:e.status,priority:e.priority});
  out.push({kind:entry.kind,title:entry.title,change,previous:a.length===1?display(a[0]):null,current:b.length===1?display(b[0]):null});
 }
 return out;
}
// Cross-visit continuity board: latest entry in notebook entry order, not clinical chronology.
export function outstandingThreads(raw){
 const n=validateNotebook(raw),threads=new Map();
 for(const v of n.visits)for(const e of v.entries){
  if(!["question","instruction"].includes(e.kind))continue;
  const origin=e.origin??e.id;
  threads.set(origin,{visitId:v.id,visitDate:v.date,visitLabel:v.label,entryId:e.id,title:e.title,kind:e.kind,source:e.source,sourceDate:e.date,status:e.status,origin});
 }
 return [...threads.values()].filter(x=>["open","planned"].includes(x.status)).reverse();
}
const header=(lang,english,hindi)=>lang==="hi"?hindi:english;
export function buildBrief(raw,visitId,ids,includeAlias=false,lang="en"){
 const n=validateNotebook(raw),v=visit(n,visitId);choice(lang,["en","hi"]);if(!Array.isArray(ids)||ids.some(id=>!v.entries.some(e=>e.id===id)))throw Error("Selection is not part of this visit.");
 const selected=new Set(ids),h=(en,hi)=>header(lang,en,hi),unknown=h("Not recorded","दर्ज नहीं");
 const sorted=v.entries.filter(e=>selected.has(e.id)).sort((a,b)=>Number(b.priority)-Number(a.priority)||KINDS.indexOf(a.kind)-KINDS.indexOf(b.kind));
 const result=[h("PATIENT VISIT BRIEF","मरीज़ की डॉक्टर-विज़िट सूची"),h("Patient-reported / copied details; clinician verification needed.","मरीज़ द्वारा दर्ज / कॉपी की गई जानकारी; डॉक्टर से पुष्टि ज़रूरी।"),h("Visit date: ","विज़िट तारीख: ")+(v.date||unknown),h("Visit: ","विज़िट: ")+v.label];
 if(includeAlias&&n.alias)result.push(h("Name/alias: ","नाम / उपनाम: ")+n.alias);
 if(!sorted.length)result.push("",h("No entries selected.","कोई जानकारी चुनी नहीं गई है।"));
 const priorities=v.entries.filter(e=>selected.has(e.id)&&e.priority);
 if(priorities.length){result.push("",h("MY DISCUSSION PRIORITIES (recorded order)","मेरी चर्चा की प्राथमिकताएँ (दर्ज क्रम)"));for(const [i,e] of priorities.slice(0,3).entries())result.push((i+1)+". "+e.title);if(priorities.length>3)result.push(h("More patient priorities are included below.","अन्य प्राथमिकताएँ नीचे शामिल हैं।"));}

 for(const kind of KINDS){
   const group=sorted.filter(e=>e.kind===kind);if(!group.length)continue;
   result.push("",(lang==="hi"?HINDI:LABELS)[kind].toUpperCase());
   for(const e of group){
    result.push("- "+(e.priority?h("[Patient priority] ","[मरीज़ की प्राथमिकता] "):"")+e.title);
    if(e.detail)result.push("  "+h("Note: ","नोट: ")+e.detail);
    if(kind==="medicine"||kind==="report"){
     result.push("  "+h(kind==="medicine"?"Prescription as written: ":"Result / units / range as written: ",kind==="medicine"?"प्रिस्क्रिप्शन जैसा लिखा है: ":"रिपोर्ट का मान / यूनिट / रेंज जैसा लिखा है: ")+(e.written||unknown));
     if(kind==="medicine")result.push("  "+h("Actually taking, as reported: ","वास्तव में ले रहे हैं, जैसा बताया: ")+(e.actual||unknown));
    }
    result.push("  "+h("Source: ","स्रोत: ")+(lang==="hi"?HI_SRC:SRC)[e.source]+" · "+h("Date: ","तारीख: ")+(e.date||unknown)+" · "+h("Status: ","स्थिति: ")+e.status+(e.origin?h(" · Carried from earlier note"," · पिछले नोट से लिया गया"):""));
   }
 }
 result.push("",h("This is a personal note, not a diagnosis, treatment plan or verified medical record. Confirm details with your clinician.","यह निजी नोट है, निदान, इलाज की योजना या सत्यापित मेडिकल रिकॉर्ड नहीं। डॉक्टर से पुष्टि करें।"));
 return result.join("\n");
}
export const kindLabel=(kind,lang="en")=>(lang==="hi"?HINDI:LABELS)[kind];
export const sourceLabel=(source,lang="en")=>(lang==="hi"?HI_SRC:SRC)[source];
