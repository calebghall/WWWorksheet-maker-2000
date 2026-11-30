/* vis.eighths, vis.fshare, vis.decmodel, vis.decops (vis-models.js): answers recomputed from the numbers each problem stores. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','WWWorksheet-maker-2000.html'),'utf8');
const js=html.split('<script>')[1].split('</script>')[0].split('/*==DOM==*/')[0];
const ctx={Math,console,globalThis:null};ctx.globalThis=ctx;vm.createContext(ctx);vm.runInContext(js,ctx);
const SP=ctx.__SP,bad=[];let n=0;const IDS=['eighths','fshare','decmodel','decops'];
const NAME={2:'halves',4:'fourths',8:'eighths'},pad=v=>(v<10?'0':'')+v;
function chk(p,id,L){n++;const e=m=>bad.push(`${id} L${L}: ${m} ${JSON.stringify(p).slice(0,200)}`);
 if(!p||!p.sig||!p.win||!p.hin||p.prompt.length>42)return e('shape');if(/NaN|undefined|\[object/.test(JSON.stringify(p)))e('junk');if(p.win>3.32)e('wide');
 if(id==='eighths'){if(p.kind==='more'){const[a,b]=p.pair;if(a===b)e('pair');const big=a<b?0:1,ans=p.larger?'AB'[big]:'AB'[1-big];if(p.ans!==ans)e('more');}
  else if(p.kind==='shade'){if(p.n!==8||p.k<1||p.k>7||p.ans!==String(p.k)||(L===1&&p.k!==1)||!p.prompt.includes(p.k+' eighth'))e('shade');}
  else if(p.kind==='whole'){if(p.ans!==String(p.n)||![2,4,8].includes(p.n))e('whole');}
  else if(p.kind==='name'){if(p.ans!==NAME[p.n]||(L===1&&p.n===2))e('name');}else e('kind');}
 if(id==='fshare'){if(p.kind==='one'){if(p.ans!=='1/'+p.n||(L===1&&![2,3,4].includes(p.n))||![2,3,4,6,8].includes(p.n)||!p.txt.startsWith(p.n+' friends share 1 '))e('one');}
  else if(p.kind==='set'){if(p.m!==p.n*p.k||p.ans!==p.k+' 1/'+p.n||p.k<2||p.k>5||p.m>24||!p.txt.includes(p.m+' counters')||!p.txt.startsWith(p.n+' friends'))e('set');if(L===3&&![3,4,6,8].includes(p.n))e('L3 n');}else e('kind');}
 if(id==='decmodel'){if(p.kind==='tenths'||p.kind==='shadet'){if(p.t<1||p.t>9||p.ans!=='0.'+p.t)e('tenths');}
  else if(p.kind==='grid'||p.kind==='shadeg'){if(p.N<1||p.N>99||p.N%10===0||p.ans!=='0.'+pad(p.N))e('grid');if(p.kind==='shadeg'&&!p.prompt.includes('0.'+pad(p.N)))e('shadeg prompt');}
  else if(p.kind==='grid2'){if(p.N%10===0||p.N<5||p.N>95||p.ans!=='1.'+pad(p.N))e('grid2');}
  else if(p.kind==='money'){const v=(p.d*100+p.di*10+p.pe)/100;if(p.di<1||p.di>8||p.pe<1||p.pe>8||p.d>2||Number(p.ans)!==v||p.ans!==`${p.d}.${p.di}${p.pe}`)e('money');}else e('kind');}
 if(id==='decops'){if(p.kind==='bars'){if(p.ans!==(p.k*p.t/10).toFixed(1)||p.k<2||p.t<2)e('bars');}
  else if(p.kind==='group'){if(Number(p.dividend)!==Math.round(p.g*p.q)/10||p.ans!==String(p.q)||Math.abs(Number(p.dividend)/(p.g/10)-p.q)>1e-9||p.per*(p.g*22+10)>290)e('group');}
  else if(p.kind==='area'||p.kind==='make'){if(p.ans!==(p.r*p.c/100).toFixed(2)||(L===2&&p.kind!=='area')||(L===3&&p.kind!=='make')||p.r>9||p.c>9)e('area');}else e('kind');}
}
for(const L of [1,2,3])for(const id of IDS)for(let i=0;i<600;i++)chk(SP.VGEN[id](SP.rngFrom('MD'+i+id),L),id,L);
for(const id of IDS){if(SP.defaults().vis.types[id]!==false)bad.push('default on '+id);
 for(const L of [1,2,3]){const sg=new Set();for(let i=0;i<400;i++)sg.add(SP.VGEN[id](SP.rngFrom('MV'+i+id),L).sig);if(sg.size<8)bad.push(`variety ${id} L${L} ${sg.size}`);
  const s=SP.defaults();s.module='vis';s.seed='M7'+id;s.pages=2;s.arPerPage=12;s.vis.level=L;
  for(const key of [false,true]){s.key=key;for(const t of Object.keys(s.vis.types))s.vis.types[t]=t===id;const out=SP.renderAll(s);if(/NaN|undefined|null|\[object/.test(out))bad.push(`junk render ${id} L${L} key${key}`);}}}
console.log('model problems checked',n,'; issues',[...new Set(bad)].slice(0,10),bad.length);process.exit(bad.length?1:0);
