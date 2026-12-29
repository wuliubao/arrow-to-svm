// 把每一步、每个小实验的代码面板抄出来真的跑，和注释里写的数比。node tools/panel.js [0 1 …]
const {open,PAGE}=require('./lib.js'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{
  const want=process.argv.slice(2),list=want.length?want:Object.keys(PAGE),all=[];
  for(const n of list){
    const {b,p,errs,step,w}=await open(PAGE[n],{rm:true}),B='#own:not([hidden]) button';
    const grab=async tag=>{await w(350);all.push({n:`第${n}层 ${tag}`,c:await p.evaluate(()=>document.querySelector('#code').dataset.src)})};
    const press=async tag=>{const m=await p.$$eval(B,a=>a.length);for(let j=0;j<m;j++){const q=(await p.$$(B))[j];if(!q)break;await q.click();await grab(`${tag}，按钮 ${j}`)}};
    const k=await p.$$eval('#dots button',a=>a.length);for(let i=0;i<k;i++){await step(i);await grab(`第 ${i} 步`);await press(`第 ${i} 步`)}
    for(const x of await p.$$eval('[data-try]',a=>a.map(e=>e.dataset.try))){await p.click(`[data-try=${x}]`);await grab('小实验 '+x);await press('小实验 '+x)}
    if(errs.length)console.log(PAGE[n],'报错',errs);await b.close();
  }
  const uniq=[...new Map(all.map(a=>[a.c,a])).values()];
  try{process.stdout.write(execFileSync('python3',[path.join(__dirname,'panel_run.py')],{input:JSON.stringify(uniq),maxBuffer:1<<28}))}catch(e){process.stdout.write(e.stdout||String(e));process.exit(1)}
})();
