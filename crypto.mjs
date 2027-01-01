import {validateNotebook,parseNotebook,MAX_BYTES} from "./core.mjs";
// Encrypted export files only. No password or plaintext is persisted by this module.
const BACKUP_FORMAT="visit-notebook-encrypted-v1",ITERATIONS=600000;
const MAX_BACKUP=2*1024*1024;
const enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
function requireCrypto(){const c=globalThis.crypto;if(!c?.subtle||!c.getRandomValues)throw Error("Encrypted backup requires a browser with Web Crypto support.");return c;}
function passOK(p){if(typeof p!=="string"||p.length<12||p.length>256)throw Error("Use a backup passphrase of 12–256 characters. Keep it safe; there is no recovery.");}
function b64(bytes){let s="";for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s);}
function unb64(s){if(typeof s!=="string"||s.length>MAX_BACKUP||!/^[A-Za-z0-9+/]*={0,2}$/.test(s)||s.length%4)throw Error("Invalid encrypted backup.");let b;try{b=atob(s);}catch{throw Error("Invalid encrypted backup.");}const bytes=Uint8Array.from(b,c=>c.charCodeAt(0));if(b64(bytes)!==s)throw Error("Invalid encrypted backup.");return bytes;}
async function derive(c,p,salt){const base=await c.subtle.importKey("raw",enc.encode(p),"PBKDF2",false,["deriveKey"]);return c.subtle.deriveKey({name:"PBKDF2",salt,iterations:ITERATIONS,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);}
export async function encryptBackup(n,passphrase){
 passOK(passphrase);const c=requireCrypto(),plain=enc.encode(JSON.stringify(validateNotebook(n))),salt=c.getRandomValues(new Uint8Array(16)),iv=c.getRandomValues(new Uint8Array(12)),key=await derive(c,passphrase,salt);
 const cipher=new Uint8Array(await c.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode(BACKUP_FORMAT)},key,plain));
 return JSON.stringify({format:BACKUP_FORMAT,kdf:"PBKDF2-SHA256",iterations:ITERATIONS,cipher:"AES-256-GCM",salt:b64(salt),iv:b64(iv),data:b64(cipher)});
}
export async function decryptBackup(text,passphrase){
 passOK(passphrase);const c=requireCrypto();if(typeof text!=="string"||enc.encode(text).length>MAX_BACKUP)throw Error("Invalid or oversized encrypted backup.");
 let x;try{x=JSON.parse(text);}catch{throw Error("Invalid encrypted backup.");}
 if(!x||typeof x!=="object"||Array.isArray(x)||Object.keys(x).sort().join(",")!=="cipher,data,format,iterations,iv,kdf,salt"||x.format!==BACKUP_FORMAT||x.kdf!=="PBKDF2-SHA256"||x.iterations!==ITERATIONS||x.cipher!=="AES-256-GCM")throw Error("Unsupported encrypted backup format.");
 const salt=unb64(x.salt),iv=unb64(x.iv),cipher=unb64(x.data);if(salt.length!==16||iv.length!==12||cipher.length<16||cipher.length>MAX_BYTES+16)throw Error("Invalid encrypted backup.");
 try{const key=await derive(c,passphrase,salt),plain=await c.subtle.decrypt({name:"AES-GCM",iv,additionalData:enc.encode(BACKUP_FORMAT)},key,cipher);return parseNotebook(dec.decode(plain));}catch{throw Error("Could not unlock backup. Check passphrase and file integrity.");}
}
