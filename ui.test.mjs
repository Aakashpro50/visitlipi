import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {DEMO} from "./demo.mjs";
import {encryptBackup} from "./crypto.mjs";
// Small DOM harness tests actual bundled event handlers, not real browser rendering.
const html=readFileSync(new URL("./index.html",import.meta.url),"utf8");
const script=html.split('<script type="module">')[1].split("</script>")[0];
function harness(){
 const nodes=new Map();let clipboard="",download=null,allow=true,prints=0;
 class Element{
  constructor(tag){this.tagName=tag;this.value="";this.checked=false;this.textContent="";this.children=[];this.disabled=false;this.hidden=false;this.events={};}
  append(...x){this.children.push(...x);}
  replaceChildren(...x){this.children=x;}
  addEventListener(k,cb){this.events[k]=cb;}
  click(){return this.onclick?.();}
  focus(){this.focused=true;}
  get allText(){return this.textContent+" "+this.children.map(x=>x.allText).join(" ");}
 }
 for(const m of html.matchAll(/id="([^"]+)"/g))nodes.set(m[1],new Element(m[1]));
 nodes.get("language").value="en";
 runInNewContext(script,{TextEncoder,TextDecoder,Blob,btoa,atob,crypto:globalThis.crypto,document:{getElementById:id=>nodes.get(id),createElement:tag=>new Element(tag)},window:{confirm:()=>allow,print:()=>prints++},URL:{createObjectURL(b){download=b;return "blob:demo";},revokeObjectURL(){}},navigator:{clipboard:{async writeText(s){clipboard=s;}}},setTimeout:()=>0});
 return {nodes,get clipboard(){return clipboard},get download(){return download},get prints(){return prints},deny(){allow=false},approve(){allow=true}};
}
function create(h,label="Test visit"){const n=h.nodes;n.get("visitLabel").value=label;n.get("addVisit").click();}
function add(h,kind,title,fields={}){const n=h.nodes;n.get("kind").value=kind;n.get("kind").events.change();n.get("title").value=title;for(const[k,v]of Object.entries(fields))n.get(k).value=v;n.get("saveEntry").click();}
function review(h){const n=h.nodes;n.get("selectAll").click();n.get("reviewed").checked=true;n.get("reviewed").events.change();}
test("starts with empty session not actual health data",()=>{const h=harness(),n=h.nodes;assert.equal(n.get("visitCount").textContent,0);assert.equal(n.get("copyBrief").disabled,true);});
test("add visit and medicine note preserve literal wording",()=>{const h=harness(),n=h.nodes;create(h);add(h,"medicine","Fictional input",{written:"2.50 mg example",actual:"unknown"});assert.equal(n.get("entryCount").textContent,1);assert.match(n.get("entries").allText,/2.50 mg example/);assert.match(n.get("entries").allText,/unknown/);});
test("review checkbox gates selected export",async()=>{const h=harness(),n=h.nodes;create(h);add(h,"question","Ask follow-up");n.get("selectAll").click();assert.equal(n.get("copyBrief").disabled,true);n.get("reviewed").checked=true;n.get("reviewed").events.change();assert.equal(n.get("copyBrief").disabled,false);await n.get("copyBrief").click();assert.match(h.clipboard,/Ask follow-up/);});
test("choosing a specific note excludes other note and alias",async()=>{const h=harness(),n=h.nodes;create(h);add(h,"question","Include question");add(h,"report","SECRET report",{written:"SECRET value"});n.get("alias").value="PRIVATE ALIAS";n.get("alias").events.input();let check=n.get("entries").children[0].children[0].children[0];check.checked=true;check.events.change();n.get("reviewed").checked=true;n.get("reviewed").events.change();await n.get("copyBrief").click();assert.match(h.clipboard,/Include question/);assert.ok(!h.clipboard.includes("SECRET")&&!h.clipboard.includes("PRIVATE ALIAS"));});
test("edit resets share approval and updates note",()=>{const h=harness(),n=h.nodes;create(h);add(h,"question","Original");review(h);let article=n.get("entries").children[0];article.children.at(-1).children[0].click();n.get("title").value="Updated";n.get("saveEntry").click();assert.match(n.get("entries").allText,/Updated/);assert.equal(n.get("copyBrief").disabled,true);});
test("demo carry preserves provenance and no repeat duplicates",()=>{const h=harness(),n=h.nodes;n.get("demo").click();n.get("previous").value="v_demo1";n.get("previous").events.change();n.get("carry").click();assert.equal(n.get("entryCount").textContent,5);assert.match(n.get("entries").allText,/Carried from earlier note/);n.get("carry").click();assert.equal(n.get("entryCount").textContent,5);});
test("compare uses recorded differences only",()=>{const h=harness(),n=h.nodes;n.get("demo").click();n.get("previous").value="v_demo1";n.get("previous").events.change();n.get("compare").click();assert.match(n.get("historyStatus").textContent,/No medical interpretation/);assert.match(n.get("differences").allText,/Recorded fields differ/);});
test("deletion requires confirm and clear removes data",()=>{const h=harness(),n=h.nodes;n.get("demo").click();h.deny();n.get("clearAll").click();assert.equal(n.get("visitCount").textContent,2);h.approve();n.get("clearAll").click();assert.equal(n.get("visitCount").textContent,0);assert.equal(n.get("brief").value,"");});
test("Hindi labels only while content preserved",()=>{const h=harness(),n=h.nodes;create(h);add(h,"question","मेरा सवाल");n.get("language").value="hi";n.get("language").events.change();n.get("selectAll").click();assert.match(n.get("brief").value,/मेरा सवाल/);assert.match(n.get("brief").value,/मरीज़/);});
test("download and print require reviewed selection",async()=>{const h=harness(),n=h.nodes;create(h);add(h,"question","Synthetic content");review(h);n.get("downloadBrief").click();assert.match(await h.download.text(),/Synthetic content/);n.get("printBrief").click();assert.equal(h.prints,1);});
test("encrypt backup real bundled crypto, no raw medical text",async()=>{const h=harness(),n=h.nodes;create(h);add(h,"question","PRIVATE TEST");n.get("pass").value=n.get("confirmPass").value="synthetic-test-password";await n.get("backup").click();assert.ok(!(await h.download.text()).includes("PRIVATE TEST"));assert.match(n.get("backupStatus").textContent,/Encrypted backup prepared/);assert.equal(n.get("pass").value,"");});
test("backup wrong pass leaves existing session unchanged",async()=>{const h=harness(),n=h.nodes;create(h,"Original session");const encrypted=await encryptBackup(DEMO,"synthetic-test-password");n.get("pass").value="incorrect-test-password";await n.get("backupFile").onchange({target:{files:[{size:encrypted.length,text:async()=>encrypted}],value:""}});assert.equal(n.get("visitCount").textContent,1);assert.match(n.get("backupStatus").textContent,/Could not unlock/);});
test("backup import requires confirmation after decrypt",async()=>{const h=harness(),n=h.nodes;create(h,"Original session");const encrypted=await encryptBackup(DEMO,"synthetic-test-password");h.deny();n.get("pass").value="synthetic-test-password";await n.get("backupFile").onchange({target:{files:[{size:encrypted.length,text:async()=>encrypted}],value:""}});assert.equal(n.get("visitCount").textContent,1);h.approve();n.get("pass").value="synthetic-test-password";await n.get("backupFile").onchange({target:{files:[{size:encrypted.length,text:async()=>encrypted}],value:""}});assert.equal(n.get("visitCount").textContent,2);assert.match(n.get("backupStatus").textContent,/unlocked/);});
test("backup passphrase mismatch does not download",async()=>{const h=harness(),n=h.nodes;n.get("pass").value="synthetic-test-password";n.get("confirmPass").value="different-test-password";await n.get("backup").click();assert.equal(h.download,null);assert.match(n.get("backupStatus").textContent,/do not match/);});
test("open board is visible and carries threads without duplicates",()=>{const h=harness(),n=h.nodes;n.get("demo").click();assert.equal(n.get("threadCount").textContent,"2 open");n.get("previous").value="v_demo1";n.get("previous").events.change();n.get("carry").click();assert.equal(n.get("threadCount").textContent,"2 open");assert.match(n.get("threads").allText,/follow-up visit/);});
test("board opens originating note for explicit editing",()=>{const h=harness(),n=h.nodes;n.get("demo").click();const row=n.get("threads").children[0];row.children.at(-1).click();assert.equal(n.get("saveEntry").textContent,"Update note");assert.ok(n.get("title").value);});
test("detailed comparison shows exact previous and current fields",()=>{const h=harness(),n=h.nodes;n.get("demo").click();n.get("previous").value="v_demo1";n.get("previous").events.change();n.get("compare").click();assert.match(n.get("differences").allText,/Label text not recorded/);assert.match(n.get("differences").allText,/current: Not recorded/);});
