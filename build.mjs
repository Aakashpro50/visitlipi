import {readFileSync,writeFileSync} from "node:fs";
const read=f=>readFileSync(new URL(f,import.meta.url),"utf8");
const parts={"// CORE":read("core.mjs").replace(/^export /gm,""),"// CRYPTO":read("crypto.mjs").replace(/^import .*\n/gm,"").replace(/^export /gm,""),"// DEMO":read("demo.mjs").replace(/^export /gm,"")};
let out=read("app.template.html");for(const [marker,code] of Object.entries(parts)){if(!out.includes(marker)||/<\/script/i.test(code))throw Error("Invalid inline source");out=out.replace(marker,()=>code);}
writeFileSync(new URL("index.html",import.meta.url),out);
