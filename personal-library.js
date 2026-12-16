// English World V2.9.14: personal library. Browser-local per-account storage.
const ewLibKey=()=>`ew_library_2914_${ewUser?.id||'guest'}`;
const ewLibRead=()=>{try{const v=JSON.parse(localStorage.getItem(ewLibKey())||'{}');return {favorites:Array.isArray(v.favorites)?v.favorites:[],phrases:Array.isArray(v.phrases)?v.phrases:[],notes:Array.isArray(v.notes)?v.notes:[]}}catch{return {favorites:[],phrases:[],notes:[]}}};
// Cloud-first: local data is retained as a safety copy, never overwritten on failed sync.
let ewLibCloud={user:null,loaded:false,data:null,version:0,busy:false,error:'',localPending:false};
const ewLibEmpty=()=>({favorites:[],phrases:[],notes:[]});
const ewLibNormalize=x=>({favorites:Array.isArray(x?.favorites)?x.favorites.map(String).slice(0,150):[],phrases:Array.isArray(x?.phrases)?x.phrases.slice(0,500):[],notes:Array.isArray(x?.notes)?x.notes.slice(0,500):[]});
const ewLibHas=x=>x.favorites.length||x.phrases.length||x.notes.length;
const ewLibCurrent=()=>ewLibCloud.loaded&&ewLibCloud.user===ewUser?.id?ewLibCloud.data:ewLibRead();
async function ewLibLoad(force=false){
 if(!ewUser)return false;
 const uid=ewUser.id;
 if(!force&&ewLibCloud.loaded&&ewLibCloud.user===uid)return true;
 if(ewLibCloud.busy)return false;
 ewLibCloud.busy=true;ewLibCloud.error='';
 try{
  const {data,error}=await ewClient.from('ew_personal_library').select('content,version').eq('user_id',uid).maybeSingle();
  if(error)throw error;
  if(ewUser?.id!==uid)return false;
  ewLibCloud.user=uid;ewLibCloud.data=ewLibNormalize(data?.content||{});ewLibCloud.version=data?.version||0;ewLibCloud.loaded=true;
  const local=ewLibRead();
  ewLibCloud.localPending=!!ewLibHas(local)&&!localStorage.getItem('ewlib_2915_imported_'+uid);
  if(ewLibCloud.localPending&&!ewLibHas(ewLibCloud.data)){
   // Import local only into empty cloud; never silently overwrite another device.
   await ewLibWrite(local,true);
  }
  return true;
 }catch(e){ewLibCloud.error='Không kết nối được thư viện đám mây: '+e.message;return false}
 finally{ewLibCloud.busy=false}
}
async function ewLibWrite(next,importing=false){
 if(!ewUser||!ewLibCloud.loaded||ewLibCloud.user!==ewUser.id)return false;
 const uid=ewUser.id;
 const {data,error}=await ewClient.rpc('ew_library_save',{p_expected_version:ewLibCloud.version,p_content:ewLibNormalize(next)});
 if(error){ewLibCloud.error='Chưa lưu lên đám mây: '+error.message;return false}
 if(ewUser?.id!==uid)return false;
 ewLibCloud.data=ewLibNormalize(next);ewLibCloud.version=Number(data);ewLibCloud.error='';
 if(importing){localStorage.setItem('ewlib_2915_imported_'+uid,'1');ewLibCloud.localPending=false}
 return true;
}
async function ewLibImport(){
 if(!ewLibCloud.loaded)return;
 const local=ewLibRead(),remote=ewLibCurrent();
 const merged={favorites:[...new Set([...remote.favorites,...local.favorites])],phrases:[...remote.phrases],notes:[...remote.notes]};
 for(const kind of ['phrases','notes']){const ids=new Set(merged[kind].map(x=>x.id));for(const item of local[kind])if(!ids.has(item.id)){merged[kind].push(item);ids.add(item.id)}}
 if(await ewLibWrite(merged,true))ewLibRender('overview');else ewLibRender('overview');
}
let ewLibWriteLock=false;
async function ewLibMutate(fn,tab){
 if(ewLibWriteLock)return;
 if(!ewLibCloud.loaded){await ewLibLoad();if(!ewLibCloud.loaded){ewLibRender(tab);return}}
 ewLibWriteLock=true;
 try{const next=structuredClone(ewLibCurrent());fn(next);if(!await ewLibWrite(next)){
  // Conflict: fetch latest cloud version. No unconfirmed change is silently committed.
  const msg=ewLibCloud.error;await ewLibLoad(true);ewLibCloud.error=msg+' · Đã tải lại dữ liệu, vui lòng thử thao tác.';
 }}finally{ewLibWriteLock=false;ewLibRender(tab)}
}
const ewLibEsc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ewLibAllLessons=()=>Object.entries(typeof ewPilotLessons==='undefined'?{}:ewPilotLessons).filter(([id,v])=>Number(id)>=100&&v&&v.title).sort((a,b)=>Number(a[0])-Number(b[0]));
function ewLibToggle(id){if(!ewUser)return go('account');id=String(id);ewLibMutate(v=>{v.favorites=v.favorites.includes(id)?v.favorites.filter(x=>x!==id):[...v.favorites,id]},'favorites')}
function ewLibAddPhrase(e){e.preventDefault();if(!ewUser)return;const f=e.target,en=f.elements.en.value.trim(),vi=f.elements.vi.value.trim();if(!en||!vi)return;ewLibMutate(v=>{v.phrases.unshift({id:crypto.randomUUID(),en:en.slice(0,240),vi:vi.slice(0,240)})},'phrases')}
function ewLibAddNote(e){e.preventDefault();if(!ewUser)return;const f=e.target,title=f.elements.title.value.trim(),body=f.elements.body.value.trim();if(!title||!body)return;ewLibMutate(v=>{v.notes.unshift({id:crypto.randomUUID(),title:title.slice(0,120),body:body.slice(0,1500)})},'notes')}
function ewLibRemove(type,id){if(!['phrases','notes'].includes(type))return;ewLibMutate(v=>{v[type]=v[type].filter(x=>x.id!==id)},type)}
function ewLibOpen(id){const x=ewLibAllLessons().find(([k])=>k===String(id));if(!x)return;ew262Start(Number(id))}
function ewLibRender(tab='overview'){
 if(!ewUser){go('account');return}
 if(!ewLibCloud.loaded||ewLibCloud.user!==ewUser.id){app.innerHTML='<section class="card"><h2>Đang tải Thư viện cá nhân…</h2><p>Đang kết nối Supabase.</p></section>';ewLibLoad().then(ok=>{if(page==='library'||page==='favorites'||page==='saved-grammar'){if(ok)ewLibRender(tab);else app.innerHTML='<section class="card"><h2>Không tải được thư viện đám mây</h2><p>'+ewLibEsc(ewLibCloud.error)+'</p><button onclick="ewLibRender(\'overview\')">Thử lại</button></section>'}});return}
 const v=ewLibCurrent(),all=ewLibAllLessons(),valid=v.favorites.filter(id=>all.some(([k])=>k===id));
 const tabs=[['overview','Tổng quan'],['words','Từ vựng'],['favorites','Bài yêu thích'],['phrases','Mẫu câu'],['notes','Ghi chú']];
 const head=`<div class="section-banner"><small>ENGLISH WORLD · V2.9.15</small><h1>📚 Thư viện cá nhân</h1><p>Lưu lại kiến thức để học và ôn tập theo cách của bạn.</p></div><p class="ewlib-local">☁️ Bài yêu thích, mẫu câu và ghi chú được đồng bộ qua Supabase. Sổ tay từ vựng vẫn dùng cơ chế lưu trước đó.</p><div class="ewlib-tabs">${tabs.map(([id,t])=>`<button class="${tab===id?'ewlib-active':'secondary'}" onclick="ewLibRender('${id}')">${t}</button>`).join('')}</div>`;
 const notice=ewLibCloud.error?`<p class="ewlib-local" role="alert">${ewLibEsc(ewLibCloud.error)}</p>`:'';
 const importBanner=ewLibCloud.localPending?`<div class="card"><p>Phát hiện thư viện cũ trên thiết bị này. Dữ liệu đám mây sẽ không bị ghi đè.</p><button onclick="ewLibImport()">Gộp dữ liệu cũ vào đám mây</button></div>`:'';
 let body='';
 if(tab==='overview')body=`<div class="ewlib-stats"><button onclick="ewLibRender('words')"><strong>${entries().length}</strong><span>Từ vựng</span></button><button onclick="ewLibRender('favorites')"><strong>${valid.length}</strong><span>Bài yêu thích</span></button><button onclick="ewLibRender('phrases')"><strong>${v.phrases.length}</strong><span>Mẫu câu</span></button><button onclick="ewLibRender('notes')"><strong>${v.notes.length}</strong><span>Ghi chú</span></button></div><section class="card"><h2>Tiếp tục hành trình</h2><p>Học bài tiếp theo hoặc ôn lại những gì bạn đã lưu.</p><div class="actions"><button onclick="ew262Start(ewV3Next())">Tiếp tục học →</button><button class="secondary" onclick="go('review')">Ôn tập thông minh →</button></div></section>`;
 if(tab==='words')body=`<section class="card"><h2>Sổ tay từ vựng</h2><p>${entries().length} từ đã lưu · ${dueEntries().length} từ đến hạn ôn.</p><div class="actions"><button onclick="go('notebook')">Mở sổ tay từ vựng →</button><button class="secondary" onclick="go('review')">Ôn từ đến hạn</button></div></section>`;
 if(tab==='favorites')body=`<section class="card"><h2>⭐ Bài học yêu thích</h2><label>Chọn bài để lưu<select id="ewlib-pick"><option value="">-- Chọn bài học --</option>${all.map(([id,l])=>`<option value="${id}">${ewLibEsc(l.title)} · ${ewLibEsc(l.vi||'')}</option>`).join('')}</select></label><button onclick="(()=>{const x=document.getElementById('ewlib-pick').value;if(x)ewLibToggle(x)})()">Lưu / bỏ lưu bài</button><div class="ewlib-items">${valid.length?valid.map(id=>{const l=all.find(([k])=>k===id)[1];return `<div class="ewlib-item"><div><strong>${ewLibEsc(l.title)}</strong><p>${ewLibEsc(l.vi||'')}</p></div><div class="actions"><button onclick="ewLibOpen('${id}')">Mở bài</button><button class="secondary" onclick="ewLibToggle('${id}')">Bỏ lưu</button></div></div>`}).join(''):'<p>Chưa có bài yêu thích. Chọn một bài để lưu nhé!</p>'}</div></section>`;
 if(tab==='phrases')body=`<section class="card"><h2>💬 Mẫu câu của tôi</h2><form onsubmit="ewLibAddPhrase(event)" class="ewlib-form"><label>Câu tiếng Anh<input name="en" maxlength="240" required placeholder="How are you?"></label><label>Nghĩa tiếng Việt<input name="vi" maxlength="240" required placeholder="Bạn khỏe không?"></label><button>Lưu mẫu câu</button></form><div class="ewlib-items">${v.phrases.length?v.phrases.map(x=>`<div class="ewlib-item"><div><strong>${ewLibEsc(x.en)}</strong><p>${ewLibEsc(x.vi)}</p></div><div class="actions"><button class="secondary" data-speak="${ewLibEsc(x.en)}" onclick="say(this.dataset.speak)">🔊</button><button class="secondary" onclick="ewLibRemove('phrases','${x.id}')">Xóa</button></div></div>`).join(''):'<p>Chưa lưu mẫu câu nào.</p>'}</div></section>`;
 if(tab==='notes')body=`<section class="card"><h2>📝 Ghi chú cá nhân</h2><form onsubmit="ewLibAddNote(event)" class="ewlib-form"><label>Tiêu đề<input name="title" maxlength="120" required placeholder="Điều cần nhớ"></label><label>Nội dung<textarea name="body" maxlength="1500" rows="4" required placeholder="Ghi lại cách dùng, ví dụ hoặc mẹo học..."></textarea></label><button>Lưu ghi chú</button></form><div class="ewlib-items">${v.notes.length?v.notes.map(x=>`<div class="ewlib-item"><div><strong>${ewLibEsc(x.title)}</strong><p style="white-space:pre-wrap">${ewLibEsc(x.body)}</p></div><button class="secondary" onclick="ewLibRemove('notes','${x.id}')">Xóa</button></div>`).join(''):'<p>Chưa có ghi chú nào.</p>'}</div></section>`;
 app.innerHTML=head+notice+importBanner+body;
}
