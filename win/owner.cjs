const L=require('./lib.cjs'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{randomUUID}=require('node:crypto'),{spawnSync,spawn}=require('node:child_process')
const flip=s=>{const u=s.toUpperCase();return u!==s?u:s.toLowerCase()}
for(const tree of ['main','p61649']){const m=require(path.join(L.ROOT,'out',tree+'-owner.cjs'))
 const guid=m.profileStateAccessMachineIdentity(),ownStart=m.profileStateAccessProcessIdentity(process.pid)
 console.log(tree,'native machineGuid',guid?'read':'null','own start',ownStart?.split(':')[0]??null,'case-flip changes name',flip(os.hostname())!==os.hostname())
 const live=spawn(process.execPath,['-e','setTimeout(()=>{},60000)'],{stdio:'ignore',windowsHide:true});const liveStart=m.profileStateAccessProcessIdentity(live.pid)
 const dead=Number(spawnSync(process.execPath,['-p','process.pid'],{windowsHide:true}).stdout.toString().trim())
 const test=(name,rec,want)=>{const root=fs.mkdtempSync(path.join(L.W,'own-'));const token=randomUUID(),d=path.join(root,'.profile-state-access','participants',token);fs.mkdirSync(d,{recursive:true});const f=path.join(d,token+'.owner')
  fs.writeFileSync(f,JSON.stringify({token,platform:'win32',pidNamespace:null,bootIdentity:null,machineIdentity:guid,processStartIdentity:null,...rec}));let r
  try{m.acquireProfileStateMaintenance(root).release();r='acquired'}catch(e){r=/in use/.test(e.message)?'blocked':'ERR '+e.message.slice(0,150)}
  console.log(' ',r===want?'as expected':'** differs',name,'->',r,'| file left',fs.existsSync(f));fs.rmSync(root,{recursive:true,force:true})}
 const H=os.hostname(),F=flip(H)
 test('dead owner, same case',{pid:dead,host:H},'acquired')
 test('dead owner, other case, real machine id',{pid:dead,host:F},'acquired')
 test('dead owner, other case, null machine id',{pid:dead,host:F,machineIdentity:null},'acquired')
 test('dead owner, other case, start recorded',{pid:dead,host:F,processStartIdentity:'win32-creation-ms:1700000000000'},'acquired')
 test('LIVE owner, other case, its real start',{pid:live.pid,host:F,processStartIdentity:liveStart},'blocked')
 test('LIVE owner, other case, no start',{pid:live.pid,host:F},'blocked')
 test('LIVE owner, same case, its real start',{pid:live.pid,host:H,processStartIdentity:liveStart},'blocked')
 test('reused PID, other case, older start',{pid:live.pid,host:F,processStartIdentity:'win32-creation-ms:1700000000000'},liveStart?'acquired':'blocked')
 test('system PID 4 (EPERM), other case, no start',{pid:4,host:F},'blocked')
 test('dead pid, truly other host',{pid:dead,host:H+'-x'},'blocked')
 test('dead pid, other machine id',{pid:dead,host:F,machineIdentity:'win32-machine-guid:11111111-1111-4111-8111-111111111111'},guid?'blocked':'acquired')
 live.kill()}
