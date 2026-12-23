const { spawn, execFileSync } = require('node:child_process'); const fs=require('node:fs'), path=require('node:path')
const ROOT=path.resolve(__dirname,'..'); const W=path.join(ROOT,'work'); fs.mkdirSync(W,{recursive:true})
function run(program,args,opts={}){return new Promise(res=>{const c=spawn(program,args,{stdio:['ignore','pipe','pipe'],windowsHide:true,...opts});let o='',e='';c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>e+=d);
 const t=setTimeout(()=>{try{execFileSync('taskkill',['/T','/F','/PID',String(c.pid)],{windowsHide:true})}catch{};},opts.ms??90000);
 c.on('error',x=>{clearTimeout(t);res({code:-1,o,e:String(x)})});c.on('close',code=>{clearTimeout(t);res({code,o,e})})})}
const SR=process.env.SystemRoot??'C:\\Windows'
function home(name){const h=path.join(W,'home-'+name);for(const d of ['AppData\\Roaming','AppData\\Local','tmp'])fs.mkdirSync(path.join(h,d),{recursive:true});return h}
function cleanEnv(h,extraPath=[]){const keep=['SystemRoot','SystemDrive','ComSpec','PATHEXT','windir','ProgramFiles','ProgramData','ProgramFiles(x86)','CommonProgramFiles','NUMBER_OF_PROCESSORS','PROCESSOR_ARCHITECTURE','OS','USERNAME','PUBLIC'];
 const env={};for(const k of keep)if(process.env[k])env[k]=process.env[k];
 return {...env,USERPROFILE:h,HOME:h,HOMEDRIVE:h.slice(0,2),HOMEPATH:h.slice(2),APPDATA:path.join(h,'AppData\\Roaming'),LOCALAPPDATA:path.join(h,'AppData\\Local'),TEMP:path.join(h,'tmp'),TMP:path.join(h,'tmp'),
 npm_config_cache:path.join(W,'npm-cache'),npm_config_userconfig:path.join(h,'npmrc'),npm_config_update_notifier:'false',npm_config_fund:'false',npm_config_audit:'false',
 PATH:[...extraPath,path.join(SR,'System32'),SR,path.join(SR,'System32\\WindowsPowerShell\\v1.0')].join(';')}}
async function pool(items,n,f){const out=[];let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<items.length){const k=i++;out[k]=await f(items[k])}}));return out}
module.exports={run,home,cleanEnv,pool,ROOT,W,SR,NODE:process.execPath,NODEDIR:path.dirname(process.execPath)}
