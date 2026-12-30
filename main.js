'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const panel=$('#panel'), player=$('#player');
const icons={
 play:'<path fill="currentColor" stroke="none" d="M5 4a2 2 0 0 1 3-1.7L21 10.4a1.9 1.9 0 0 1 0 3.2L8 21.7A2 2 0 0 1 5 20Z"/>',
 pause:'<path stroke-width="4" d="M7 4v16M17 4v16"/>',
 left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
 settings:'<path d="M9.5 3 10 1.8h4L14.6 4 17 5.5l2.3-.5 2.1 3.6-1.7 1.8v3.2l1.7 1.8-2.1 3.6-2.3-.5-2.4 1.4-.6 2.3h-4l-.6-2.3L7 18.5l-2.3.5-2.1-3.6 1.7-1.8v-3.2L2.6 8.6 4.7 5 7 5.5 9.4 4Z"/><circle cx="12" cy="12" r="3.5"/>',
 search:'<circle cx="10.7" cy="10.7" r="7.5"/><path d="m16.3 16.3 5 5"/>',
 globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>',
 bookmark:'<path d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.8L5 21Z"/>',
 info:'<circle cx="12" cy="12" r="9.3"/><path d="M12 11v5m0-9v.3" stroke-width="2.2"/>',
 grid:'<g fill="currentColor" stroke="none"><rect x="2" y="2" width="8.5" height="8.5" rx="1.5"/><rect x="13.5" y="2" width="8.5" height="8.5" rx="1.5"/><rect x="2" y="13.5" width="8.5" height="8.5" rx="1.5"/><rect x="13.5" y="13.5" width="8.5" height="8.5" rx="1.5"/></g>',
 list:'<path d="M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13" stroke-width="2.3"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 exit:'<path d="M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3"/>',
 add:'<path d="M4 12h16M12 4v16"/>',
 link:'<path d="M14 3h7v7m0-7L10 14m0-10H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-5"/>',
 edit:'<path d="M14 5 18 1l5 5-4 4-11 11-6 1 1-6ZM14 5l5 5"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 history:'<path d="M3 11a9 9 0 1 1 2 6m-2-6V5m0 6h5m4-4v5l4 2"/>',
 chat:'<path d="M3 6q0-3 3-3h12q3 0 3 3v9q0 3-3 3h-9l-6 4z"/><path d="M8 9h8m-8 4h5"/>'
};
const svg=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[n]+'</svg>';
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const key='kai.studio.1', read=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}};
const state={favorites:[],language:0,layout:'grid',visits:{},custom:[],overrides:{},rotate:!matchMedia('(prefers-reduced-motion:reduce)').matches,...read()};
function save(){try{localStorage.setItem(key,JSON.stringify(state));return true}catch{return false}}
const t=(ko,en)=>state.language?en:ko, pick=pair=>pair[+state.language]||pair[0];
const home=$('#main'),getGame=id=>[...games,...state.custom].find(g=>g.id===id);
const split=(s)=>esc(s).replaceAll('\n','<br>');
const button=(cmd,icon,label,cl='icon',extra='')=>`<button type="button" data-action="${cmd}" class="${cl}" aria-label="${esc(label)}" title="${esc(label)}" ${extra}>${icon?svg(icon):''}${cl.includes('btn')||cl.includes('plain')?esc(label):''}</button>`;
const current=g=>state.overrides[g.id]||g;
const linkOf=g=>current(g).url, isOutside=g=>!!current(g).external;
const order=['pawn','dice','iksan'];
let selected=0,page='home',autotime,toasttime;
function toast(message){let a=$('#toast');a.textContent=message;a.className='show';clearTimeout(toasttime);toasttime=setTimeout(()=>a.className='',1900)}
function showPanel(content){
 panel.innerHTML=button('close','close',t('닫기','Close'),'icon close')+content;
 if(!panel.open)panel.showModal();panel.scrollTop=0;
}
function modal(title,content){showPanel(`<div class="inside"><h2 id="panelHeading">${esc(title)}</h2>${content}</div>`)}
function meta(g){return `<div class="meta">${esc(pick(g.genre))}${current(g).version?'<span class="version">v'+esc(current(g).version)+'</span>':''}</div>`}
function playBtn(g,small=false){
 let label=t('바로 플레이','Play now'),aria=pick(g.title)+' '+label+(isOutside(g)?t(' (새 탭)',' (new tab)'):'');
 return `<a class="${small?'icon playSmall':'btn primary'}" href="${esc(linkOf(g))}" ${isOutside(g)?'target="_blank" rel="noopener noreferrer"':''} data-action="play:${g.id}" aria-label="${esc(aria)}" title="${esc(aria)}">${svg('play')}${small?'':label}</a>`
}
function favBtn(g,big=false){
 let v=state.favorites.includes(g.id),s=v?t('즐겨찾기 해제','Unsave'):t('즐겨찾기','Save');
 return button('fav:'+g.id,'bookmark',big?s:pick(g.title)+' '+s,(big?'btn':'icon fav')+(v?' liked':''),'aria-pressed="'+v+'"')
}
function showDetail(g){
 let label=pick(g.title);
 showPanel(`<div class="featureImg"><img src="${esc(g.hero||g.cover)}" alt=""></div>
 <div class="inside"><h2 id="panelHeading">${esc(label)}</h2>${meta(g)}
 <p>${esc(pick(g.line))}</p><div class="act">${playBtn(g)}${favBtn(g,true)}</div>
 <small>${isOutside(g)?t('새 탭에서 기존 사이트의 저장 기록으로 플레이합니다.','Opens the original site in a new tab with its own saves.'):t('이 브라우저에 진행 기록이 저장됩니다.','Progress stays in this browser. Games are in Korean.')}</small>
 ${g.guide?'<h3>'+t('플레이 방법','How to play')+'</h3><p>'+esc(pick(g.guide))+'</p>':''}
 ${g.note&&!state.overrides[g.id]?'<h3>'+esc(pick(g.note))+' · v'+esc(g.version)+'</h3><p>'+esc(pick(g.update))+'</p>':''}
 </div>`)
}
function search(){
 modal(t('게임 검색','Search games'),`<label class="searchRow">${svg('search')}<input id="search" aria-label="${t('게임 검색','Search games')}" autocomplete="off" placeholder="${t('게임 이름 또는 장르','Title or genre')}"></label><div id="results"></div>`);
 const input=$('#search'),box=$('#results');function results(){
 let s=input.value.trim().toLowerCase().replaceAll(' ','');
 box.innerHTML=[...games,...state.custom].filter(g=>[...g.title,...g.genre,g.id].join('').toLowerCase().replaceAll(' ','').includes(s)).map(g=>`<button class="result" data-action="info:${g.id}"><img class="thumb" src="${esc(g.cover)}" alt=""><span>${esc(pick(g.title))}<small>${esc(pick(g.genre))}</small></span></button>`).join('')||`<p class="muted">${t('일치하는 게임이 없습니다.','No matching games.')}</p>`
 }
 input.oninput=results;input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)box.querySelector('button')?.click()};results();input.focus()
}
function delay(){clearTimeout(autotime);if(page==='home'&&state.rotate)autotime=setTimeout(()=>{if(!document.hidden&&!panel.open&&!player.open&&!$('.hero')?.matches(':hover,:focus-within'))slide(1);else delay()},12000)}
function slide(inc=0){
 selected=(selected+inc+order.length)%order.length;
 const g=getGame(order[selected]);if(!$('.hero'))return;
 $('.hero').className='hero '+g.id;
 $$('.back').forEach((el,i)=>el.classList.toggle('active',i===selected));
 $('.heroCopy').innerHTML=`<div class="eyebrow">STUDIO PICK</div><h1>${esc(pick(g.title))}</h1><p>${split(pick(g.line))}</p><div class="act">${playBtn(g)}${button('info:'+g.id,'info',t('상세 정보','Details'),'btn glass')}</div>`;
 $$('.dot').forEach((el,i)=>el.setAttribute('aria-pressed',i===selected));
 delay()
}
function featured(){
 return `<section class="hero" aria-label="${t('추천 게임','Featured games')}">
 ${order.map(id=>`<div class="back ${id}" style="background-image:url('${getGame(id).hero||getGame(id).cover}')"></div>`).join('')}
 <div class="heroCopy"></div><div class="controls"><div class="indicators">
 ${order.map((id,i)=>button('slide:'+i,'',pick(getGame(id).title),'dot')).join('')}
 ${button('rotate',state.rotate?'pause':'play',state.rotate?t('자동 전환 멈추기','Pause slideshow'):t('자동 전환 켜기','Resume slideshow'),'pause')}</div>
 <div class="arrows">${button('prev','left',t('이전 추천 게임','Previous game'))}${button('next','right',t('다음 추천 게임','Next game'))}</div></div></section>`
}
function tile(g){return `<article class="game"><div class="media"><img src="${esc(g.cover)}" alt=""></div>${favBtn(g)}
 <div class="details"><div><h3><button class="openGame" data-action="info:${g.id}">${esc(pick(g.title))}</button></h3>${meta(g)}</div>${playBtn(g,true)}</div></article>`}
