// 把每一步、每个小实验的代码面板抄出来真的跑，和注释里写的数比。node tools/panel.js [0 1 …]
const {open,PAGE}=require('./lib.js'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{
  const want=process.argv.slice(2),list=want.length?want:Object.keys(PAGE),all=[];
  for(const n of list){
    const {b,p,errs,step,w}=await open(PAGE[n],{rm:true}),BOX=['#own:not([hidden]) button','.ctrl button:not(:disabled)'];
    const grab=async tag=>{await w(350);all.push({n:`第${n}层 ${tag}`,c:await p.evaluate(()=>document.querySelector('#code').dataset.src)})};
    const press=async tag=>{
      for(const B of BOX){const m=await p.$$eval(B,a=>a.length);for(let j=0;j<m;j++){const q=(await p.$$(B))[j];if(!q||!await q.isVisible()||!await q.isEnabled())continue;await q.click();await grab(`${tag}，按钮 ${j}`)}}
      for(const s of await p.$$eval('#own:not([hidden]) input[type=range]',a=>a.map(e=>'#'+e.id)))for(const v of ['min','max','mid']){await p.evaluate(([s,v])=>{const e=document.querySelector(s);if(!e)return;e.value=v==='mid'?(+e.min+ +e.max)/2:e[v];e.dispatchEvent(new Event('input',{bubbles:true}))},[s,v]);await grab(`${tag} ${s} ${v}`)}
    };
    const k=await p.$$eval('#dots button',a=>a.length);for(let i=0;i<k;i++){await step(i);await grab(`第 ${i} 步`);await press(`第 ${i} 步`)}
    for(const x of await p.$$eval('[data-try]',a=>a.map(e=>e.dataset.try))){await p.click(`[data-try=${x}]`);await grab('小实验 '+x);await press('小实验 '+x)}
    if(errs.length)console.log(PAGE[n],'报错',errs);await b.close();
  }
  const uniq=[...new Map(all.map(a=>[a.c,a])).values()];
  try{process.stdout.write(execFileSync('python3',[path.join(__dirname,'panel_run.py')],{input:JSON.stringify(uniq),maxBuffer:1<<28}))}catch(e){process.stdout.write(e.stdout||String(e));process.exit(1)}
})();
