/* vis.solidattr, vis.solidstack, vis.sqrect (vis-solids.js): answers recomputed from an independent attribute table. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','WWWorksheet-maker-2000.html'),'utf8');
const js=html.split('<script>')[1].split('</script>')[0].split('/*==DOM==*/')[0];
const ctx={Math,console,globalThis:null};ctx.globalThis=ctx;vm.createContext(ctx);vm.runInContext(js,ctx);
const SP=ctx.__SP,bad=[];let n=0;
const IDS=['solidattr','solidstack','sqrect'];
const F={cube:6,rprism:6,tprism:5,cylinder:2,cone:1,sphere:0},NM={cube:'cube',rprism:'rectangular prism',tprism:'triangular prism',cylinder:'cylinder',cone:'cone',sphere:'sphere'};
const CURVED=k=>['cylinder','cone','sphere'].includes(k);
const RULE={'has a curved surface and 2 flat faces':k=>CURVED(k)&&F[k]===2,'has no flat faces':k=>F[k]===0,'has 5 flat faces':k=>F[k]===5,'has 1 flat face and a curved surface':k=>CURVED(k)&&F[k]===1,'has faces that are all squares':k=>k==='cube','has only flat faces and 2 of them are triangles':k=>k==='tprism'};
const CLUEFACE={cube:'6 flat faces',rprism:'6 flat faces',tprism:'5 flat faces',cylinder:'2 flat faces',cone:'1 flat face',sphere:'no flat faces'};
const RECT=['square','rectangle'];
function chk(p,id,L){n++;const e=m=>bad.push(`${id} L${L}: ${m} ${JSON.stringify(p).slice(0,220)}`);
 if(!p||!p.sig||!p.win||!p.hin)return e('shape');if(/NaN|undefined|\[object/.test(JSON.stringify(p)))e('junk');if(p.win>3.32)e('too wide');
 if(id==='solidattr'){
  if(L===1){const k=p.k;if(p.variant==='faces'&&p.ans!==String(F[k]))e('faces');if(p.variant==='curved'&&p.ans!==(CURVED(k)?'yes':'no'))e('curved');
   if(p.variant==='roll'&&(k==='cone'||p.ans!==(['cylinder','sphere'].includes(k)?'yes':'no')))e('roll');if(!['faces','curved','roll'].includes(p.variant))e('variant');}
  if(L===2){const f=RULE[p.rule];if(p.txt!=='It '+p.rule+'.')e('txt');if(!f)return e('rule');const m=p.list.filter(f);if(p.list.length!==3||new Set(p.list).size!==3||m.length!==1||String(p.list.indexOf(m[0]))!==p.ans)e('pick not unique');}
  if(L===3){if(!p.clue.includes(CLUEFACE[p.k])||p.ans!==NM[p.k]||p.opts.length!==3||new Set(p.opts).size!==3||!p.opts.includes(p.ans))e('name');
   const same=Object.keys(F).filter(k=>p.clue.includes(CLUEFACE[k]));if(same.length>1&&!(p.k==='cube'||p.k==='rprism')&&same.length>2)e('clue ambiguous');
   if(p.k==='cube'&&!/square/.test(p.clue))e('cube clue');if(p.k==='rprism'&&!/not all (are )?squares/.test(p.clue))e('rprism clue');}}
 if(id==='solidstack'){if(p.list.length!==L+1)e('size');if(p.top.join()!==p.list.slice().reverse().join())e('order');
  if(p.list.slice(0,-1).some(k=>!['cube','rprism','cylinder'].includes(k)))e('unstable base');
  if(p.variant==='top'&&p.ans!==NM[p.top[0]])e('top');if(p.variant==='count'){const c=p.top.filter(k=>k===p.kind).length;if(c<1||p.ans!==String(c))e('count');}
  if(p.variant==='curved'&&p.ans!==String(p.top.filter(CURVED).length))e('curved');if(p.variant==='names'&&p.ans!==p.top.map(k=>NM[k]).join(', '))e('names');}
 if(id==='sqrect'){if(p.variant==='ring'){const idx=p.items.map((k,i)=>RECT.includes(k)?i:-1).filter(i=>i>=0).join(' ');if(p.ans!==idx||!p.items.includes('square')||!p.items.includes('rectangle')||p.items.length!==4)e('ring');if(L===1&&p.rots.some(r=>r))e('L1 rot');}
  else if(p.variant==='yn'){if(p.ans!==(RECT.includes(p.shape)?'yes':'no'))e('yn');}else e('variant');}
}
for(const L of [1,2,3])for(const id of IDS)for(let i=0;i<600;i++)chk(SP.VGEN[id](SP.rngFrom('SO'+i+id),L),id,L);
for(const id of IDS){const d=SP.defaults();if(d.vis.types[id]!==false)bad.push('default on '+id);
 for(const L of [1,2,3]){const sg=new Set();for(let i=0;i<400;i++)sg.add(SP.VGEN[id](SP.rngFrom('SV'+i+id),L).sig);if(sg.size<8)bad.push(`variety ${id} L${L} ${sg.size}`);
  const s=SP.defaults();s.module='vis';s.seed='S7'+id;s.pages=2;s.arPerPage=12;s.vis.level=L;
  for(const key of [false,true]){s.key=key;for(const t of Object.keys(s.vis.types))s.vis.types[t]=t===id;const out=SP.renderAll(s);if(/NaN|undefined|null|\[object/.test(out))bad.push(`junk render ${id} L${L} key${key}`);}}}
console.log('solids problems checked',n,'; issues',[...new Set(bad)].slice(0,10),bad.length);process.exit(bad.length?1:0);