function library(){
 const items=[...games,...state.custom].filter(g=>page==='home'||state.favorites.includes(g.id));
 return `<section class="${page==='home'?'':'subpage'}"><div class="libraryBar"><h2>${page==='home'?t('전체 게임','All games'):t('즐겨찾기','Saved games')} <span class="count">${items.length}</span></h2>
 <div class="switch">${['grid','list'].map((k,i)=>button('view:'+k,k,i?t('목록 보기','List view'):t('격자 보기','Grid view'),'','aria-pressed="'+(state.layout===k)+'"')).join('')}</div></div>
 ${items.length?'<div class="'+state.layout+'">'+items.map(tile).join('')+'</div>':`<div class="empty">${svg('bookmark')}<h3>${t('즐겨찾기가 비어 있어요','No saved games yet')}</h3><p>${t('게임 표지의 북마크를 눌러 여기에 모아 보세요.','Use the bookmark on any cover to save a game here.')}</p><a href="#home" class="btn">${t('게임 둘러보기','Browse games')}</a></div>`}</section>`
}
function updates(){
 return `<section class="feed"><div class="libraryBar"><h2>${t('업데이트','Updates')}</h2></div>${['iksan','pawn','dice'].map(id=>{
 const g=getGame(id);return `<article><button class="media" data-action="info:${id}" aria-label="${pick(g.title)}"><img src="${g.cover}" alt=""></button><div><div class="meta">${pick(g.title)}<span class="version">v${g.version}</span></div><h3>${pick(g.note)}</h3><p>${pick(g.update)}</p></div>${playBtn(g,true)}</article>`
 }).join('')}</section>`
}
document.addEventListener('error',e=>{const i=e.target;if(i.tagName==='IMG'&&i.getAttribute('src')!=='art/harbor.webp')i.src='art/harbor.webp'},true);
function render(){
 document.documentElement.lang=t('ko','en');
 document.title='KAI Studio · '+t('게임 라이브러리','Games');
 page=location.hash.slice(1);if(!['saved','updates'].includes(page))page='home';
 $('#nav').innerHTML=['home','saved','updates'].map((id,i)=>`<a href="#${id}" ${id===page?'aria-current="page"':''}>${[t('게임','Games'),t('즐겨찾기','Saved'),t('업데이트','Updates')][i]}</a>`).join('');
 $('#tools').innerHTML=button('search','search',t('게임 검색','Search games'))+'<span class="pipe"></span>'+button('lang','globe',t('KO','EN'),'plain lang')+button('settings','settings',t('게임 관리','Manage games'));
 $('#footer').innerHTML=`<span>© 2026 KAI Studio</span><a href="https://github.com/superedbull/Kai_Studio/issues" target="_blank" rel="noopener noreferrer">${svg('chat')}${t('의견 보내기','Feedback')}</a>`;
 home.innerHTML=page==='updates'?updates():(page==='home'?featured():'')+library();
 if(page==='home'){
 slide();let start;const h=$('.hero');h.ontouchstart=e=>{start=e.touches[0]};h.ontouchend=e=>{if(!start)return;let p=e.changedTouches[0],dx=p.clientX-start.clientX;if(Math.abs(dx)>52&&Math.abs(dx)>1.7*Math.abs(p.clientY-start.clientY))slide(dx<0?1:-1);start=null};
 }else clearTimeout(autotime)
}
let playing=null,tick=0;
function logTime(){
 if(!playing||!tick)return;
 const now=Date.now();state.visits[playing].ms+=Math.min(45000,now-tick);tick=document.hidden?0:now;save()
}
setInterval(logTime,20000);
document.addEventListener('visibilitychange',()=>{if(playing){if(document.hidden)logTime();else tick=Date.now()}});
window.addEventListener('pagehide',logTime);
function openGame(g,event){
 if(!isOutside(g)&&(event.ctrlKey||event.metaKey||event.shiftKey))return;
 let v=state.visits[g.id]||{runs:0,ms:0};v.runs++;v.last=Date.now();state.visits[g.id]=v;save();
 if(panel.open)panel.close();
 if(isOutside(g))return;
 event.preventDefault();
 playing=g.id;tick=Date.now();
 history.pushState({kaiGame:g.id},'',location.pathname+location.search+location.hash);
 const link=linkOf(g);
 $('#playerbar').innerHTML=button('leave','left',t('게임 목록','Library'),'plain')+'<strong>'+esc(pick(g.title))+'</strong>'+button('help','info',t('게임 도움말','Game help'))+(document.fullscreenEnabled?button('full','full',t('전체 화면','Fullscreen')):'');
 player.showModal();
 const f=document.createElement('iframe');f.title=pick(g.title);f.allow='autoplay; fullscreen';f.allowFullscreen=true;
 if(window.KAI_INLINE?.[g.id]){const u=Uint8Array.from(atob(window.KAI_INLINE[g.id]),b=>b.charCodeAt(0));f.srcdoc=new TextDecoder().decode(u)}
 else f.src=link;
 $('#frame').replaceChildren(f);
 f.addEventListener('load',()=>f.focus(),{once:true});
}
function leave(){
 if(!playing)return;
 logTime();playing=null;tick=0;
 if(panel.open)panel.close();
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 player.close();$('#frame').replaceChildren();delay()
}
function exitCheck(){
 if(!playing)return;
 modal(t('게임을 종료할까요?','Leave game?'),`<p>${t('저장하지 않은 진행 상황은 사라질 수 있어요.','Unsaved progress may be lost.')}</p><div class="act">${button('close','',t('계속 플레이','Keep playing'),'btn')}${button('confirmExit','',t('목록으로','Leave game'),'btn primary')}</div>`)
}
function help(){
 const g=getGame(playing);
 modal(pick(g.title),`<p>${esc(pick(g.guide))}</p><small>${t('진행 기록은 이 기기의 브라우저에 저장됩니다. 전체 화면에서는 Esc 또는 기기의 뒤로 가기로 나올 수 있습니다.','Saves stay on this device. Press Esc or use the system back action to exit fullscreen.')}</small><div class="act">${button('close','play',t('계속 플레이','Resume'),'btn primary')}</div>`)
}
window.addEventListener('popstate',()=>{if(playing){leave();return}if(panel.open)panel.close();render()});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)});
player.addEventListener('cancel',e=>{e.preventDefault();exitCheck()});
panel.addEventListener('click',e=>{if(e.target===panel){let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}});
document.addEventListener('keydown',e=>{
 if(playing)return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}
 if(!panel.open&&page==='home'&&e.target.closest('.hero')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();slide(e.key==='ArrowLeft'?-1:1)}
});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');if(!el)return;
 const [cmd,id]=el.dataset.action.split(':'),g=getGame(id);
 switch(cmd){
 case 'play':openGame(g,e);break;
 case 'info':showDetail(g);break;
 case 'fav':{
 const was=state.favorites.includes(id);state.favorites=was?state.favorites.filter(k=>k!==id):[...state.favorites,id];
 const saved=save();
 if(panel.open){el.outerHTML=favBtn(g,true);panel.querySelector('[data-action^="fav:"]')?.focus({preventScroll:true})}
 else toast(saved?(was?t('즐겨찾기에서 해제했습니다.','Removed from saved games'):t('즐겨찾기에 추가했습니다.','Saved to favorites')):t('이 브라우저에서 기록을 저장할 수 없습니다.','Storage unavailable.'));
 if(page==='saved')render();else if(page==='home'){const btn=home.querySelector('[data-action="fav:'+id+'"]');if(btn){btn.outerHTML=favBtn(g);if(!panel.open)home.querySelector('[data-action="fav:'+id+'"]').focus({preventScroll:true})}}
 break}
 case 'view':state.layout=id;save();render();break;
 case 'search':search();break;
 case 'lang':state.language=1-state.language;save();render();break;
 case 'slide':slide(Number(id)-selected);break;
 case 'prev':case 'next':slide(cmd==='prev'?-1:1);break;
 case 'rotate':state.rotate=!state.rotate;save();render();$('.pause')?.focus({preventScroll:true});break;
 case 'close':panel.close();if(playing)$('#frame iframe')?.focus();break;
 case 'help':help();break;
 case 'leave':exitCheck();break;
 case 'confirmExit':panel.close();if(history.state?.kaiGame)history.back();else leave();break;
 case 'full':$('#frame').requestFullscreen().catch(()=>help());break;
 default:studioAction(cmd,id)
 }
});
render();
