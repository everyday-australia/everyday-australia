// Sleepy Possum games: skill games only (no gambling, no chance-based purchases, no ads).
(function(){
const root=document.getElementById('game'); if(!root) return;
const G=root.dataset.g;
const $=(t,a={},...k)=>{const n=document.createElement(t);for(const x in a){if(x==='on')for(const ev in a.on)n.addEventListener(ev,a.on[ev]);else if(x==='cls')n.className=a[x];else n.setAttribute(x,a[x]);}k.flat().forEach(c=>n.append(c));return n;};
const store={get(k,d){try{const v=localStorage.getItem('ea_game_'+k);return v===null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem('ea_game_'+k,JSON.stringify(v));}catch(e){}}};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const status=$('p',{cls:'gstatus',role:'status','aria-live':'polite'});
const best=(k,v,lower)=>{const b=store.get(k,null);if(v===undefined)return b;if(b===null||(lower?v<b:v>b)){store.set(k,v);return true;}return false;};
const btn=(t,f,c)=>$('button',{type:'button',cls:'btn'+(c?' '+c:''),on:{click:f}},t);

// ---------- Sudoku ----------
function sudoku(){
 const ok=(b,i,v)=>{const r=Math.floor(i/9),c=i%9;for(let k=0;k<9;k++){if(b[r*9+k]===v||b[k*9+c]===v)return false;}const br=r-r%3,bc=c-c%3;for(let y=0;y<3;y++)for(let x=0;x<3;x++)if(b[(br+y)*9+bc+x]===v)return false;return true;};
 const solve=(b,count)=>{const i=b.indexOf(0);if(i<0)return 1;let n=0;for(const v of (count?[1,2,3,4,5,6,7,8,9]:shuffle([1,2,3,4,5,6,7,8,9]))){if(ok(b,i,v)){b[i]=v;n+=solve(b,count);if(!count&&n)return n;if(n>1){b[i]=0;return n;}b[i]=0;}}return n;};
 let sol,puz,cur,sel=-1,mistakes=0,t0;
 const grid=$('div',{cls:'sgrid',role:'grid','aria-label':'Sudoku grid'});
 const lvl=$('select',{'aria-label':'Difficulty'},$('option',{value:'36'},'Easy'),$('option',{value:'46'},'Medium'),$('option',{value:'52'},'Hard'));
 const pad=$('div',{cls:'spad'});
 function make(){const b=Array(81).fill(0);solve(b,false);sol=b.slice();puz=b.slice();let holes=+lvl.value;for(const i of shuffle([...Array(81).keys()])){if(holes<=0)break;const keep=puz[i];puz[i]=0;const t=puz.slice();if(solve(t,true)!==1){puz[i]=keep;}else holes--;}cur=puz.slice();mistakes=0;sel=-1;t0=Date.now();draw();status.textContent='Fill every row, column and 3×3 box with 1 to 9.';}
 function draw(){grid.innerHTML='';cur.forEach((v,i)=>{const r=Math.floor(i/9),c=i%9;const d=$('button',{type:'button',cls:'sc'+(puz[i]?' fixed':'')+(i===sel?' sel':'')+(sel>=0&&cur[sel]&&v===cur[sel]?' same':'')+(v&&v!==sol[i]?' bad':'')+(c%3===2&&c<8?' br':'')+(r%3===2&&r<8?' bb':''),'aria-label':`Row ${r+1} column ${c+1} ${v||'empty'}`,on:{click:()=>{sel=i;draw();}}},v?String(v):'');grid.append(d);});}
 function put(v){if(sel<0||puz[sel])return;cur[sel]=v;if(v&&v!==sol[sel]){mistakes++;status.textContent=`Not quite. Mistakes: ${mistakes}`;}draw();if(cur.every((x,i)=>x===sol[i])){const s=Math.round((Date.now()-t0)/1000);const nb=best('sudoku'+lvl.value,s,true);status.textContent=`Solved in ${Math.floor(s/60)}m ${s%60}s with ${mistakes} mistakes.`+(nb?' New best time!':'');}}
 for(let v=1;v<=9;v++)pad.append(btn(String(v),()=>put(v),'alt'));pad.append(btn('Clear',()=>put(0),'alt'));
 document.addEventListener('keydown',e=>{if(sel<0)return;if(/^[1-9]$/.test(e.key))put(+e.key);else if(e.key==='Backspace'||e.key==='Delete'||e.key==='0')put(0);else{const m={ArrowUp:-9,ArrowDown:9,ArrowLeft:-1,ArrowRight:1}[e.key];if(m!==undefined){sel=Math.min(80,Math.max(0,sel+m));draw();e.preventDefault();}}});
 root.append($('div',{cls:'gbar'},lvl,btn('New puzzle',make),btn('Hint',()=>{const e=cur.findIndex((v,i)=>v!==sol[i]);if(e<0)return;sel=e;put(sol[e]);status.textContent='Hint used.';},'alt')),grid,pad,status);make();
}

// ---------- Memory match ----------
function memory(){
 const PIC={"Sun": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><circle cx=\"24\" cy=\"24\" r=\"10\" fill=\"#fbbf24\"/><g stroke=\"#fbbf24\" stroke-width=\"3.5\" stroke-linecap=\"round\"><path d=\"M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4\"/></g></svg>", "Moon": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M30 6a18 18 0 1 0 12 30A16 16 0 0 1 30 6z\" fill=\"#7c3aed\"/></svg>", "Star": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z\" fill=\"#f59e0b\"/></svg>", "Heart": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M24 42S6 30 6 17a10 10 0 0 1 18-6 10 10 0 0 1 18 6c0 13-18 25-18 25z\" fill=\"#f43f5e\"/></svg>", "Leaf": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M8 40C8 18 20 8 42 6c0 22-10 34-30 34z\" fill=\"#22c55e\"/><path d=\"M10 38L32 16\" stroke=\"#14532d\" stroke-width=\"3\" stroke-linecap=\"round\"/></svg>", "Wave": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M2 20c7-8 12-8 18 0s11 8 18 0 8-6 8-6v26H2z\" fill=\"#38bdf8\"/><path d=\"M2 30c7-6 12-6 18 0s11 6 18 0 8-4 8-4\" stroke=\"#0369a1\" stroke-width=\"3\" fill=\"none\"/></svg>", "Mountain": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M2 42L18 12l10 16 6-8 12 22z\" fill=\"#64748b\"/><path d=\"M18 12l-5 10 5-3 5 3z\" fill=\"#fff\"/></svg>", "Tree": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><rect x=\"21\" y=\"28\" width=\"6\" height=\"16\" fill=\"#92400e\"/><circle cx=\"24\" cy=\"18\" r=\"14\" fill=\"#16a34a\"/></svg>", "Fish": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M4 24c8-12 20-12 28 0-8 12-20 12-28 0z\" fill=\"#fb923c\"/><path d=\"M30 24l14-10v20z\" fill=\"#fb923c\"/><circle cx=\"13\" cy=\"22\" r=\"2.5\" fill=\"#1e293b\"/></svg>", "Boat": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M4 32h40l-6 10H10z\" fill=\"#1d4ed8\"/><path d=\"M24 4v26H8z\" fill=\"#f8fafc\"/><path d=\"M27 10v20h13z\" fill=\"#f43f5e\"/></svg>", "House": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M4 24L24 6l20 18z\" fill=\"#ef4444\"/><rect x=\"10\" y=\"24\" width=\"28\" height=\"18\" fill=\"#fde68a\"/><rect x=\"21\" y=\"30\" width=\"7\" height=\"12\" fill=\"#92400e\"/></svg>", "Cloud": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"28\" r=\"10\" fill=\"#94a3b8\"/><circle cx=\"28\" cy=\"22\" r=\"12\" fill=\"#94a3b8\"/><circle cx=\"36\" cy=\"30\" r=\"8\" fill=\"#94a3b8\"/><rect x=\"14\" y=\"28\" width=\"24\" height=\"10\" fill=\"#94a3b8\"/></svg>", "Flower": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><g fill=\"#f472b6\"><circle cx=\"24\" cy=\"12\" r=\"7\"/><circle cx=\"36\" cy=\"22\" r=\"7\"/><circle cx=\"31\" cy=\"35\" r=\"7\"/><circle cx=\"17\" cy=\"35\" r=\"7\"/><circle cx=\"12\" cy=\"22\" r=\"7\"/></g><circle cx=\"24\" cy=\"24\" r=\"6\" fill=\"#fbbf24\"/></svg>", "Key": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><circle cx=\"14\" cy=\"24\" r=\"9\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"5\"/><path d=\"M23 24h21M36 24v8M42 24v6\" stroke=\"#eab308\" stroke-width=\"5\" stroke-linecap=\"round\"/></svg>", "Bell": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M24 6c-8 0-12 6-12 14v10l-5 6h34l-5-6V20c0-8-4-14-12-14z\" fill=\"#f59e0b\"/><circle cx=\"24\" cy=\"41\" r=\"4\" fill=\"#b45309\"/></svg>", "Umbrella": "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M4 24a20 20 0 0 1 40 0z\" fill=\"#8b5cf6\"/><path d=\"M24 24v14a5 5 0 0 1-10 0\" stroke=\"#475569\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/></svg>"};
 const ICONS=Object.keys(PIC);
 const board=$('div',{cls:'mgrid'});const size=$('select',{'aria-label':'Size'},$('option',{value:'6'},'12 cards'),$('option',{value:'8',selected:''},'16 cards'),$('option',{value:'10'},'20 cards'),$('option',{value:'12'},'24 cards'));
 let open=[],done=0,moves=0,lock=false,pairs;
 function start(){pairs=+size.value;const cards=shuffle(shuffle(ICONS.slice()).slice(0,pairs).flatMap(x=>[x,x]));board.innerHTML='';open=[];done=0;moves=0;lock=false;board.style.setProperty('--cols',pairs>8?5:4);
  cards.forEach(sym=>{const c=$('button',{type:'button',cls:'mc','aria-label':'Hidden card'},$('span',{}));c.firstChild.innerHTML=PIC[sym];c.dataset.s=sym;c.onclick=()=>{if(lock||c.classList.contains('up'))return;c.classList.add('up');c.setAttribute('aria-label',sym);open.push(c);if(open.length===2){moves++;lock=true;const [a,b]=open;if(a.dataset.s===b.dataset.s){a.classList.add('ok');b.classList.add('ok');open=[];lock=false;done++;if(done===pairs){const nb=best('memory'+pairs,moves,true);status.textContent=`All pairs found in ${moves} moves.`+(nb?' New best!':'');}else status.textContent=`Moves: ${moves}`;}else setTimeout(()=>{a.classList.remove('up');b.classList.remove('up');a.setAttribute('aria-label','Hidden card');b.setAttribute('aria-label','Hidden card');open=[];lock=false;status.textContent=`Moves: ${moves}`;},700);}};board.append(c);});
  const b=best('memory'+pairs);status.textContent='Find the matching pairs.'+(b?` Best: ${b} moves.`:'');}
 root.append($('div',{cls:'gbar'},size,btn('New game',start)),board,status);start();
}

// ---------- Word search ----------
function wordsearch(){
 const SETS={'Australian animals':['KANGAROO','KOALA','WOMBAT','EMU','PLATYPUS','ECHIDNA','DINGO','KOOKABURRA','POSSUM','WALLABY','QUOKKA','GALAH'],
  'Cities and places':['SYDNEY','MELBOURNE','BRISBANE','PERTH','ADELAIDE','HOBART','DARWIN','CANBERRA','ULURU','TASMANIA','CAIRNS','BROOME'],
  'Around the house':['KETTLE','FRIDGE','TOASTER','PILLOW','CARPET','WINDOW','GARDEN','LADDER','BUCKET','MIRROR','OVEN','SHELF'],
  'Fruit and veg':['MANGO','BANANA','APPLE','CARROT','POTATO','LEMON','PUMPKIN','SPINACH','ORANGE','GRAPE','ONION','PEAR']};
 const sel=$('select',{'aria-label':'Word list'},...Object.keys(SETS).map(k=>$('option',{value:k},k)));
 const gridEl=$('div',{cls:'wgrid'});const list=$('ul',{cls:'wlist'});
 const N=12;let grid,words,found,first=null;
 const dirs=[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]];
 function build(){words=shuffle(SETS[sel.value].slice()).slice(0,10);for(let tries=0;tries<50;tries++){grid=Array(N*N).fill('');let ok=true;for(const w of words){let placed=false;for(let t=0;t<200&&!placed;t++){const [dy,dx]=dirs[Math.floor(Math.random()*dirs.length)];const y=Math.floor(Math.random()*N),x=Math.floor(Math.random()*N);const ey=y+dy*(w.length-1),ex=x+dx*(w.length-1);if(ey<0||ey>=N||ex<0||ex>=N)continue;let fit=true;for(let k=0;k<w.length;k++){const g=grid[(y+dy*k)*N+x+dx*k];if(g&&g!==w[k]){fit=false;break;}}if(!fit)continue;for(let k=0;k<w.length;k++)grid[(y+dy*k)*N+x+dx*k]=w[k];placed=true;}if(!placed){ok=false;break;}}if(ok)break;}
  const L='ABCDEFGHIJKLMNOPRSTUW';grid=grid.map(c=>c||L[Math.floor(Math.random()*L.length)]);found=new Set();first=null;draw();status.textContent='Tap the first letter of a word, then its last letter.';}
 function draw(){gridEl.innerHTML='';gridEl.style.setProperty('--n',N);grid.forEach((ch,i)=>{gridEl.append($('button',{type:'button',cls:'wc'+(first===i?' sel':''),'data-i':i,on:{click:()=>tap(i)}},ch));});list.innerHTML='';words.forEach(w=>list.append($('li',{cls:[...found].some(k=>k.startsWith(w+':'))?'got':''},w)));
  [...found].forEach(k=>{const idx=k.split(':')[1].split(',');idx.forEach(i=>gridEl.children[+i].classList.add('hit'));});}
 function tap(i){if(first===null){first=i;draw();return;}const y1=Math.floor(first/N),x1=first%N,y2=Math.floor(i/N),x2=i%N;const dy=Math.sign(y2-y1),dx=Math.sign(x2-x1);const len=Math.max(Math.abs(y2-y1),Math.abs(x2-x1))+1;
  if((y1!==y2&&x1!==x2&&Math.abs(y2-y1)!==Math.abs(x2-x1))||len<2){first=i;draw();return;}
  const idx=[];let s='';for(let k=0;k<len;k++){const j=(y1+dy*k)*N+x1+dx*k;idx.push(j);s+=grid[j];}
  const w=words.find(w=>w===s||w===[...s].reverse().join(''));first=null;
  if(w&&![...found].some(k=>k.startsWith(w+':'))){found.add(w+':'+idx.join(','));status.textContent=found.size===words.length?'You found every word!':`Found ${w}. ${words.length-found.size} to go.`;}else status.textContent='Not a word from the list. Try again.';draw();}
 root.append($('div',{cls:'gbar'},sel,btn('New puzzle',build)),gridEl,list,status);sel.onchange=build;build();
}

// ---------- Australia quiz ----------
function quiz(){
 const Q=[['What is the capital city of Australia?','Canberra',['Sydney','Melbourne','Brisbane']],
 ['What number do you call for police, fire or ambulance in an emergency?','000',['911','999','111']],
 ['In which year did the six colonies federate to form the Commonwealth of Australia?','1901',['1788','1851','1945']],
 ['What is the capital of Tasmania?','Hobart',['Launceston','Darwin','Devonport']],
 ['What is the capital of Western Australia?','Perth',['Fremantle','Adelaide','Broome']],
 ['What is the capital of the Northern Territory?','Darwin',['Alice Springs','Katherine','Cairns']],
 ['Which is the highest mountain on mainland Australia?','Mount Kosciuszko',['Mount Everest','Mount Wellington','Uluru']],
 ['In which state or territory is Uluru?','Northern Territory',['Western Australia','South Australia','Queensland']],
 ['Off the coast of which state is most of the Great Barrier Reef?','Queensland',['New South Wales','Western Australia','Victoria']],
 ['What is Australia\'s national floral emblem?','Golden wattle',['Waratah','Kangaroo paw','Banksia']],
 ['Which two animals are on the Australian coat of arms?','Kangaroo and emu',['Koala and kookaburra','Wombat and platypus','Dingo and echidna']],
 ['How many states does Australia have?','6',['5','7','8']],
 ['What is the name of Australia\'s national anthem?','Advance Australia Fair',['Waltzing Matilda','God Save the King','Down Under']],
 ['On what date is Australia Day?','26 January',['1 January','25 April','1 July']],
 ['What is remembered on Anzac Day, 25 April?','Australians and New Zealanders who served and died in wars',['The start of Federation','The first Fleet arriving','The end of the gold rush']],
 ['Voting in federal elections is compulsory for Australian citizens aged…','18 and over',['16 and over','21 and over','25 and over']],
 ['Which river is Australia\'s longest?','Murray River',['Darling River','Yarra River','Swan River']],
 ['What does Medicare help pay for?','Health care such as doctor visits and public hospital treatment',['Car registration','Rent','School fees']],
 ['Which city is the capital of Queensland?','Brisbane',['Gold Coast','Townsville','Cairns']],
 ['What currency does Australia use?','Australian dollar',['Pound','Euro','Australian rupee']]];
 let qs,i,score,answered;
 const box=$('div',{cls:'qbox'});
 function start(){qs=shuffle(Q.slice()).slice(0,10);i=0;score=0;show();}
 function show(){box.innerHTML='';if(i>=qs.length){const nb=best('quiz',score);box.append($('h2',{},`You scored ${score} out of ${qs.length}`),$('p',{},nb?'New best score!':`Best score: ${best('quiz')} / 10`),btn('Play again',start));status.textContent='';return;}
  const [q,a,w]=qs[i];answered=false;box.append($('p',{cls:'qn'},`Question ${i+1} of ${qs.length}`),$('h2',{},q));const opts=$('div',{cls:'qopts'});
  shuffle([a,...w]).forEach(o=>{const b=$('button',{type:'button',cls:'qo'},o);b.onclick=()=>{if(answered)return;answered=true;if(o===a){score++;b.classList.add('ok');status.textContent='Correct!';}else{b.classList.add('bad');[...opts.children].find(x=>x.textContent===a).classList.add('ok');status.textContent=`The answer is ${a}.`;}box.append(btn(i+1<qs.length?'Next question':'See score',()=>{i++;show();}));};opts.append(b);});box.append(opts);status.textContent=`Score: ${score}`;}
 root.append(box,status);start();
}

// ---------- 2048 ----------
function g2048(){
 const N=4;let b,score;const el=$('div',{cls:'tgrid'});const sc=$('p',{cls:'tscore'});
 function add(){const e=b.map((v,i)=>v?-1:i).filter(i=>i>=0);if(!e.length)return;b[e[Math.floor(Math.random()*e.length)]]=Math.random()<0.9?2:4;}
 function start(){b=Array(N*N).fill(0);score=0;add();add();draw();status.textContent='Swipe or use arrow keys. Join matching tiles to reach 2048.';}
 function draw(){el.innerHTML='';b.forEach(v=>el.append($('div',{cls:'tt v'+Math.min(v,4096)},v?String(v):'')));sc.textContent=`Score: ${score}   Best: ${best('2048')||0}`;}
 function line(a){const f=a.filter(Boolean);for(let k=0;k<f.length-1;k++)if(f[k]===f[k+1]){f[k]*=2;score+=f[k];f.splice(k+1,1);}while(f.length<N)f.push(0);return f;}
 function move(d){const old=b.join();for(let r=0;r<N;r++){let idx=[];for(let c=0;c<N;c++)idx.push(d==='L'?r*N+c:d==='R'?r*N+(N-1-c):d==='U'?c*N+r:(N-1-c)*N+r);const v=line(idx.map(i=>b[i]));idx.forEach((i,k)=>b[i]=v[k]);}
  if(b.join()!==old){add();best('2048',score);draw();if(b.includes(2048)&&!b.won){b.won=1;status.textContent='You made 2048! Keep going if you like.';}
   const canMove=b.includes(0)||b.some((v,i)=>(i%N<N-1&&v===b[i+1])||(i<N*(N-1)&&v===b[i+N]));if(!canMove)status.textContent=`No moves left. Final score ${score}.`;}}
 document.addEventListener('keydown',e=>{const d={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',ArrowDown:'D'}[e.key];if(d){e.preventDefault();move(d);}});
 let sx,sy;el.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
 el.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<25)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U'));});
 el.style.touchAction='none';
 const arrows=$('div',{cls:'tarrows'},btn('←',()=>move('L'),'alt'),btn('↑',()=>move('U'),'alt'),btn('↓',()=>move('D'),'alt'),btn('→',()=>move('R'),'alt'));
 root.append($('div',{cls:'gbar'},btn('New game',start)),sc,el,arrows,status);start();
}

// ---------- Noughts and crosses ----------
function ttt(){
 const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 const win=b=>{for(const [a,c,d] of L)if(b[a]&&b[a]===b[c]&&b[a]===b[d])return b[a];return b.every(Boolean)?'draw':null;};
 const mm=(b,p)=>{const w=win(b);if(w==='O')return 10;if(w==='X')return -10;if(w==='draw')return 0;let bestV=p==='O'?-99:99;b.forEach((v,i)=>{if(v)return;b[i]=p;const s=mm(b,p==='O'?'X':'O');b[i]='';bestV=p==='O'?Math.max(bestV,s):Math.min(bestV,s);});return bestV;};
 const lvl=$('select',{'aria-label':'Difficulty'},$('option',{value:'easy'},'Easy'),$('option',{value:'hard'},'Unbeatable'),$('option',{value:'two'},'Two players'));
 let b,turn,over;const el=$('div',{cls:'xgrid'});const tally=store.get('ttt',{w:0,l:0,d:0});const tl=$('p',{cls:'tscore'});
 function start(){b=Array(9).fill('');turn='X';over=false;draw();status.textContent='You are X. Tap a square.';}
 function draw(){el.innerHTML='';b.forEach((v,i)=>el.append($('button',{type:'button',cls:'xc','aria-label':`Square ${i+1} ${v||'empty'}`,on:{click:()=>play(i)}},v)));tl.textContent=`Wins ${tally.w} · Losses ${tally.l} · Draws ${tally.d}`;}
 function end(w){over=true;if(lvl.value!=='two'){if(w==='X')tally.w++;else if(w==='O')tally.l++;else tally.d++;store.set('ttt',tally);}status.textContent=w==='draw'?'A draw.':(lvl.value==='two'?`${w} wins!`:(w==='X'?'You win!':'The computer wins.'));draw();}
 function play(i){if(over||b[i])return;b[i]=turn;let w=win(b);if(w)return end(w);if(lvl.value==='two'){turn=turn==='X'?'O':'X';status.textContent=`${turn} to play.`;return draw();}
  const free=b.map((v,k)=>v?-1:k).filter(k=>k>=0);let pick;if(lvl.value==='easy'&&Math.random()<0.6)pick=free[Math.floor(Math.random()*free.length)];else{let bv=-99;free.forEach(k=>{b[k]='O';const s=mm(b,'X');b[k]='';if(s>bv){bv=s;pick=k;}});}
  b[pick]='O';w=win(b);if(w)return end(w);draw();}
 lvl.onchange=start;root.append($('div',{cls:'gbar'},lvl,btn('New game',start)),tl,el,status);start();
}

// ---------- Maths sprint ----------
function maths(){
 const lvl=$('select',{'aria-label':'Level'},$('option',{value:'1'},'Add and subtract'),$('option',{value:'2'},'Times tables'),$('option',{value:'3'},'Mixed'));
 const box=$('div',{cls:'mbox'});let score,end,ans,timer;
 const q=()=>{const t=+lvl.value===3?1+Math.floor(Math.random()*2):+lvl.value;if(t===1){const a=1+Math.floor(Math.random()*50),b=1+Math.floor(Math.random()*50);return Math.random()<.5?[`${a} + ${b}`,a+b]:[`${Math.max(a,b)} − ${Math.min(a,b)}`,Math.abs(a-b)];}const a=2+Math.floor(Math.random()*11),b=2+Math.floor(Math.random()*11);return Math.random()<.7?[`${a} × ${b}`,a*b]:[`${a*b} ÷ ${a}`,b];};
 function start(){score=0;end=Date.now()+60000;box.innerHTML='';const qt=$('h2',{cls:'mq'});const inp=$('input',{type:'number',inputmode:'numeric','aria-label':'Your answer',cls:'minp'});const tt=$('p',{cls:'tscore'});box.append(tt,qt,inp);
  const next=()=>{const [t,a]=q();qt.textContent=t+' = ?';ans=a;inp.value='';inp.focus();};
  inp.oninput=()=>{if(+inp.value===ans&&inp.value!==''){score++;next();}};
  clearInterval(timer);timer=setInterval(()=>{const left=Math.max(0,Math.ceil((end-Date.now())/1000));tt.textContent=`Time ${left}s · Score ${score}`;if(!left){clearInterval(timer);const nb=best('maths'+lvl.value,score);box.innerHTML='';box.append($('h2',{},`Time! You answered ${score} correctly.`),$('p',{},nb?'New best!':`Best: ${best('maths'+lvl.value)}`),btn('Play again',start));}},200);next();status.textContent='Answer as many as you can in 60 seconds. Correct answers move on by themselves.';}
 root.append($('div',{cls:'gbar'},lvl,btn('Start',start)),box,status);status.textContent='Pick a level and press Start.';
}

({sudoku,memory,wordsearch,quiz,'2048':g2048,ttt,maths})[G]();
})();
