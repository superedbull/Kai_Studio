// Per-device library. Publishing a global release requires repository privileges.
const project='https://github.com/superedbull/Kai_Studio';
const defaultCover='art/harbor.webp';
const versionKey=g=>current(g).version?'v'+current(g).version:'';
function activity(g){
 const v=state.visits[g.id];if(!v)return t('실행 기록 없음','Not yet played');
 const stamp=new Intl.DateTimeFormat(t('ko-KR','en-US'),{month:'short',day:'numeric'}).format(v.last);
 const time=v.ms>60000?Math.floor(v.ms/60000)+t('분',' min'):Math.floor(v.ms/1000)+t('초',' sec');
 return [v.runs+t('회',' launches'),isOutside(g)?'':time,stamp].filter(Boolean).join(' · ')
}
function studio(){
 const entries=[...games,...state.custom];
 modal(t('게임 관리','Manage games'),`
 <small>${t('이 브라우저의 라이브러리와 실행 기록입니다.','Your browser’s game library and activity.')}</small>
 ${entries.map(g=>`<div class="studioLine"><img class="thumb" src="${esc(g.cover)}" alt=""><div><b>${esc(pick(g.title))}</b> <span class="version">${esc(versionKey(g))}</span><small>${activity(g)}</small></div>${button('edit:'+g.id,'edit',pick(g.title)+t(' 설정',' settings'))}</div>`).join('')}
 <div class="act">${button('create','add',t('게임 추가','Add game'),'btn')}${button('backup','history',t('저장 기록 관리','Save data'),'btn')}</div>
 <small>${t('외부 게임은 실행 횟수만 집계합니다. 개인 설정은 다른 방문자에게 표시되지 않습니다.','External games count launches only. Your preferences stay private to this device.')}</small>
 <div class="rule"></div>
 <div class="between"><h3 style="margin:0">${t('스튜디오 저장소','Studio repository')}</h3><a class="plain" href="${project}" target="_blank" rel="noopener noreferrer">GitHub ${svg('link')}</a></div>
 <small>${t('공개 버전은 저장소에서 관리합니다. 게임 파일과 변경 내역은 저장소 편집 권한이 있는 계정으로 업데이트할 수 있습니다.','Manage public releases in the repository with a GitHub account that has write access.')}</small>`)
}
function validateAddress(v){
 try{let u=new URL(v);if(u.protocol==='https:'&&!u.username&&!u.password&&u.href.length<1200)return u.href}catch{}return null
}
function editGame(g){
 let custom=!g||!!g.custom,a=g&&current(g),ver=state.overrides[g?.id];
 modal(!g?t('게임 추가','Add game'):pick(g.title),`
 <form id="editGame">
 ${custom?`<label>${t('게임 이름','Title')}<input name="game" maxlength="48" required value="${esc(g?pick(g.title):'')}"></label><label>${t('장르','Genre')}<input name="genre" maxlength="32" value="${esc(g?pick(g.genre):'')}"></label>`:''}
 <label>${t('실행 주소','Game URL')}<input type="url" name="url" maxlength="1200" required placeholder="https://" value="${a?.external?esc(a.url):''}"></label>
 <label>${t('버전','Version')}<input name="version" maxlength="14" value="${esc(a?.version)}" placeholder="1.0"></label>
 ${custom?`<label>${t('표지 이미지 주소 (선택)','Cover image URL (optional)')}<input type="url" name="image" maxlength="1200" placeholder="https://" value="${g&&g.cover!==defaultCover?esc(g.cover):''}"></label>`:''}
 <div class="feedback" role="alert"></div><small>${t('신뢰하는 HTTPS 주소를 입력하세요. 이 브라우저에서만 실행 주소가 바뀌며 기존 게임 파일은 보존됩니다.','Use trusted HTTPS links. Changes affect this browser only and preserve the original files.')}</small>
 <div class="between"><button class="btn primary" type="submit">${t('저장','Save')}</button>${button('settings','',t('취소','Cancel'),'plain')}</div></form>
 ${ver?'<div class="rule"></div>'+button('undo:'+g.id,'history',t('기본 버전으로 복구','Use default version'),'btn'):''}
 ${custom&&g?'<div class="rule"></div>'+button('remove:'+g.id,'',t('내 목록에서 삭제','Remove from my library'),'plain'):''}`);
 $('#editGame').onsubmit=e=>{
 e.preventDefault();const d=new FormData(e.target),url=validateAddress(d.get('url')),cover=d.get('image')?validateAddress(d.get('image')):defaultCover;
 const name=d.get('game')?.trim(),genre=d.get('genre')?.trim()||t('웹 게임','Web game');
 if(!url||!cover||custom&&!name){$('#editGame .feedback').textContent=t('게임 이름과 HTTPS 주소를 확인하세요.','Check the title and HTTPS addresses.');return}
 const version=d.get('version').trim().replace(/^v/i,'');
 if(custom){
 const entry={id:g?.id||'custom'+Date.now(),title:[name,name],genre:[genre,genre],cover,version,url,custom:true,external:true,line:[new URL(url).hostname,new URL(url).hostname]};
 if(g)Object.assign(g,entry);else state.custom.push(entry)
 }else state.overrides[g.id]={url,version,external:true};
 save();render();studio()
 }
}
const allowedSave=/^(iksan-score-1|iksan-fx2|ym\.(?:pawn\.v1|album\.v1|music\.v1|fx|files\.v(?:[3-9]|10|11)|story|autoStory|midnight\.v1|fast|motion)|iksan-72-(?:v2(?:sound)?|letters-v1))$/;
function records(){
 return Object.fromEntries(Object.keys(localStorage).filter(k=>allowedSave.test(k)).map(k=>[k,localStorage.getItem(k)]))
}
function exportData(){
 const body=JSON.stringify({app:'KAI-Studio',format:1,saves:records()});
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'application/json'}));a.download='KAI-saves-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
function backup(){
 modal(t('저장 기록 관리','Manage save data'),`<p>${t('수상한 전당포와 한반도 72시간의 저장 기록을 파일로 옮길 수 있습니다. 주사위 대장장이는 기존 사이트에서 별도로 저장됩니다.','Transfer progress for Midnight Pawnshop and 72 Hours. Dice Smith saves on its original site.')}</p>
 <div class="act">${button('download','',t('백업 받기','Export saves'),'btn primary')}${button('import','',t('불러오기','Import saves'),'btn')}</div><input type="file" id="importFile" accept=".json" hidden>
 <small>${t('직접 백업한 KAI Studio 파일만 사용하세요. 같은 항목의 기존 기록은 교체됩니다.','Use only your own KAI Studio backup. Matching records will be replaced.')}</small>
 <div class="feedback" role="status"></div><div class="rule"></div>${button('settings','left',t('게임 관리','Manage games'),'plain')}`);
 $('#importFile').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;
 try{
 if(f.size>8000000)throw Error();
 const data=JSON.parse(await f.text());
 if(data.app!=='KAI-Studio'||data.format!==1||typeof data.saves!=='object'||!Object.keys(data.saves).length)throw Error();
 const entries=Object.entries(data.saves);for(let [k,v] of entries){if(!allowedSave.test(k)||typeof v!=='string')throw Error();if(!k.endsWith('sound'))JSON.parse(v)}
 if(!confirm(t('겹치는 저장 기록을 백업 파일의 내용으로 교체할까요?','Replace matching progress with the backup?')))return;
 const old=records();try{for(let [k,v] of entries)localStorage.setItem(k,v)}catch(err){for(let [k] of entries)old[k]===undefined?localStorage.removeItem(k):localStorage.setItem(k,old[k]);throw err}
 $('.feedback').textContent=t('기록을 불러왔습니다.','Saves restored.')
 }catch{$('.feedback').textContent=t('백업 파일이나 브라우저 저장 공간을 확인하세요.','Check the backup file and available browser storage.')}
 e.target.value=''
 }
}
function studioAction(cmd,id){
 const g=getGame(id);
 if(cmd==='settings')studio();
 if(cmd==='create')editGame(null);
 if(cmd==='edit')editGame(g);
 if(cmd==='undo'){delete state.overrides[id];save();render();studio()}
 if(cmd==='remove'&&g?.custom&&confirm(t('이 브라우저의 목록에서 게임을 삭제할까요?','Remove this game from this browser?'))){
 state.custom=state.custom.filter(v=>v.id!==id);state.favorites=state.favorites.filter(v=>v!==id);delete state.visits[id];save();render();studio()
 }
 if(cmd==='backup')backup();
 if(cmd==='import')$('#importFile').click();
 if(cmd==='download'){
 try{if(!Object.keys(records()).length){$('.feedback').textContent=t('백업할 기록이 아직 없습니다.','No records to back up yet.');return}exportData()}catch{$('.feedback').textContent=t('이 브라우저의 저장 권한을 확인하세요.','Check browser storage permissions.')}
 }
}
