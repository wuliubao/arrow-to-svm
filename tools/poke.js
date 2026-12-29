// 把每一页能点的都点一遍、能拉的都拉到头，看有没有报错、有没有冒出 NaN、有没有横向滚动条。node tools/poke.js [0 1 …] [m 手机尺寸]
const {open,PAGE}=require('./lib.js');
(async()=>{
  const a=process.argv.slice(2),m=a.includes('m'),list=a.filter(v=>v!=='m');let bad=0;
  for(const n of list.length?list:Object.keys(PAGE)){
    const {b,p,errs,step,w}=await open(PAGE[n],m?{w:390,h:844}:{w:1280,h:860}),nan=new Set(),wide=new Set();let clicks=0;
    const look=async tag=>{const [t,x]=await p.evaluate(()=>[[...document.querySelectorAll('.panel,.ctrl,.rd,#insetT,.nv-labels,#code')].map(e=>e.innerText).join('\n'),document.documentElement.scrollWidth-innerWidth]),q=/.{0,16}(NaN|undefined|Infinity).{0,16}/.exec(t);if(q)nan.add(tag+'：'+q[0]);if(x>0)wide.add(tag+' 宽出去 '+x)};
    const poke=async tag=>{
      for(const box of ['#own:not([hidden]) button','.ctrl button:not(:disabled)']){const k=await p.$$eval(box,e=>e.length);for(let i=0;i<k;i++){const q=(await p.$$(box))[i];if(!q||!await q.isVisible()||!await q.isEnabled())continue;await q.click();clicks++;await w(140);await look(`${tag} 按钮 ${i}`)}}
      for(const s of await p.$$eval('.ctrl input[type=range]:not(:disabled),#own:not([hidden]) input[type=range]',e=>e.map(x=>'#'+x.id)))for(const v of ['min','max','mid']){await p.evaluate(([s,v])=>{const e=document.querySelector(s);if(!e||e.disabled)return;e.value=v==='mid'?(+e.min+ +e.max)/2:e[v];e.dispatchEvent(new Event('input',{bubbles:true}))},[s,v]);clicks++;await w(170);await look(`${tag} ${s} ${v}`)}
    };
    const k=await p.$$eval('#dots button',e=>e.length);for(let i=0;i<k;i++){await step(i);await w(500);await look(`第 ${i} 步`);await poke(`第 ${i} 步`)}
    for(const x of await p.$$eval('[data-try]',e=>e.map(q=>q.dataset.try))){await p.click(`[data-try=${x}]`);await w(500);await look(x);await poke(x)}
    await step(0);await p.click('#play');await w(1500);await p.click('#play');if(errs.length||nan.size||wide.size)bad=1;
    console.log(`第${n}层${m?'（手机）':''}：动了 ${clicks} 下，`,errs.length?[...new Set(errs)]:'没有报错',nan.size?[...nan]:'没有 NaN',wide.size?[...wide]:'不宽');await b.close();
  }
  process.exit(bad);
})();
