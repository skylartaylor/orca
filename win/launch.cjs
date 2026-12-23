const L=require('./lib.cjs'),fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const trees=process.argv[2].split(','), mode=process.argv[3], P=Number(process.argv[4]??3)
const PROMPTS={quotes:'say "hello there" now',trailBs:'look in C:\\dir\\',bsQuote:'a \\" b \\\\" c',empty:'x "" y',lead:'"start" and "end"',oneQuote:'a 5" pipe & more | x',single:"it's o'clock",dollar:'cost $HOME $(whoami) ${x}',tick:'run `ls` now `n',unicode:'h\u00e9llo \u4f60\u597d \ud83d\ude00 "\u00fc"',dash:'-- first "x"',dashFlag:'-v crashes "on" start',plain:'plain words',pct:'100% "%PATH%" ^caret !x!',endQuote:'ends with "',allBs:'\\\\srv\\share "q\\\\"'}
const NL='line one "a b"\nline two \\'
module.exports={}
;(async()=>{const bin=await require('./shims.cjs')();const cfg=path.join(L.W,'omp.json');fs.writeFileSync(cfg,'{}')
 const pwsh=['C:\\Program Files\\PowerShell\\7\\pwsh.exe'].find(f=>fs.existsSync(f));const ps5=path.join(L.SR,'System32\\WindowsPowerShell\\v1.0\\powershell.exe')
 const shells={ps51:ps5,...(pwsh?{pwsh}:{})};const jobs=[];const variants=['exe','ps1','cmd'].filter(v=>fs.existsSync(path.join(bin,v)))
 const add=(tree,shell,variant,agent,name,prompt,opt={})=>jobs.push({tree,shell,variant,agent,name,prompt,...opt})
 for(const t of trees){
  if(mode==='quotes'){for(const v of variants){for(const [n,p] of Object.entries(PROMPTS)){add(t,'ps51',v,'gemini',n,p);if(v==='ps1'||v==='exe')add(t,'ps51',v,'devin',n,p)}
    for(const a of ['copilot','opencode','pi','omp','droid','grok'])for(const n of ['quotes','bsQuote'])add(t,'ps51',v,a,n,PROMPTS[n])
    add(t,'ps51',v,'pi','newlineRaw',NL,{raw:true})
    if(pwsh)for(const [n,p] of Object.entries(PROMPTS))add(t,'pwsh',v,'gemini',n,p)}
   if(pwsh)add(t,'pwsh','ps1','pi','newlineRaw',NL,{raw:true})}
  if(mode==='setup')for(const v of variants)for(const sh of Object.keys(shells))for(const [n,p] of [...Object.entries(PROMPTS),['newlineRaw',NL]])if(sh==='ps51'||['quotes','bsQuote','trailBs'].includes(n))add(t,sh,v,n==='newlineRaw'?'pi':'gemini',n,p,{setup:true,raw:n==='newlineRaw'})
  if(mode==='dash')for(const v of variants)for(const sh of Object.keys(shells))for(const [n,p] of [['dashFlag','-v crashes on start'],['dashdash','--help me with this'],['plain','Reply OK']])for(const setup of [false,true])for(const [agent,cmd] of [['opencode','opencode run'],['opencode2','opencode2 run']])add(t,sh,v,agent,n,p,{setup,override:{[agent]:cmd}})
 }
 const mods=Object.fromEntries(trees.map(t=>[t,require(path.join(L.ROOT,'out',t+'-launch.cjs'))]));let k=0
 const res=await L.pool(jobs,P,async j=>{const m=mods[j.tree],id=++k;const plan=m.buildAgentStartupPlan({agent:j.agent,prompt:j.prompt,cmdOverrides:j.override??{},platform:'win32',shell:'powershell'})
  let line=plan.launchCommand;if(j.raw)line=`${j.agent} ${m.quotePowerShellLiteral(j.prompt)}`;else if(plan.followupPrompt!==null)return{...j,ok:null,why:'typed after start'}
  const out=path.join(L.W,'cap',`${process.pid}-${id}.json`);fs.mkdirSync(path.dirname(out),{recursive:true})
  const env={...L.cleanEnv(L.home('run'),[path.join(bin,j.variant),L.NODEDIR]),CAP_OUT:out,ORCA_OMP_FRESH_CONFIG:cfg,...plan.env};const spawnShell=shells[j.shell];const cwd=L.W;let start=line,agent=j.agent
  if(j.setup){const runner=path.join(L.W,'setup-runner.cmd');fs.writeFileSync(runner,'@exit /b 0\r\n');const s=m.createSequencedSetupAgentCommands({runnerScriptPath:runner,startupCommand:line,launchAgent:j.agent,platform:'windows',nonce:'n'+process.pid+'x'+id})
   const [p,...a]=s.setupCommand.split(' ');const r=await L.run(p,a,{env:{...env,...s.setupEnv},cwd});if(r.code)return{...j,ok:false,why:'setup '+r.e.slice(0,200)};Object.assign(env,s.startupEnv);start=s.startupCommand}
  const at=m.buildWindowsPowerShellSpawnAttempts({shellPath:spawnShell,cwd,defaultCwd:cwd,startupCommand:start,launchAgent:agent})[0]
  if(!at.startupCommandDeliveredInShellArgs)return{...j,ok:false,why:'not in shell args'}
  if(at.shellPath.toLowerCase()!==spawnShell.toLowerCase())return{...j,ok:false,why:'shell '+at.shellPath}
  const r=await L.run(at.shellPath,at.shellArgs,{env,cwd});let got=null;try{got=JSON.parse(fs.readFileSync(out,'utf8'))}catch{}
  const tok=m.tokenizeStartupCommand(line,'powershell');const want=j.agent==='omp'?null:tok.tokens.slice(1)
  const ok=!!got&&(want?JSON.stringify(got)===JSON.stringify(want):got.at(-1)===j.prompt&&got.length===4)&&got.at(-1)===j.prompt
  return{...j,ok,got,want,line,sent:at.startupCommand,err:got?undefined:(r.e+r.o).slice(0,300)}})
 fs.writeFileSync(path.join(L.W,`res-${mode}.json`),JSON.stringify(res,null,1))
 const g={};for(const r of res){const key=[r.tree,r.shell,r.variant,r.setup?'setup':'direct'].join(' ');(g[key]??={ok:0,n:0,typed:0,bad:[]});if(r.ok===null){g[key].typed++;continue}g[key].n++;r.ok?g[key].ok++:g[key].bad.push(r.agent+':'+r.name)}
 for(const [a,b] of Object.entries(g))console.log(a,`${b.ok}/${b.n}`,b.typed?`typed ${b.typed}`:'','BAD:',b.bad.join(' '))
 const badTree=trees.at(-1);for(const r of res.filter(r=>r.tree===badTree&&r.ok===false).slice(0,12))console.log('DETAIL',JSON.stringify({s:r.shell,v:r.variant,a:r.agent,n:r.name,setup:r.setup,got:r.got,want:r.want,why:r.why,err:r.err}))
})().catch(e=>{console.error(e);process.exit(1)})
