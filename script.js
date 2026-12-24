// Nội dung: mỗi dòng gồm tên bài, câu tiếng Anh và nghĩa tiếng Việt.
let raw=[],lessons=[],scenarios=[],examples={},grammar={},premium=false, catalogReady=false, requestToken=0;
const $=id=>document.getElementById(id), app=$('app');const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};const save=(k,v)=>{try{if(typeof ewUser!=='undefined'&&ewUser&&['ew_v2','ew_srs_v1','ew_chat_v1'].includes(k)){ewSchedule();return true}localStorage.setItem(k,JSON.stringify(v));return true}catch{alert('Không thể lưu dữ liệu trên trình duyệt.');return false}};let state=read('ew_v2',{xp:Number(localStorage.getItem('english_xp'))||0,done:[],wrong:[],days:{},name:'Bình',rate:.8,goal:1});let page='home',idx=0,pos=0,mode='learn',queue=[],answered=false;const day=()=>new Date().toLocaleDateString('en-CA');const persist=()=>{save('ew_v2',state);$('xp').textContent='⭐ '+state.xp+' XP'};const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const groups=[
['home','🏠','Trang chủ',[]],
['paths','🗺️','Lộ trình học',[
['road','📘','Tiếng Anh nền tảng','Bắt đầu từ con số 0, học từng bước.'],['communication','💬','Tiếng Anh giao tiếp','Thực hành 6 tình huống trong cuộc sống.']]],
['knowledge','📚','Kiến thức',[['vocab','📖','Từ vựng','Học từ vựng theo bài.'],['grammar-hub','📝','Ngữ pháp','Các thì và cấu trúc câu.'],['pronunciation','🔤','Phát âm','IPA, trọng âm và ngữ điệu.'],['phrases','💬','Mẫu câu thông dụng','Cấu trúc dùng trong đời sống.']]],
['practice','💪','Luyện tập',[['listen','👂','Luyện nghe','Nghe mẫu câu và lời đáp.'],['speak','🎙️','Luyện nói','Thực hành phát âm.'],['reading','📖','Luyện đọc','Đọc hiểu theo trình độ.'],['writing','✍️','Luyện viết','Viết câu theo tình huống.'],['chat','💬','Luyện hội thoại','Thực hành tình huống.'],['grammar-practice','📝','Bài tập ngữ pháp','Vận dụng cấu trúc câu.']]],
['assessment','📋','Kiểm tra & Ôn tập',[['placement','🎯','Kiểm tra trình độ','Đánh giá năng lực đầu vào.'],['knowledge-test','📝','Kiểm tra kiến thức','Đánh giá theo chủ đề.'],['review','🔁','Ôn tập thông minh','Ôn từ vựng đến hạn.'],['wrong','🔎','Ôn lại lỗi sai','Luyện lại câu từng trả lời sai.']]],
['library','📒','Thư viện cá nhân',[['notebook','📒','Sổ tay từ vựng','Từ vựng đã gặp và đã lưu.'],['saved-grammar','📑','Ngữ pháp đã lưu','Tra cứu kiến thức đã lưu.'],['favorites','⭐','Bài học yêu thích','Lưu bài học để xem lại.']]],
['progress','📊','Tiến độ học tập',[]],['settings','🧰','Cài đặt',[]]];
const menus=groups.flatMap(([k,i,t,children])=>[[k,i+' '+t],...children.map(([id,icon,title])=>[id,icon+' '+title])]);
const availablePages=new Set(['road','communication','vocab','listen','speak','chat','placement','knowledge-test','review','wrong','notebook','reading','writing','grammar-practice','grammar-hub','pronunciation','phrases','favorites','saved-grammar']);
const nav=$('nav');let openGroup='';
function drawNav(p,keep=false){const parent=groups.find(g=>g[0]===p||g[3].some(c=>c[0]===p));if(!keep)openGroup=parent?.[3].length?parent[0]:'';nav.innerHTML=groups.map(([k,i,t,children])=>`<div class="nav-group"><button class="nav-main ${parent?.[0]===k?'active':''}" data-page="${k}" onclick="${children.length?'groupClick':'go'}('${k}')" ${p===k?'aria-current="page"':''} ${children.length?`aria-expanded="${openGroup===k}" aria-controls="nav-${k}"`:''}><span>${i}</span><span>${t}</span>${children.length?`<span class="nav-arrow" aria-hidden="true">›</span>`:''}</button>${children.length?`<div class="nav-children" id="nav-${k}" ${openGroup===k?'':'hidden'}>${children.map(([id,icon,title])=>`<button data-page="${id}" class="${p===id?'active':''}" ${p===id?'aria-current="page"':''} onclick="go('${id}')">${title}</button>`).join('')}</div>`:''}</div>`).join('');}
function groupClick(k){const closing=openGroup===k;openGroup=closing?'':k;if(page===k){drawNav(k,true);return;}go(k,true);}
const categoryCopy={paths:'Từ mất gốc đến giao tiếp thực tế. Chọn hành trình phù hợp với bạn.',knowledge:'Khám phá từ vựng, ngữ pháp và nền tảng tiếng Anh.',practice:'Rèn luyện kỹ năng tiếng Anh mỗi ngày.',assessment:'Đánh giá năng lực và củng cố kiến thức đã học.',library:'Lưu giữ kiến thức và bài học của riêng bạn.'};
function renderCategory(p){const group=groups.find(g=>g[0]===p&&g[3].length);if(group){app.innerHTML=`<div class="section-banner"><small>ENGLISH WORLD · EXPLORE</small><h1>${group[2]}</h1><p>${categoryCopy[p]}</p></div><div class="category-grid category-${p}">${group[3].map(([id,icon,title,desc])=>`<button class="category-card" onclick="go('${id}')"><span class="category-icon">${icon}</span><span class="category-status ${availablePages.has(id)?'ready':''}">${availablePages.has(id)?'Có thể học':'Sắp ra mắt'}</span><strong>${title}</strong><span class="category-desc">${desc}</span><span class="category-link">${availablePages.has(id)?'Khám phá':'Xem giới thiệu'} →</span></button>`).join('')}</div>`;return true;}const owner=groups.find(g=>g[3].some(c=>c[0]===p));const item=owner?.[3].find(c=>c[0]===p);if(item&&!availablePages.has(p)){app.innerHTML=`<div class="panel coming-panel"><button class="secondary" onclick="go('${owner[0]}')">← ${owner[2]}</button><div class="category-icon">${item[1]}</div><small>SẮP RA MẮT</small><h1>${item[2]}</h1><p>${item[3]}</p><p>Nội dung này đang được chuẩn bị. Bạn có thể tiếp tục học các bài hiện có.</p><button onclick="go('road')">Tiếng Anh nền tảng →</button></div>`;return true;}return false;}
const unlocked=i=>window.ewAdminPreviewEnabled?.()||i===0||state.done.includes(i-1)||state.done.includes(i);const next=()=>lessons.findIndex((_,i)=>!state.done.includes(i));const img=n=>esc(read('ew_img_'+n,'images/'+n+'.png'));function go(p,keepGroup=false){document.body.classList.remove("ew-focus");clearContent();page=p;if(p==='road')ew261Level='';window.speechSynthesis?.cancel();drawNav(p,keepGroup);if(!keepGroup)mobileMenu(false);updateMobileNav(p);$('ew-account').hidden=p!=='account';$('ew-admin').hidden=p!=='admin';app.hidden=p==='account'||p==='admin';$('ew-account-nav').classList.toggle('active',p==='account');window.scrollTo(0,0);if(p==='admin')window.ewAdminLoad?.();else if(p==='account'){if(typeof ewProfileMetrics==='function')ewProfileMetrics();requestAnimationFrame(()=>{if(page==='account')window.scrollTo(0,0);});}else {render();if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)app.animate([{opacity:.65,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:180});}}
function ewReadySafe(){return typeof ewReady!=='undefined'&&ewReady;}
function render(){if(page==='account'||page==='admin')return;if(!catalogReady||!ewReadySafe()){app.innerHTML='<div class="panel"><h1>Welcome to English World</h1><p>Đăng nhập để bắt đầu học.</p><button onclick="go(\'account\')">Đăng nhập / Đăng ký</button></div>';return;}if(typeof ewATitles!=='undefined'&&Object.hasOwn(ewATitles,page)){ewAHome(page);return;}if(page==='communication'){chatHub();return;}if(Object.hasOwn(ew267Titles,page)){ew267Hub(page);return;}if(ew266Type(page)){ew266Hub(page);return;}if(page==='library'){ewLibRender();return;}if(page==='favorites'){ewLibRender('favorites');return;}if(page==='saved-grammar'){ewLibRender('notes');return;}if(renderCategory(page))return;let n=next();if(n<0)n=0;let count=state.days[day()]||0;let percent=Math.round(ewV3Done.size/ewV3Total()*100);if(page==='home'){app.innerHTML=`<div class="home-intro"><span>KHÔNG GIAN HỌC TẬP</span><h2>Hành trình của bạn</h2></div><div class="hero"><div><small>LET'S LEARN ENGLISH</small><h1>Hello, ${esc(state.name)}! 👋</h1><p>Từ con số 0 đến tự tin giao tiếp. Mỗi ngày một bước nhỏ.</p><div class="hero-next">${'Bài tiếp theo: '+esc(ewPilotLessons[ewV3Next()]?.title||'Ôn tập')}</div><button onclick="ew262Start(ewV3Next())">Tiếp tục học →</button></div><img src="${img('mascot')}" alt="Dino"></div><div class="home-stats"><div class="card"><small>🎯 MỤC TIÊU HÔM NAY</small><h2>${count}/${state.goal}</h2><div class="track"><i style="width:${Math.min(100,count/state.goal*100)}%"></i></div><button class="secondary" onclick="go(\'settings\')">Đổi mục tiêu →</button></div><div class="card"><small>📚 BÀI ĐÃ HOÀN THÀNH</small><h2>${ewV3Done.size}/${ewV3Total()}</h2><div class="track"><i style="width:${percent}%"></i></div><button class="secondary" onclick="go(\'road\')">Xem lộ trình →</button></div><div class="card"><small>📅 NGÀY ĐÃ HỌC</small><h2>${Object.keys(state.days).length}</h2><button class="secondary" onclick="go('progress')">Xem tiến độ →</button></div></div><div class="home-intro"><span>KHÁM PHÁ</span><h2>Thực hành trong cuộc sống</h2></div><div class="grid">${[['home','My Home'],['coffee','Coffee Shop'],['market','Supermarket'],['airport','Airport']].map(([a,b])=>`<div class="card"><img src="${img(a)}" alt="${b}"><h3>${b}</h3><button onclick="go('communication')">Khám phá</button></div>`).join('')}</div>`}else if(page==='road'){renderFoundation()}else if(page==='progress'){ew2913Progress()}else if(page==='settings'){app.innerHTML=`<div class="section-banner"><small>YOUR PREFERENCES</small><h1>Cài đặt</h1><p>Cá nhân hóa trải nghiệm học tập của bạn.</p></div><div class="settings-grid"><section class="card"><h2>👤 Hồ sơ cá nhân</h2><p>Quản lý tên hiển thị và ảnh đại diện.</p><button class="secondary" onclick="go('account')">Quản lý hồ sơ →</button><input id="name" type="hidden" value="${esc(state.name)}"></section><section class="card"><h2>🎯 Mục tiêu học tập</h2><label>Số bài mỗi ngày<input id="goal" type="number" min="1" max="10" value="${state.goal}"></label></section><section class="card"><h2>🔊 Âm thanh</h2><label>Tốc độ đọc (0.5–1.2)<input id="rate" type="number" min="0.5" max="1.2" step="0.1" value="${state.rate}"></label></section><section class="card"><h2>🔐 Bảo mật</h2><p>Đổi mật khẩu tài khoản đang đăng nhập.</p><form onsubmit="changePassword(event)"><label>Mật khẩu mới<input name="password" type="password" minlength="8" required autocomplete="new-password"></label><label>Nhập lại mật khẩu<input name="confirm" type="password" minlength="8" required autocomplete="new-password"></label><button>Đổi mật khẩu</button><p role="status" id="password-status"></p></form></section><section class="card"><h2>👑 Thành viên</h2><p>${premium?'Premium':'Free'}</p><button class="secondary" onclick="go('account')">Xem gói và thời hạn →</button></section><section class="card"><h2>ℹ️ Giới thiệu</h2><p>English World</p><p>Learn a little every day.</p><small>Thông tin hỗ trợ và chính sách sẽ được bổ sung.</small></section></div><button onclick="settings()">Lưu mục tiêu và âm thanh</button><p id="settings-status" role="status"></p>`}else if(page==='chat'){chatHub()}else if(page==='notebook'){notebook()}else if(page==='review'){reviewHub()}else if(page==='wrong'){if(!state.wrong.length){app.innerHTML='<h1>Ôn tập</h1><p>Chưa có câu sai cần ôn.</p>'}else{queue=state.wrong.slice();pos=0;full=false;mode='review';exercise()}}else{let m={vocab:'learn',listen:'listen',speak:'speak',chat:'chat'}[page];app.innerHTML=`<h1>${menus.find(x=>x[0]===page)?.[1]||''}</h1><div class="card"><p>Chọn bài để luyện tập riêng.</p>${lessons.map((l,i)=>`<button class="option" ${l.is_premium&&!premium?'':unlocked(i)?'':'disabled'} onclick="begin(${i},'${m}')">${esc(l.title)}${l.is_premium&&!premium?' 🔒 Premium':''}</button>`).join('')}</div>`}}
function settings(){state.name=$('name').value.trim()||'Bạn';state.rate=Math.max(.5,Math.min(1.2,Number($('rate').value)||.8));state.goal=Math.max(1,Math.min(10,Math.round(Number($('goal').value)||1)));persist();$('settings-status').textContent='Đã cập nhật cài đặt; đang đồng bộ.';}
function replaceImage(n,input){let f=input.files[0];if(!f)return;if(f.size>1500000){alert('Chọn ảnh dưới 1,5 MB');return}let r=new FileReader();r.onload=()=>{if(save('ew_img_'+n,r.result))alert('Đã lưu ảnh')};r.readAsDataURL(f)}
const stages=['learn','listen','speak','practice','chat','test'];
const stageNames=['Học từ mới','Luyện nghe','Luyện nói','Thực hành','Hội thoại','Kiểm tra'];
let full=false;
function lockedContent(){app.innerHTML=`<div class="panel ew-upgrade"><small>ENGLISH WORLD · MEMBERSHIP</small><h1>👑 Mở khóa Premium</h1><p>Tiếp tục hành trình tiếng Anh của bạn.</p><div class="ew-plan-grid"><div><h3>Free</h3><b>3 bài học</b><p>1 tình huống hội thoại</p></div><div><h3>Premium</h3><b>150 bài học</b><p>6 tình huống hội thoại</p></div></div><p>Tiến độ và thành tích của bạn vẫn được giữ nguyên. Liên hệ quản trị viên để nâng cấp hoặc gia hạn.</p><button onclick="go('account')">Tài khoản của tôi</button> <button class="secondary" onclick="go('${page==='chat'?'chat':'road'}')">Quay lại</button></div>`;}
function clearContent(){requestToken++;queue=[];examples={};grammar={};grading={};for(const l of lessons)l.words=[];for(const c of scenarios)c[3]=[];voiceCancel();window.speechSynthesis?.cancel();}
async function loadCatalog(){const id=ewUser?.id;const [l,c,r]=await Promise.all([ewClient.from('lessons').select('id,title,category,is_premium').order('sort_order'),ewClient.from('conversations').select('id,icon,title,title_en,is_premium').order('id'),ewClient.rpc('has_premium_access')]);if(l.error||c.error||r.error)throw l.error||c.error||r.error;if(id!==ewUser?.id)return;lessons=l.data.map(x=>({id:x.id,title:x.title,level:x.category,is_premium:x.is_premium,words:[]}));raw=[...new Set(lessons.map(x=>x.level))].map(x=>[x]);scenarios=c.data.map(x=>Object.assign([x.icon,x.title,x.title_en,[]],{id:x.id,is_premium:x.is_premium}));premium=r.data===true;catalogReady=true;}
async function getContent(table,key,id){if(!ewUser||!ewReady)return null;const token=++requestToken;const uid=ewUser.id;const [r,c]=await Promise.all([ewClient.rpc('has_premium_access'),ewClient.from(table).select('content').eq(key,id).maybeSingle()]);if(token!==requestToken||uid!==ewUser?.id)return undefined;if(r.error||c.error)throw r.error||c.error;premium=r.data===true;return c.data?.content??null;}
async function begin(i,m){if(!ewUser||!ewReady){go('account');return}if(!lessons[i])return;clearContent();app.innerHTML='<div class="panel">Đang tải bài học…</div>';const pending=requestToken+1;try{const c=await getContent('lesson_contents','lesson_id',lessons[i].id);if(c===undefined)return;if(!c){lockedContent();return}if(!m && Object.hasOwn(ewPilotLessons,Number(lessons[i].id)) && !lessons[i].is_premium){ew262Start(Number(lessons[i].id));return}if(!unlocked(i)){go('road');return}idx=i;lessons[i].words=c.words;examples=c.examples||{};grammar={[lessons[i].title]:c.grammar};queue=c.words;pos=0;full=!m;mode=m||'learn';exercise()}catch(e){if(pending===requestToken)app.textContent='Không tải được bài học. Hãy thử lại.'}}
function say(t,rate=state.rate){voiceCancel();if(!window.speechSynthesis){alert('Trình duyệt không hỗ trợ giọng đọc');return}speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=rate;speechSynthesis.speak(u)}
function exercise(){document.body.classList.add("ew-focus");voiceCancel();answered=false;let [en,vi]=queue[pos];if(mode==='learn')remember(en,vi);let quiz=['listen','review','test'].includes(mode), ex=examples[en];let options=[vi,...new Set(queue.map(w=>w[1]).filter(x=>x!==vi))].slice(0,3);for(let i=options.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]]}let step=stages.indexOf(mode);let progress=full?(step*queue.length+pos)/(stages.length*queue.length):pos/queue.length;app.innerHTML=`<div class="panel"><button class="secondary" onclick="ew29Back()">← Lộ trình</button><p class="muted">${mode==='review'?'Ôn tập':esc(lessons[idx]?.title||'')} · ${pos+1}/${queue.length}</p>${full?`<div class="steps">${stageNames.map((n,i)=>`<span class="${i===step?'current':i<step?'passed':''}">${i+1}. ${n}</span>`).join('')}</div>`:''}<div class="track"><i style="width:${progress*100}%"></i></div><div class="flash"><p class="word">${mode==='listen'?'🎧 Nghe và chọn nghĩa':mode==='practice'||mode==='chat'?esc(vi):esc(en)}</p>${mode==='learn'&&ex?`<p class="muted">${esc(ex[0])}</p>`:''}${['learn','speak'].includes(mode)?`<p id="meaning">${esc(vi)}</p>`:''}${mode==='learn'&&ex?`<p>${esc(ex[1])}</p><p id="exampleMeaning" class="muted">${esc(ex[2])}</p><button id="exampleAudio" class="secondary">Nghe ví dụ</button>`:''}${mode==='learn'?`<div class="grammar-note"><b>Ghi nhớ mẫu câu</b><p>${esc(grammar[lessons[idx].title]||'')}</p></div>`:''}${mode==='learn'?'<button class="secondary" id="toggleMeaning">Ẩn / hiện nghĩa</button>':''}<div class="actions"><button id="audio">🔊 Nghe mẫu</button><button id="slow" class="secondary">Nghe chậm</button></div></div>${quiz?'<p>Chọn nghĩa đúng:</p><div id="opts"></div>':mode==='speak'?'<p>Đọc theo câu mẫu hoặc thử nhận diện giọng nói.</p><button onclick="recognize()">🎙️ Thu giọng</button>':mode==='chat'?'<p>Hãy nói hoặc nhập câu tiếng Anh tương ứng với tình huống trên.</p><input id="typed" placeholder="Nhập câu tiếng Anh"><button onclick="checkTyped()">Kiểm tra</button>':mode==='practice'?'<p>Sắp xếp các từ thành câu đúng:</p><div id="built" class="built"></div><div id="tiles" class="actions"></div><button class="secondary" id="resetTiles">Làm lại</button><button id="checkTiles">Kiểm tra</button>':''}<p id="feedback" aria-live="polite"></p><button id="continue" ${quiz||mode==='chat'||mode==='practice'?'disabled':''} onclick="advance()">Tiếp tục →</button></div>`;$('audio').onclick=()=>say(en);$('slow').onclick=()=>say(en,.6);if($('exampleAudio'))$('exampleAudio').onclick=()=>say(ex[1]);if($('toggleMeaning'))$('toggleMeaning').onclick=()=>{for(const id of ['meaning','exampleMeaning'])if($(id))$(id).hidden=!$(id).hidden};if(quiz)options.forEach(o=>{let b=document.createElement('button');b.className='option';b.textContent=o;b.onclick=()=>{check(o===vi);b.classList.add(o===vi?'right':'wrong')};$('opts').append(b)});if(mode==='practice'){let words=en.split(' '), shuffled=words.map((w,i)=>({w,i}));for(let i=shuffled.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}let picked=[];function draw(){ $('built').textContent=picked.map(x=>x.w).join(' ')||'Chọn từ bên dưới';$('tiles').replaceChildren();shuffled.forEach(x=>{let b=document.createElement('button');b.textContent=x.w;b.disabled=answered||picked.includes(x);b.onclick=()=>{picked.push(x);draw()};$('tiles').append(b)})}draw();$('resetTiles').onclick=()=>{if(!answered){picked=[];draw()}};$('checkTiles').onclick=()=>{check(norm(picked.map(x=>x.w).join(' '))===norm(en));draw()}}}
function check(ok){if(answered)return;let w=queue[pos];if(ok){answered=true;$('feedback').textContent='Chính xác!';$('continue').disabled=false;if(mode==='review')state.wrong=state.wrong.filter(x=>x[0]!==w[0]);}else{$('feedback').textContent='Thử lại nhé!';if(!state.wrong.some(x=>x[0]===w[0]))state.wrong.push(w)}persist()}
const norm=s=>s.toLowerCase().replace(/[^a-z0-9 ]/g,'').trim().replace(/\s+/g,' ');function checkTyped(){check(norm($('typed').value)===norm(queue[pos][0]))}function recognize(){voiceStart($('feedback'),document.querySelector('[onclick="recognize()"]'),t=>{$('feedback').textContent='Máy nghe được: '+t})}
function advance(){voiceCancel();pos++;if(pos<queue.length){exercise();return}if(full){let k=stages.indexOf(mode);if(k<stages.length-1){mode=stages[k+1];pos=0;exercise();return}/* Legacy lessons are practice only in this candidate. */}app.innerHTML='<div class="panel"><h1>🎉 Well done!</h1><p>Đã hoàn thành lượt học.</p><button onclick="go(\'road\')">Về lộ trình</button></div>'}
const memory=read('ew_srs_v1',{});
let filter='all', search='', reviewQueue=[], reviewPos=0, flipped=false;
function storeMemory(){save('ew_srs_v1',memory)}
function remember(en,vi){if(!Object.hasOwn(memory,en)){memory[en]={vi,due:Date.now(),rating:-1,star:false,reps:0};storeMemory()}}
for(const i of state.done){if(lessons[i])for(const [en,vi] of lessons[i].words)remember(en,vi)}
function entries(){return Object.entries(memory)}
function dueEntries(){return entries().filter(([en,m])=>m.due<=Date.now())}
function notebook(){app.innerHTML=`<h1>Sổ tay từ vựng</h1><div class="card"><p>${entries().length} từ đã gặp · ${dueEntries().length} từ đến hạn</p><input id="wordSearch" placeholder="Tìm tiếng Anh hoặc tiếng Việt" value="${esc(search)}"><div class="actions">${[['all','Tất cả'],['star','Yêu thích'],['hard','Cần luyện'],['known','Đã nhớ']].map(([k,t])=>`<button class="${filter===k?'':'secondary'}" data-filter="${k}">${t}</button>`).join('')}</div><div id="wordList"></div></div>`; $('wordSearch').oninput=e=>{search=e.target.value;drawWords()};app.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;notebook()});drawWords()}
function drawWords(){let list=entries().filter(([en,m])=>(en+' '+m.vi).toLowerCase().includes(search.toLowerCase())&&(filter==='all'||filter==='star'&&m.star||filter==='hard'&&m.rating<2||filter==='known'&&m.rating>=2));$('wordList').innerHTML=list.length?'':'<p>Chưa có từ phù hợp. Hãy học bài đầu tiên!</p>';for(const [en,m] of list){let row=document.createElement('div');row.className='word-row';row.innerHTML=`<div><b>${esc(en)}</b><p>${esc(m.vi)}</p><small>${['Quên rồi','Hơi khó','Đã nhớ','Rất dễ'][m.rating]||'Chưa ôn'} · ${m.due<=Date.now()?'Đến hạn':new Date(m.due).toLocaleString('vi-VN')}</small></div><div class="actions"><button class="secondary audio-word">🔊</button><button class="secondary star-word">${m.star?'★':'☆'}</button></div>`;row.querySelector('.audio-word').onclick=()=>say(en);row.querySelector('.star-word').onclick=()=>{m.star=!m.star;storeMemory();drawWords()};$('wordList').append(row)}}
function reviewHub(){app.innerHTML=`<h1>Ôn tập thông minh</h1><div class="grid srs-grid"><div class="card"><h2>${dueEntries().length}</h2><p>Từ đến hạn ôn</p></div><div class="card"><h2>${entries().filter(([e,m])=>m.rating>=2).length}</h2><p>Từ tự đánh giá đã nhớ</p></div><div class="card"><h2>${state.wrong.length}</h2><p>Câu sai cần luyện</p></div></div><div class="card"><button onclick="startSrs(false)" ${dueEntries().length?'':'disabled'}>Ôn từ đến hạn</button> <button class="secondary" onclick="startSrs(true)" ${entries().length?'':'disabled'}>Ôn tất cả</button> <button class="secondary" onclick="go('wrong')">Ôn câu sai</button><p>Học từ mới để bổ sung vào sổ tay. Lịch ôn được lưu trên trình duyệt.</p></div>`}
function startSrs(all){reviewQueue=(all?entries():dueEntries()).map(([en])=>en);reviewPos=0;flipped=false;drawSrs()}
function drawSrs(){if(reviewPos>=reviewQueue.length){app.innerHTML=`<div class="panel"><h1>🎉 Hoàn thành ôn tập</h1><p>Đã ôn ${reviewPos} từ.</p><button onclick="go('review')">Về ôn tập</button></div>`;return}let en=reviewQueue[reviewPos],m=memory[en];app.innerHTML=`<div class="panel"><button class="secondary" onclick="go('review')">← Ôn tập</button><p>${reviewPos+1}/${reviewQueue.length}</p><div class="track"><i style="width:${reviewPos/reviewQueue.length*100}%"></i></div><div class="flash"><p class="word">${esc(en)}</p><button id="srsAudio" class="secondary">🔊 Nghe</button><p>${flipped?esc(m.vi):'Hãy nhớ nghĩa trước khi lật thẻ'}</p><button onclick="flipped=!flipped;drawSrs()">${flipped?'Ẩn nghĩa':'Lật thẻ'}</button></div>${flipped?`<p>Bạn nhớ từ này đến mức nào?</p><div class="rating-grid">${['Quên rồi · 10 phút','Hơi khó · 1 ngày','Đã nhớ · 3 ngày','Rất dễ · 7 ngày'].map((t,i)=>`<button onclick="rateSrs(${i})">${t}</button>`).join('')}</div>`:''}</div>`;$('srsAudio').onclick=()=>say(en)}
function rateSrs(i){if(!flipped||reviewPos>=reviewQueue.length)return;let m=memory[reviewQueue[reviewPos]];m.rating=i;m.reps++;m.due=Date.now()+[600000,86400000,259200000,604800000][i];storeMemory();reviewPos++;flipped=false;drawSrs()}
// V1.5: hội thoại độc lập, không cần API.
let scene=0,turn=0,chatSub=true,chatHint=false,chatOK=false,chatStart=0,chatLog=[],chatToken=0,chatMic=null;
const chatStats=read('ew_chat_v1',{});
function chatHub(){voiceCancel();chatToken++;chatMic?.abort();const art=['home','coffee','market','airport','coffee','airport'];app.innerHTML=`<div class="section-banner"><small>COMMUNICATION ENGLISH</small><h1>Tiếng Anh giao tiếp</h1><p>Luyện phản xạ qua các tình huống thực tế.</p><button class="secondary" onclick="go('paths')">← Tất cả lộ trình</button></div><div class="ew261-scenes">${scenarios.map(([e,v,en],i)=>`<article class="card ew261-scene"><div class="ew261-art"><img src="${img(art[i]||'mascot')}" alt=""><span>${esc(e)}</span></div><small>${scenarios[i].is_premium?'Premium':'Miễn phí'}</small><h2>${esc(v)}</h2><p>${esc(en)}</p><p>${chatStats[i]?'✓ Đã luyện '+chatStats[i].count+' lượt':'Chưa luyện'}</p><button onclick="startChat(${i})">${scenarios[i].is_premium&&!premium?'🔒 Mở khóa':'Bắt đầu'}</button></article>`).join('')}</div>`}

function lessonChatList(){app.innerHTML='<h1>Hội thoại theo bài học</h1><div class="card">'+lessons.map((l,i)=>`<button class="option" ${l.is_premium&&!premium?'':unlocked(i)?'':'disabled'} onclick="begin(${i},'chat')">${esc(l.title)}</button>`).join('')+'</div>'}
async function startChat(i){if(!ewUser||!ewReady){go('account');return}if(!scenarios[i])return;clearContent();app.innerHTML='<div class="panel">Đang tải hội thoại…</div>';const pending=requestToken+1;try{const c=await getContent('conversation_contents','conversation_id',scenarios[i].id);if(c===undefined)return;if(!c){lockedContent();return}scenarios[i][3]=c.turns||c;grading=c.grading||{};scene=i;turn=0;chatLog=[];chatStart=Date.now();newChatTurn()}catch(e){if(pending===requestToken)app.textContent='Không tải được hội thoại. Hãy thử lại.'}}
function newChatTurn(){voiceCancel();chatToken++;chatHint=false;chatOK=false;drawChat();say(scenarios[scene][3][turn][0])}
function drawChat(){let s=scenarios[scene],q=s[3][turn];app.innerHTML=`<div class="panel"><button class="secondary" onclick="go('chat')">← Tình huống</button><h2>${s[0]} ${s[1]}</h2><p>Lượt ${turn+1}/${s[3].length}</p><div class="track"><i style="width:${turn/s[3].length*100}%"></i></div>${(q[5]&&q[5].stage)?`<p><b>Chặng ${q[5].stage}/3 · ${['Khởi động','Tình huống thật','Thử thách'][q[5].stage-1]||''}</b></p>`:''}<label><input type="checkbox" id="chatSub" ${chatSub?'checked':''}> Phụ đề tiếng Việt</label><div class="chat-log">${chatLog.map(([a,b])=>`<div class="bubble">${esc(a)}</div><div class="bubble mine">${esc(b)}</div>`).join('')}<div class="bubble"><b>Nhân vật</b><p>${esc(q[0])}</p><small id="chatTranslation" ${chatSub?'':'hidden'}>${esc(q[1])}</small><div class="actions"><button id="chatAudio" class="secondary">🔊 Nghe</button><button id="chatSlow" class="secondary">Nghe chậm</button></div></div></div>${(q[5]&&/^[a-z0-9-]+$/.test(q[5].img||''))?`<p style="text-align:center"><img src="images/${q[5].img}.svg" alt="" style="max-width:220px;width:100%;border-radius:14px" onerror="this.parentNode.hidden=true"></p>`:''}<p>Mục tiêu: ${esc(q[3])}</p><form id="chatForm"><input id="chatInput" autocomplete="off" placeholder="Nhập câu tiếng Anh" ${chatOK?'disabled':''}><div class="actions"><button ${chatOK?'disabled':''}>Kiểm tra</button><button type="button" class="secondary" id="chatRecord" ${chatOK?'disabled':''}>🎙️ Nói</button><button type="button" class="secondary" id="chatHelp">Gợi ý</button></div></form><div id="chatFeedback" aria-live="polite"></div><p id="chatHint" hidden>${esc(q[2])}</p><button id="chatNext" onclick="nextChat()" ${chatOK?'':'disabled'}>Tiếp tục →</button></div>`;$('chatSub').onchange=e=>{chatSub=e.target.checked;$('chatTranslation').hidden=!chatSub};$('chatAudio').onclick=()=>say(q[0]);$('chatSlow').onclick=()=>say(q[0],.6);$('chatHelp').onclick=()=>{chatHint=true;$('chatHint').hidden=false;say(q[2])};$('chatForm').onsubmit=e=>{e.preventDefault();checkChat()};$('chatRecord').onclick=recordChat}
const chatNorm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").replace(/\bi'd\b/g,'i would').replace(/\bi'm\b/g,'i am').replace(/\bit's\b/g,'it is').replace(/\bthat's\b/g,'that is').replace(/[^a-z0-9 ]/g,' ').trim().replace(/\s+/g,' ');
// Anchored intent patterns: conservative offline alternatives, not AI semantic scoring.
let grading={};
function evaluateChat(q,a,si,ti){const n=chatNorm(a);if(!n)return {kind:'unknown',msg:'Hãy nhập câu trả lời.'};const matches=[q[2],...(q[4]||[])].some(x=>chatNorm(x)===n)||!!grading.patterns?.[ti]&&new RegExp(grading.patterns[ti]).test(n);const extra=(grading.extra||[]).find(r=>r[0]===ti&&r[3]===(matches?'style':'wrong')&&new RegExp(r[2]).test(n)!==r[1]);if(matches)return extra?{kind:extra[3],msg:extra[4],sample:extra[5]||q[2]}:{kind:'ok',msg:'Đúng nghĩa theo mẫu nhận diện. Cách diễn đạt phù hợp.'};const rule=(grading.rules||[]).find(r=>r[0]===ti&&new RegExp(r[1]).test(n));if(rule)return {kind:'grammar',msg:rule[2],sample:rule[3]};return extra?{kind:extra[3],msg:extra[4],sample:extra[5]||q[2]}:{kind:'unknown',msg:'Chưa đủ dữ liệu để đánh giá câu này. Câu có thể đúng; hãy đối chiếu với mẫu.',sample:q[2]};}
async function checkChat(){if(chatOK)return;const q=scenarios[scene][3][turn],a=$('chatInput').value.trim();if(!a)return;const btn=document.querySelector('#chatForm button:not([type])');if(btn){btn.disabled=true;btn.textContent='🤖 AI đang chấm…'}const tk=chatToken;let res;try{res=await chatAI(q,a)}catch(e){res={ok:false,why:'Lỗi kết nối.'}}if(tk!==chatToken)return;if(btn){btn.textContent='Kiểm tra';btn.disabled=!!chatOK}if(!res.ok){const bx=$('chatAI');if(bx)bx.replaceChildren();checkChatLocal('AI chưa chấm được ('+res.why+') nên dùng bộ chấm tự động.')}}
function checkChatLocal(note){if(chatOK)return;let q=scenarios[scene][3][turn],a=$('chatInput').value.trim();if(!a)return;let r=evaluateChat(q,a,scene,turn);let labels={ok:'✓ Đúng nghĩa',style:'✓ Đúng nghĩa – Có thể nói hay hơn',grammar:'✓ Đúng ý – Cần sửa ngữ pháp',wrong:'✗ Chưa đúng ý nghĩa',unknown:'? Chưa xác định'};let pass=['ok','style','grammar'].includes(r.kind);if(pass)acceptChat(q,a,'');let f=$('chatFeedback');f.className='smart-feedback '+r.kind;f.replaceChildren();if(note){let nn=document.createElement('small');nn.textContent=note;f.append(nn)}let h=document.createElement('strong');h.textContent=labels[r.kind];let d=document.createElement('span');d.textContent=r.msg;f.append(h,d);if(r.sample){let sample=document.createElement('b');sample.textContent='Gợi ý: '+r.sample;let listen=document.createElement('button');listen.type='button';listen.className='secondary';listen.textContent='🔊 Nghe câu gợi ý';listen.onclick=()=>say(r.sample);f.append(sample,listen)}if(r.kind==='unknown'){let btn=document.createElement('button');btn.type='button';btn.className='secondary';btn.textContent='Tôi đã đối chiếu và câu đúng nghĩa';btn.onclick=()=>{acceptChat(q,a,'Đã tự xác nhận đúng nghĩa.');f.className='smart-feedback unknown'};f.append(btn)}}
function acceptChat(q,a,msg){if(chatOK)return;chatOK=true;chatLog.push([q[0],a]);$('chatFeedback').textContent=msg;$('chatNext').disabled=false;$('chatInput').disabled=true;$('chatRecord').disabled=true}
async function chatAI(q,a){
 let box=$('chatAI');if(!box){box=document.createElement('div');box.id='chatAI';box.setAttribute('aria-live','polite');$('chatFeedback').after(box)}
 box.replaceChildren();$('chatFeedback').replaceChildren();$('chatFeedback').className='';
 const fail=why=>({ok:false,why});
 if(a.length>500)return fail('câu quá dài, tối đa 500 ký tự');
 if(typeof ewClient==='undefined'||!ewClient||!ewUser)return fail('chưa đăng nhập');
 const {data:au,error:ae}=await ewClient.auth.getSession();
 if(ae||!au?.session?.access_token)return fail('phiên đăng nhập hết hạn');
 const tk=chatToken;
 let res,r;
 try{
  res=await fetch('https://nqqcscssmeacyurogjyn.supabase.co/functions/v1/ew-writing-ai',{method:'POST',headers:{'Content-Type':'application/json','apikey':'sb_publishable_fVS9s0yn9DolsOqxtF2-7w_Eit15j45','Authorization':'Bearer '+au.session.access_token},body:JSON.stringify({prompt:'Tình huống hội thoại. Nhân vật nói: "'+q[0]+'" Người học cần nói ý: '+q[3],answer:a,reference:q[2]}),cache:'no-store'});
  r=await res.json().catch(()=>({}));
 }catch(e){return fail('lỗi kết nối')}
 if(tk!==chatToken)return {ok:true};
 if(!res.ok)return fail(res.status===403?'AI chưa mở cho tài khoản này':res.status===429?'đã hết lượt AI hôm nay':res.status===401?'phiên đăng nhập không hợp lệ':'AI tạm thời chưa hoạt động');
 const M={correct:'Đúng ý nghĩa',wrong:'Chưa đúng ý nghĩa',uncertain:'Chưa xác định rõ ý nghĩa'},G={correct:'Ngữ pháp phù hợp',wrong:'Cần sửa ngữ pháp',not_checked:'Chưa đánh giá ngữ pháp'};
 if(!M[r.meaning_status]||!G[r.grammar_status]||['meaning_feedback','grammar_feedback','corrected_sentence','full_explanation'].some(k=>typeof r[k]!=='string'))return fail('AI trả dữ liệu chưa đúng định dạng');
 const w=document.createElement('div');w.className='ew-writing-result ew-ai-result';
 const add=(tag,t,cls)=>{const e=document.createElement(tag);e.textContent=t;if(cls)e.className=cls;w.append(e);return e};
 add('h3','🤖 Giáo viên AI nhận xét');
 add('p',(r.meaning_status==='correct'?'✓ ':r.meaning_status==='wrong'?'✕ ':'? ')+M[r.meaning_status]+' · '+(r.grammar_status==='wrong'?'! ':r.grammar_status==='correct'?'✓ ':'')+G[r.grammar_status]).style.fontWeight='700';
 if(r.meaning_feedback)add('p',r.meaning_feedback);
 if(r.grammar_feedback)add('p',r.grammar_feedback);
 if(r.corrected_sentence){const c=add('p','Câu sửa / gợi ý: '+r.corrected_sentence);c.style.fontWeight='700';const l=document.createElement('button');l.type='button';l.className='secondary';l.textContent='🔊 Nghe';l.onclick=()=>say(r.corrected_sentence);w.append(l)}
 if(r.full_explanation)add('p',r.full_explanation);
 if(r.meaning_status==='uncertain'){const u=document.createElement('button');u.type='button';u.className='secondary';u.textContent='Tôi đã đối chiếu và câu đúng nghĩa';u.onclick=()=>{acceptChat(q,a,'Đã tự xác nhận đúng nghĩa.')};w.append(u)}
 if(r.meaning_status==='wrong'){add('p','Bạn thử viết lại câu nhé. Gợi ý: '+q[2],'muted')}
 add('p','AI có thể mắc lỗi; hãy đối chiếu khi cần. Không cộng XP.','muted');
 box.append(w);
 if(r.meaning_status==='correct'&&!chatOK){acceptChat(q,a,r.grammar_status==='wrong'?'✓ Đúng ý – cần sửa ngữ pháp (xem nhận xét AI bên dưới).':'✓ Đúng ý nghĩa.')}
 return {ok:true};
}
function recordChat(){voiceStart($('chatFeedback'),$('chatRecord'),t=>{if(chatOK||!$('chatInput'))return;$('chatInput').value=t;checkChat()},()=>{})}
function nextChat(){if(!chatOK)return;turn++;if(turn<scenarios[scene][3].length){newChatTurn();return}chatToken++;let seconds=Math.round((Date.now()-chatStart)/1000);let old=chatStats[scene]||{count:0};chatStats[scene]={count:old.count+1,seconds};save('ew_chat_v1',chatStats);app.innerHTML=`<div class="panel"><h1>🎉 Well done!</h1><p>Hoàn thành ${turn} lượt hội thoại trong ${seconds} giây.</p><p>Thời gian gồm cả lúc đọc và xem gợi ý.</p><button onclick="go('chat')">Chọn tình huống khác</button> <button class="secondary" onclick="startChat(${scene})">Luyện lại</button></div>`}

let activeVoice=null;
function voiceCancel(){if(!activeVoice)return;const v=activeVoice;activeVoice=null;clearTimeout(v.timer);v.button.textContent=v.label;try{v.r.abort()}catch{}}
function voiceStart(f,button,done,onInterim){
 if(!f||!button)return;
 if(activeVoice?.button===button){try{activeVoice.r.stop();f.textContent='Đang xử lý giọng nói…'}catch{voiceCancel()}return}
 voiceCancel();const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!R){f.textContent='Trình duyệt không hỗ trợ nhận diện giọng nói. Thử Chrome hoặc Safari; bạn vẫn có thể nhập văn bản.';return}
 if(!window.isSecureContext){f.textContent='Cần mở website qua HTTPS hoặc localhost.';return}
 window.speechSynthesis?.cancel();let r;try{r=new R()}catch{f.textContent='Không khởi tạo được nhận diện giọng nói.';return}
 const v={r,button,label:button.textContent,timer:null};activeVoice=v;let finished=false;
 const valid=()=>activeVoice===v&&f.isConnected;
 const cleanup=()=>{if(activeVoice===v){activeVoice=null;clearTimeout(v.timer);button.textContent=v.label}};
 const errors={'network':'Chrome không kết nối được máy chủ nhận diện giọng nói. Micro có thể vẫn ghi âm tốt. Thử cập nhật Chrome, kiểm tra mạng/VPN, hoặc dùng ghi âm nghe lại.','not-allowed':'Trình duyệt hoặc hệ điều hành từ chối quyền nhận diện. Kiểm tra quyền micro của Chrome/Safari.','service-not-allowed':'Dịch vụ nhận diện bị trình duyệt từ chối. Thử trình duyệt khác.','audio-capture':'Không lấy được âm thanh từ micro. Kiểm tra thiết bị đầu vào.','no-speech':'Không nghe thấy lời nói. Hãy thử lại và nói gần micro.','aborted':'Chrome đã hủy nhận diện. Nếu ghi âm nghe lại vẫn tốt, lỗi có thể nằm ở dịch vụ nhận diện chứ không phải micro. Hãy thử lại sau.','language-not-supported':'Dịch vụ không hỗ trợ ngôn ngữ đã chọn.'};
 r.lang='en-US';r.continuous=false;r.interimResults=!!onInterim;r.maxAlternatives=1;
 r.onstart=()=>{if(valid())f.textContent='Đang nghe… Hãy nói tiếng Anh.'};
 r.onaudiostart=()=>{if(valid())f.textContent='Micro đã nhận âm thanh. Hãy nói tiếng Anh.'};
 r.onresult=e=>{if(!valid())return;let t=Array.from(e.results).map(x=>x[0].transcript).join(' ').trim();if(e.results[e.results.length-1].isFinal){finished=true;cleanup();delete button.dataset.retried;done(t)}else f.textContent='Đang nghe: '+t};
 r.onerror=e=>{if(!valid())return;finished=true;if(e.error==='aborted'&&!button.dataset.retried){button.dataset.retried='1';cleanup();f.textContent='Đang kết nối lại micro…';setTimeout(()=>{if(f.isConnected&&button.isConnected&&!activeVoice)voiceStart(f,button,done,onInterim)},900);return}f.textContent=(errors[e.error]||'Lỗi nhận diện giọng nói.')+' [Mã lỗi: '+e.error+']';cleanup();delete button.dataset.retried;if(e.error==='aborted'||e.error==='network'||e.error==='audio-capture')offerMicTest(f)};
 r.onend=()=>{if(!valid())return;if(!finished)f.textContent='Đã dừng nghe nhưng chưa nhận được câu hoàn chỉnh. Hãy thử lại.';cleanup()};
 button.textContent='■ Dừng thu';f.textContent='Đang kết nối dịch vụ nhận diện…';
 try{r.start();v.timer=setTimeout(()=>{if(valid()){f.textContent='Hết thời gian chờ nhận diện. Hãy thử lại. [Mã lỗi: timeout]';voiceCancel()}},30000)}catch(e){f.textContent='Không mở được nhận diện. [Mã lỗi: '+e.name+']';cleanup()}
}
function offerMicTest(f){
 const b=document.createElement('button');b.className='secondary';b.textContent='Kiểm tra micro (ghi âm 4 giây)';b.type='button';f.append(document.createElement('br'),b);
 b.onclick=async()=>{b.disabled=true;let stream;try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Trình duyệt không hỗ trợ ghi âm');stream=await navigator.mediaDevices.getUserMedia({audio:true});if(!f.isConnected){stream.getTracks().forEach(t=>t.stop());return}const rec=new MediaRecorder(stream),chunks=[];const status=document.createElement('p');status.textContent='Đang ghi âm 4 giây, hãy nói…';f.append(status);rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());b.disabled=false;if(!f.isConnected)return;status.textContent='Nghe lại để kiểm tra micro. Đây không phải kết quả nhận diện tiếng Anh.';if(!chunks.length){status.textContent='Không có dữ liệu âm thanh.';return}const a=document.createElement('audio');a.controls=true;const url=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType}));a.src=url;f.append(a);const observer=new MutationObserver(()=>{if(!a.isConnected){URL.revokeObjectURL(url);observer.disconnect()}});observer.observe(document.body,{childList:true,subtree:true})};rec.onerror=()=>{stream.getTracks().forEach(t=>t.stop());status.textContent='Ghi âm thất bại.';b.disabled=false};rec.start();setTimeout(()=>{if(rec.state!=='inactive')rec.stop()},4000)}catch(e){stream?.getTracks().forEach(t=>t.stop());b.disabled=false;const msg=document.createElement('p');msg.textContent='Không ghi âm được: '+e.name+' – '+e.message;f.append(msg)}};
}
function mobileMenu(open){const mobile=window.matchMedia('(max-width:760px)').matches;open=mobile&&open;document.body.classList.toggle('drawer-open',open);$('mobile-menu').setAttribute('aria-expanded',String(open));$('mobile-menu').setAttribute('aria-label',open?'Đóng menu học tập':'Mở menu học tập');$('nav').hidden=mobile&&!open;}
function updateMobileNav(p){const parent=groups.find(g=>g[0]===p||g[3].some(c=>c[0]===p));document.querySelectorAll('#mobile-bottom button').forEach(b=>{const active=b.dataset.target===(parent?.[0]||p);b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});}
window.matchMedia('(max-width:760px)').addEventListener('change',()=>mobileMenu(false));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('drawer-open')){mobileMenu(false);$('mobile-menu').focus();}});
persist();go('home');

async function changePassword(e){e.preventDefault();const f=e.currentTarget, status=$('password-status'),b=f.querySelector('button');if(!ewUser||!ewReady)return;const pw=f.elements.password.value;if(pw!==f.elements.confirm.value){status.textContent='Hai mật khẩu không khớp.';return;}b.disabled=true;try{const {error}=await ewClient.auth.updateUser({password:pw});if(error)throw error;f.reset();status.textContent='Đã đổi mật khẩu.';}catch(err){status.textContent='Không thể đổi mật khẩu: '+err.message;}finally{b.disabled=false;}}

// V2.6.1: presentation only; existing lesson identifiers and access checks remain unchanged.
const ew261Names=['Chào hỏi','Giới thiệu bản thân','Số đếm','Gia đình','Thời gian','Đồ vật','Hoạt động','Câu hỏi','Hội thoại cơ bản','Ôn tập','Ở nhà','Thói quen','Quán cà phê','Nhà hàng','Tại cửa hàng','Sân bay','Hỏi đường','Trò chuyện ngắn'];
const ew261Chapters=[['Những câu nói đầu tiên',[0,1,2]],['Thế giới xung quanh',[3,4,5]],['Hoạt động và giao tiếp',[6,7,8,9]],['Cuộc sống hằng ngày',[10,11]],['Ăn uống và mua sắm',[12,13,14]],['Du lịch và giao tiếp',[15,16,17]]];
let ew261Level='';
function ew261Select(level){ew261Level=level;renderFoundation();window.scrollTo(0,0)}
function renderFoundation(){if(ew261Level==='Pre-A1'){ew27Road();return;}if(ew261Level==='A1'){ew28Road();return;}if(ew261Level==='A2'){ew29Road();return;}const count=ewV3Done.size;const pct=Math.round(count/ewV3Total()*100);const levels=[['Pre-A1','Tiếng Anh mất gốc','🌱'],['A1','Tiếng Anh cơ bản','📘'],['A2','Tiếng Anh mở rộng','🎓']];app.innerHTML=`<div class="section-banner"><small>FOUNDATION ENGLISH</small><h1>Tiếng Anh nền tảng</h1><p>Khôi phục kiến thức và thực hành giao tiếp từng bước.</p><button class="secondary" onclick="${ew261Level?"ew261Select('')":"go('paths')"}">← ${ew261Level?'Các cấp độ':'Tất cả lộ trình'}</button><p>${count}/${ewV3Total()} bài hiện có · ${pct}%</p><div class="track"><i style="width:${pct}%"></i></div></div>`+(ew261Level?`<div class="card"><h2>${ew261Level} · ${levels.find(x=>x[0]===ew261Level)?.[1]}</h2><p>${ew261Level==='A2'?'Giáo trình đang xây dựng.':'Phân nhóm tạm thời các bài hiện có; giáo trình đang chuẩn hóa.'}</p></div>`+ew261Chapters.filter((c,j)=>ew261Level==='Pre-A1'?j<2:ew261Level==='A1'?j>=2:false).map(([name,ids],j)=>{const rows=lessons.map((l,i)=>({l,i})).filter(({l})=>ids.includes(Number(l.id)));return `<details class="card ew261-chapter" ${j===0?'open':''}><summary><strong>${esc(name)}</strong><small>${rows.filter(({i})=>state.done.includes(i)).length}/${rows.length} bài hoàn thành</small></summary><div class="ew261-lessons">${rows.map(({l,i})=>{const locked=l.is_premium&&!premium&&!window.ewAdminPreviewEnabled?.();const done=state.done.includes(i);const ready=unlocked(i);return `<div class="ew261-lesson ${locked?'ew261-premium':done?'ew261-done':''}"><button class="ew261-main" ${!locked&&!ready&&!Object.hasOwn(ewPilotLessons,Number(l.id))?'disabled':''} onclick="begin(${i})"><span>${locked?'🔒':done?'✓':ready?'▶':'🔒'}</span><span><small>Bài ${String(i+1).padStart(2,'0')}</small><strong>${esc(ewPilotLessons[l.id]?.title||l.title)} · ${esc(ewPilotLessons[l.id]?.vi||ew261Names[Number(l.id)]||'')}</strong><small>${done?'Đã hoàn thành · ':''}${locked?'Premium':(ready||Object.hasOwn(ewPilotLessons,Number(l.id)))?'Có thể học thử':'Chưa mở khóa'}</small></span></button><button class="secondary ew261-dialogue" ${!locked&&!ready?'disabled':''} onclick="begin(${i},'chat')">Hội thoại</button></div>`}).join('')}</div></details>`}).join(''):`<div class="ew261-levels">${levels.map(([level,title,icon])=>`<button class="card ew261-level" onclick="ew261Select('${level}')"><span class="ew261-level-icon">${icon}</span><span><small>${level}</small><strong>${title}</strong><small>${level==='A2'?'12 chương · 60 bài':level==='A1'?'12 chương · 60 bài':'6 chương · 30 bài'}</small></span><span class="ew-chev" aria-hidden="true">›</span></button>`).join('')}</div>`)}
// V2.6.3: isolated free pilot, no legacy XP writes.
let ewPilotId=0,ew263Phrases=[],ew263Notes=[],ew263Tasks=[];
let ew265Transition=false;
const ew265Stages=[ ["Học","LEARN","book-open","Khám phá mẫu câu và từ vựng mới"],["Hiểu","UNDERSTAND","lightbulb","Hiểu cách dùng qua ví dụ"],["Luyện tập","PRACTICE","puzzle","Rèn luyện nghe, đọc, viết và sắp xếp"],["Vận dụng","APPLY","messages-square","Thực hành trong tình huống giao tiếp"],["Ôn tập","REVIEW","clipboard-check","Kiểm tra kiến thức cuối bài"] ];
const ew265Icons={"book-open":`<path d="M12 7v14M3 4h4a5 5 0 0 1 5 3 5 5 0 0 1 5-3h4v14h-4a5 5 0 0 0-5 3 5 5 0 0 0-5-3H3z"/>`,lightbulb:`<path d="M9 18h6m-5 3h4M8 15a7 7 0 1 1 8 0l-1 2H9z"/>`,puzzle:`<path d="M3 3h7v4a2 2 0 1 0 4 0V3h7v7h-4a2 2 0 1 0 0 4h4v7h-7v-4a2 2 0 1 0-4 0v4H3z"/>`,"messages-square":`<path d="M3 3h14v11H8l-5 4zM8 17h8l5 4V8h-2"/>`,"clipboard-check":`<path d="M8 4H4v18h16V4h-4M8 2h8v5H8zM8 14l3 3 5-6"/>`};
function ew265Icon(i){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ew265Icons[ew265Stages[i][2]]}</svg>`}
let ew263Step=0,ew263Word=0,ew263Note=0,ew263Index=0,ew263Answers={},ew263Tiles=[],ew263Input='';
function ew262StartLocal(id=ewPilotId){if(!ewPilotLessons[id]||!ewReadySafe()||!ewUser)return;ew265Transition=false;ewPilotId=id;window.scrollTo(0,0);({phrases:ew263Phrases,notes:ew263Notes,tasks:ew263Tasks}=ewPilotLessons[id]);ew263Step=ew263Word=ew263Note=ew263Index=0;ew263Index=Math.max(0,ew2935First(1));ew263Answers={};ew263Tiles=[];ew263Input='';ew263Draw()}
function ew263Audio(t,slow=false){say(t,slow?.65:1)}
// V2.9.35: stage navigation is driven by each task's stage, NOT by array position (fixes early jump / skipped questions).
// V2.9.37: tiles are shuffled (stable per sentence) instead of simply reversed.
function ew2937Tiles(sentence){const w=String(sentence).split(' ');if(w.length<2)return w;const orig=w.join(' '),rev=w.slice().reverse().join(' ');let seed=0;for(const c of orig)seed=(seed*31+c.charCodeAt(0))>>>0;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};for(let t=0;t<40;t++){const a=w.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}const j2=a.join(' ');if(j2!==orig&&(w.length<3||j2!==rev))return a}return w.slice(1).concat(w[0])}
function ew2935First(step){return ew263Tasks.findIndex(q=>ew263Stage(q)===step)}
function ew2935NextIdx(step,from){for(let i=from+1;i<ew263Tasks.length;i++)if(ew263Stage(ew263Tasks[i])===step)return i;return -1}
function ew2935Pending(step){return ew263Tasks.findIndex((q,i)=>ew263Stage(q)===step&&!ew263Answers[i])}
function ew2935Count(step){return ew263Tasks.filter(q=>ew263Stage(q)===step).length}
function ew2935Pos(step,idx){let n=0;for(let i=0;i<=idx&&i<ew263Tasks.length;i++)if(ew263Stage(ew263Tasks[i])===step)n++;return n}
function ew2935Empty(step){return step===1?(!ew263Notes.length&&ew2935First(1)<0):(step>=2&&step<=4&&ew2935First(step)<0)}
function ew263Next(){window.speechSynthesis?.cancel();
 if(ew263Step>=1&&ew263Step<=4){const p=ew2935Pending(ew263Step);if(p>=0){ew263Index=p;ew263Tiles=[];ew263Input='';ew265Transition=false;ew263Draw();return}}
 ew263Step++;while(ew263Step<=4&&ew2935Empty(ew263Step))ew263Step++;
 if(ew263Step>=1&&ew263Step<=4){const f=ew2935First(ew263Step);if(f>=0)ew263Index=f;ew263Tiles=[];ew263Input=''}
 if(ew263Step===5)ewV3Save();ew265Transition=ew263Step<5;ew263Draw();window.scrollTo(0,0)}
function ew263Norm(t){return t.toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?,]/g,'').trim().replace(/\s+/g,' ')}
function ew263Submit(v){if(ew263Answers[ew263Index])return;const q=ew263Tasks[ew263Index];const ok=Array.isArray(q[2])?v===q[3]:ew273Match(q,v);ew263Answers[ew263Index]={ok,v};ew263Draw()}
function ew263Stage(q){return q[0]==='Hiểu'?1:(q[0]==='Hội thoại'||q[0]==='Vận dụng')?3:q[0]==='Ôn tập'?4:2}
function ew263Advance(){ew263Tiles=[];ew263Input='';const n=ew2935NextIdx(ew263Step,ew263Index);if(n>=0){ew263Index=n;ew263Draw()}else ew263Next()}
function ew263Sound(t){return `<button class="secondary ew263-sound" data-say="${esc(t)}" onclick="ew263Audio(this.dataset.say)">▶ Nghe mẫu</button><button class="secondary ew263-sound" data-say="${esc(t)}" onclick="ew263Audio(this.dataset.say,true)">Nghe chậm</button>`}
function ew272Prompt(q){
 const raw=q[1]; let instruction='', content=raw, label='ĐỀ BÀI';
 if(q[0]==='Đọc'&&q[5])return `<p class="ew272-instruction">Đọc đoạn văn và trả lời câu hỏi</p><div class="ew272-prompt reading"><small>ĐOẠN VĂN</small><div>${esc(q[5])}</div></div><small class="ew272-label">CÂU HỎI</small><h2>${esc(raw)}</h2>`;
 if(q[0]==='Nghe'&&q[5])return `<p class="ew272-instruction">Nghe mẫu rồi trả lời</p><div class="ew272-prompt reading"><small>NGHE ĐOẠN ÂM THANH</small><div class="actions">${ew263Sound(q[5])}</div></div><h2>${esc(raw)}</h2>`;
 const match=raw.match(/^(Chọn tiếng Anh tương ứng|Viết tiếng Anh theo mẫu|Chọn nghĩa của câu hoặc cụm từ bên dưới):\s*(.+)$/);
 if(match){instruction=match[1];content=match[2];label='CÂU CẦN DỊCH';}
 else if(raw.startsWith('Chọn nghĩa của “')){instruction='Chọn nghĩa tiếng Việt tương ứng';content=raw.replace(/^Chọn nghĩa của “/,'').replace(/”[.?]?$/,'');label='CÂU CẦN DỊCH';}
 else if(q[0]==='Sắp xếp'){instruction='Sắp xếp các từ thành câu tiếng Anh';label='CÂU CẦN DỊCH';}
 else if(q[0]==='Hội thoại'){instruction='Chọn câu trả lời phù hợp';label='TÌNH HUỐNG GIAO TIẾP';}
 else if(raw.includes('___')){instruction='Chọn từ thích hợp';label='HOÀN THÀNH CÂU';}
 return `<p class="ew272-instruction">${esc(instruction||'Đọc kỹ đề bài')}</p><div class="ew272-prompt"><small>${label}</small><div>${esc(content)}</div></div>${q[5]?`<div class="actions">${ew263Sound(q[5])}</div>`:''}`;
}
function ew263Draw(){if(!ewReadySafe()||!ewUser)return;const oldPanel=app.querySelector('.ew265');const oldStage=oldPanel?.dataset.renderStage;const renderStage=String(ewPilotId)+':'+ew263Step+':'+ew265Transition;const keepScroll=oldStage===renderStage;const oldY=window.scrollY;document.body.classList.add('ew-focus');let body='';const steps=['Học','Hiểu','Luyện tập','Vận dụng','Ôn tập'];const p=ew263Phrases[ew263Word];
if(ew265Transition){const st=ew265Stages[ew263Step];body=`<div class="ew265-transition"><div class="ew265-complete">✓ Hoàn thành phần ${esc(ew265Stages[ew263Step-1][0])}!</div><small>Đã hoàn thành ${ew263Step}/5 phần</small><div class="ew265-intro">${ew265Icon(ew263Step)}<small>TIẾP THEO · PHẦN ${ew263Step+1}/5</small><h2>${st[0]}</h2><p>${st[3]}</p></div><button onclick="ew265Transition=false;ew263Draw();window.scrollTo(0,0)">Bắt đầu phần ${st[0]} →</button></div>`}
else if(ew263Step===0)body=`<div class="ew263-hero"><div><small>01 · LEARN</small><h2>Giao tiếp ngay từ hôm nay</h2><p>${esc(ewPilotLessons[ewPilotId].goal)}</p></div><img src="images/mascot.png" alt="" onerror="this.hidden=true"></div><small>MẪU CÂU ${ew263Word+1}/${ew263Phrases.length}</small><div class="ew262-phrase"><h2>${esc(p[0])}</h2><span class="ew263-ipa">${esc(p[1])}</span><strong>${esc(p[2])}</strong><p>${esc(p[3])}</p><div class="actions">${ew263Sound(p[0])}</div></div><div class="actions"><button class="secondary" ${ew263Word===0?'disabled':''} onclick="ew263Word--;ew263Draw()">← Trước</button><button onclick="if(ew263Word===ew263Phrases.length-1)ew263Next();else{ew263Word++;ew263Draw()}">Tiếp tục →</button></div>`;
else if(ew263Step===1&&ew263Note<ew263Notes.length){const n=ew263Notes[ew263Note];body=`<small>02 · UNDERSTAND · ${ew263Note+1}/${ew263Notes.length}</small><h2>${n[0]}</h2><div class="ew262-note"><p>${esc(n[1])}</p></div><div class="ew262-phrase"><h3>${esc(n[2])}</h3><p>${esc(n[3])}</p><div class="actions">${ew263Sound(n[2])}</div></div>${ewPilotLessons[ewPilotId].grammarLink?`<p><button class="secondary" onclick="if(confirm('Rời bài học để xem ngữ pháp? Tiến độ phiên này chưa được lưu.')){go('grammar');ewGDetail('${ewPilotLessons[ewPilotId].grammarLink}')}">Tra cứu ngữ pháp →</button></p>`:''}<button onclick="ew263Note++;if(ew263Note>=ew263Notes.length&&ew2935First(1)<0)ew263Next();else ew263Draw()">${ew263Note===ew263Notes.length-1?'Thử áp dụng':'Kiến thức tiếp theo'} →</button>`}
else if(ew263Step<5){const q=ew263Tasks[ew263Index],a=ew263Answers[ew263Index],tiles=typeof q[2]==='string'?ew2937Tiles(q[2]):[];body=`<div class="ew263-meta"><strong>${q[0]}</strong><small>Câu ${ew2935Pos(ew263Step,ew263Index)}/${ew2935Count(ew263Step)}</small></div>${q[0]==='Hội thoại'?`<div class="ew263-hero"><div><small>SITUATION</small><h3>${esc(ewPilotLessons[ewPilotId].scene)}</h3></div><img src="images/home.png" alt="" onerror="this.hidden=true"></div>`:''}${ew272Prompt(q)}`;
if(Array.isArray(q[2]))body+='<small class="ew272-label">CHỌN ĐÁP ÁN ĐÚNG</small>'+q[2].map((v,i)=>`<button class="option ${a&&ew263Step===4&&a.v===i?'ew265-selected':a&&ew263Step!==4&&i===q[3]?'right':a&&ew263Step!==4&&a.v===i?'wrong':''}" ${a?'disabled':''} onclick="ew263Submit(${i})"><span class="ew272-letter">${String.fromCharCode(65+i)}</span><span>${esc(v)}</span></button>`).join('');
else if(q[0]==='Sắp xếp')body+=`<div class="ew262-note">${esc(ew263Tiles.map(i=>tiles[i]).join(' ')||'Chọn từ để tạo câu')}</div><div class="actions">${tiles.map((v,i)=>`<button class="secondary" ${a||ew263Tiles.includes(i)?'disabled':''} onclick="ew263Tiles.push(${i});ew263Draw()">${esc(v)}</button>`).join('')}</div>${a?'':`<div class="actions"><button class="secondary" onclick="ew263Tiles=[];ew263Draw()">Làm lại</button><button ${ew263Tiles.length!==tiles.length?'disabled':''} onclick="ew263Submit(ew263Tiles.map(i=>ew2937Tiles(ew263Tasks[ew263Index][2])[i]).join(' '))">Kiểm tra</button></div>`}`;
else body+=`<input id="ew263-input" aria-label="Câu trả lời tiếng Anh" placeholder="Nhập câu tiếng Anh" value="${esc(a?a.v:ew263Input)}" ${a?'disabled':''} oninput="ew263Input=this.value" onkeydown="if(event.key==='Enter'&&this.value.trim())ew263Submit(this.value)">${a?'':'<button onclick="if(ew263Input.trim())ew263Submit(ew263Input)">Kiểm tra</button>'}`;
if(a&&ew263Step!==4)body+=`<div class="ew263-feedback ${a.ok?'ok':'bad'}" role="status"><b>${a.ok?'Chính xác!':'Chưa chính xác'}</b><p>${esc(q[4])}</p><p>Đáp án: ${esc(Array.isArray(q[2])?q[2][q[3]]:q[2])}</p></div><button onclick="ew263Advance()">Tiếp tục →</button>`;
if(a&&ew263Step===4)body+=`<div class="ew265-recorded" role="status">✓ Đã ghi nhận câu trả lời</div><button onclick="ew263Advance()">${ew2935NextIdx(4,ew263Index)<0?"Nộp bài":"Câu tiếp theo"} →</button>`;
}else{body=ew273Results(ew263Tasks,ew263Answers,`<button onclick="ew273NextLesson()">Bài học tiếp theo →</button><button class="secondary" onclick="ew273Retry()">Luyện lại lỗi sai</button><button class="secondary" onclick="ew262Start()">Học lại</button><button class="secondary" onclick="ew29Back()">Về lộ trình</button>`);}

const stage=Math.min(ew263Step,4),st=ew265Stages[stage];const ids=ew263Tasks.map((q,i)=>ew263Stage(q)===stage?i:-1).filter(i=>i>=0);const total=stage===0?ew263Phrases.length:ids.length+(stage===1?ew263Notes.length:0);const done=ew263Step===5?total:ew265Transition?0:stage===0?ew263Word:ids.filter(i=>ew263Answers[i]).length+(stage===1?ew263Note:0);const pct=total?Math.round(done/total*100):0;
const adminJump=window.ewAdminPreviewAuthorized?.()?`<div class="ew-write-admin-jump"><label for="ew-admin-stage">🛡 Admin · Đến phần</label><select id="ew-admin-stage" onchange="ewAdminPreviewGoStage(Number(this.value))">${steps.map((x,i)=>`<option value="${i}" ${i===ew263Step?'selected':''}>${i+1}. ${x}</option>`).join('')}</select></div>`:'';
const markup=`<section data-render-stage="${renderStage}" class="panel ew262 ew263 ew265 stage-${stage}"><button class="secondary" onclick="ew29Back()">← Lộ trình</button><small>${ewPilotId>=300?'A2':ewPilotId>=200?'A1':'PRE-A1'} · LESSON ${String(ewPilotId>=300?ewPilotId-299:ewPilotId>=200?ewPilotId-199:ewPilotId>=100?ewPilotId-99:ewPilotId+1).padStart(2,'0')} · CURRICULUM</small><h1>${esc(ewPilotLessons[ewPilotId].title)}</h1><p>${esc(ewPilotLessons[ewPilotId].vi)}</p><div class="ew265-progress-label"><span>Tiến độ toàn bài</span><b>${Math.round((ew263Step===5?5:ew263Step+(ew265Transition?0:pct/100))/5*100)}%</b></div><div class="track"><i style="width:${(ew263Step===5?5:ew263Step+(ew265Transition?0:pct/100))/5*100}%"></i></div>${adminJump}<div class="ew262-steps">${steps.map((x,i)=>window.ewAdminPreviewAuthorized?.()?`<button type="button" class="ew-admin-stage-button ${i===ew263Step?'current':''}" ${i===ew263Step?'aria-current="step"':''} onclick="ewAdminPreviewGoStage(${i})" title="Admin: mở trực tiếp phần ${x}">${ew265Icon(i)}<span>${i+1}. ${x}</span></button>`:`<span class="${i===ew263Step?'current':i<ew263Step?'ew263-done':''}" ${i===ew263Step?'aria-current="step"':''}>${i<ew263Step?'✓':ew265Icon(i)}<span>${i+1}. ${x}</span></span>`).join('')}</div>${ew263Step<5&&!ew265Transition?`<div class="ew265-stage-head">${ew265Icon(stage)}<div><small>PHẦN ${stage+1}/5 · ${st[1]}</small><h2>${st[0]}</h2><p>${st[3]}</p></div></div><div class="ew265-progress-label"><span>Tiến độ phần ${st[0]}</span><b>${done}/${total}</b></div><div class="ew265-mini-track"><i style="width:${pct}%"></i></div>`:''}<div class="ew265-body">${body}</div></section>`;
if(keepScroll&&oldPanel){
 const tpl=document.createElement('template');tpl.innerHTML=markup;const fresh=tpl.content.firstElementChild;
 const oldBody=oldPanel.querySelector('.ew265-body'),newBody=fresh.querySelector('.ew265-body');
 if(ew263Step===0&&!ew265Transition&&oldBody.querySelector('.ew262-phrase')){
  const card=oldBody.querySelector('.ew262-phrase'),nextCard=newBody.querySelector('.ew262-phrase');
  for(const sel of ['h2','.ew263-ipa','strong','p'])card.querySelector(sel).textContent=nextCard.querySelector(sel).textContent;
  card.querySelectorAll('[data-say]').forEach(b=>b.dataset.say=p[0]);
  oldBody.querySelector(':scope > small').textContent=newBody.querySelector(':scope > small').textContent;
  oldBody.querySelector(':scope > .actions > button').disabled=ew263Word===0;
 }else{oldBody.replaceChildren(...newBody.childNodes);}
 oldPanel.querySelectorAll('.ew265-progress-label b').forEach((el,i)=>el.textContent=fresh.querySelectorAll('.ew265-progress-label b')[i].textContent);
 oldPanel.querySelectorAll('.track i,.ew265-mini-track i').forEach((el,i)=>el.style.width=fresh.querySelectorAll('.track i,.ew265-mini-track i')[i].style.width);
 if(window.scrollY!==oldY)window.scrollTo({top:oldY,behavior:'instant'});
}else{app.innerHTML=markup;}
}

// V2.6.6: practice sessions reuse only the three explicitly free pilot lessons.
function ew266Type(p){return ({listen:['Luyện nghe','🎧','Nghe'],speak:['Luyện nói','🎙️','Nói'],reading:['Luyện đọc','📖','Đọc'],writing:['Luyện viết','✍️','Viết'], 'grammar-practice':['Bài tập ngữ pháp','📝','Ngữ pháp']})[p]}
let ew266Session=null;
function ew266Pool(p,id){const l=ewPilotLessons[id];if(!l)return [];if(p==='speak')return l.phrases.map(x=>['Nói',x[0],x[0],0,x[2]]);if(p==='grammar-practice'&&id>=100)return l.tasks.filter(q=>q[0]==='Hiểu');if(p==='grammar-practice')return ({0:[['Ngữ pháp','I’m là dạng rút gọn của từ nào?',['I am','I is','I are'],0,'I’m = I am.'],['Ngữ pháp','Chọn câu đúng.',['I good.','I am good.','I are good.'],1,'I đi với am.']],1:[['Ngữ pháp','I am ___ engineer.',['a','an','the'],1,'Dùng an trước âm nguyên âm.'],['Ngữ pháp','Chọn câu giới thiệu tên.',['My name is Mai.','My name are Mai.','My name am Mai.'],0,'My name là chủ ngữ số ít, đi với is.']],2:[['Ngữ pháp','Mai is a teacher. ___ is a teacher.',['He','She','They'],1,'She thay cho Mai trong ngữ cảnh này.'],['Ngữ pháp','Alex and I are friends. ___ are friends.',['We','It','He'],0,'We chỉ người nói cùng người khác.']]})[id]||[];return l.tasks.filter(q=>q[0]===ew266Type(p)[2]);}
function ewWritingTopicIcon(l,id){
 const text=((l?.title||'')+' '+(l?.vi||'')).toLowerCase();
 const rules=[[/greet|chào hỏi|conversation/, '👋'],[/introduc|giới thiệu/, '🙋'],[/thank|apolog|cảm ơn|xin lỗi/, '💐'],[/review|ôn tập/, '🧩'],[/number|số đếm|con số|price|giá/, '🔢'],[/family|gia đình/, '👨‍👩‍👧'],[/food|meal|restaurant|ăn uống|món/, '🍽️'],[/travel|airport|hotel|du lịch|sân bay/, '✈️'],[/home|house|nhà ở/, '🏡'],[/work|job|công việc/, '💼'],[/time|date|lịch|thời gian/, '🕒'],[/shop|buy|mua sắm/, '🛍️'],[/weather|thời tiết/, '🌤️'],[/health|clinic|sức khỏe/, '🩺'],[/direction|city|đường|thành phố/, '🗺️'],[/hobby|free time|sở thích/, '🎨']];
 return rules.find(([re])=>re.test(text))?.[1]||['📝','📒','💬','🌿','✏️'][Number(id)%5];
}
function ew266Hub(p){ew266Session=null;const t=ew266Type(p);app.innerHTML=`<div class="section-banner"><small>ENGLISH WORLD · PRACTICE CENTER</small><h1>${t[0]}</h1><p>Chọn chủ đề để luyện tập độc lập với lộ trình.</p></div><button class="secondary" onclick="go('practice')">← Luyện tập</button><div class="category-grid ew266-grid">${Object.keys(ewPilotLessons).filter(id=>Number(id)>=100).map(id=>`<button class="category-card" onclick="ew266Start('${p}',${Number(id)})"><span class="category-icon">${p==='writing'?ewWritingTopicIcon(ewPilotLessons[id],id):t[1]}</span><strong>${esc(ewPilotLessons[id].title)}</strong><span>${esc(ewPilotLessons[id].vi)}</span><small>${Number(id)>=200?'A1':'Pre-A1'} · ${ewV3Label(Number(id))}</small><span class="category-link">Bắt đầu →</span></button>`).join('')}</div>${p==='speak'?'<p class="muted">Một nút để ghi âm và nhận diện lời nói cùng lúc. Văn bản có thể xuất hiện dần khi Chrome nhận diện; đây không phải điểm phát âm.</p>':''}`;}
function ew266StartLocal(p,id){ewSpeechCleanup();if(!ewReadySafe()||!ewUser||page!==p)return;const pool=ew266Pool(p,id);if(!pool.length)return;ew266Session={p,id,pool,i:0,answers:[]};ew266Draw();}
function ew266Submit(v){const s=ew266Session;if(!s||s.p!==page||s.answers[s.i])return;const q=s.pool[s.i];const ok=s.p==='speak'?null:Array.isArray(q[2])?v===q[3]:ew273Match(q,v);s.answers[s.i]={v,ok};ew266Draw();}
function ew266Next(){ewSpeechCleanup();const s=ew266Session;if(!s||!s.answers[s.i])return;voiceCancel();speechSynthesis?.cancel();s.i++;ew266Draw();window.scrollTo(0,0);}
let ewSpeechRecorder=null,ewSpeechAudioUrl=null,ewSpeechTimer=null;
function ewSpeechStop(){if(ewSpeechRecorder&&ewSpeechRecorder.state!=='inactive')try{ewSpeechRecorder.stop()}catch{};clearTimeout(ewSpeechTimer)}
function ewSpeechCleanup(){ew298Run++;if(ew2910Session){ew2910Session.stopping=true;try{ew2910Session.rec?.stop()}catch{}ew2910Session.closeMeter?.();ew2910Session.closeStream();ew2910Session=null}voiceCancel();if(ew299Recognition){try{ew299Recognition.abort()}catch{}ew299Recognition=null}ewSpeechStop();if(ewSpeechAudioUrl){URL.revokeObjectURL(ewSpeechAudioUrl);ewSpeechAudioUrl=null}}
async function ewSpeechRecord(){
 const status=$('ew266-record-status'),button=$('ew266-record-button');if(!status||!button)return;
 if(ewSpeechRecorder?.state==='recording'){ewSpeechStop();return}
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){status.textContent='Không thể ghi âm trên trình duyệt này. Hãy mở trang HTTPS bằng Chrome hoặc Safari.';return}
 voiceCancel();ewSpeechCleanup();let stream;
 try{
  button.disabled=true;status.textContent='Đang yêu cầu quyền micro…';
  stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(!status.isConnected){stream.getTracks().forEach(t=>t.stop());return}
  const chunks=[],rec=new MediaRecorder(stream);ewSpeechRecorder=rec;
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  rec.onstop=()=>{clearTimeout(ewSpeechTimer);stream.getTracks().forEach(t=>t.stop());if(ewSpeechRecorder===rec)ewSpeechRecorder=null;if(!status.isConnected)return;button.disabled=false;button.textContent='🎙️ Ghi âm lại';if(!chunks.length){status.textContent='Không thu được âm thanh. Kiểm tra micro rồi thử lại.';return}const blob=new Blob(chunks,{type:rec.mimeType||'audio/webm'});ewSpeechAudioUrl=URL.createObjectURL(blob);const player=$('ew266-record-playback');if(player){player.src=ewSpeechAudioUrl;player.hidden=false}status.textContent='Đã ghi âm. Bấm phát để nghe lại và so sánh với câu mẫu. Âm thanh chỉ nằm trên thiết bị, không được tải lên máy chủ.'};
  rec.onerror=()=>{status.textContent='Ghi âm bị lỗi. Vui lòng thử lại.';ewSpeechStop()};
  rec.start();button.disabled=false;button.textContent='■ Dừng ghi âm';status.textContent='Đang ghi âm (tối đa 10 giây)…';ewSpeechTimer=setTimeout(ewSpeechStop,10000);
 }catch(e){stream?.getTracks().forEach(t=>t.stop());button.disabled=false;status.textContent=e.name==='NotAllowedError'?'Micro bị từ chối. Hãy cấp quyền micro trong cài đặt trang web.':'Không mở được micro: '+e.name}
}
function ew297Tokens(value){return String(value||'').toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9'\s]/g,' ').replace(/\s+/g,' ').trim().split(' ').filter(Boolean)}
function ew297Compare(expected,heard){
 const a=ew297Tokens(expected),b=ew297Tokens(heard),dp=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)dp[i][j]=a[i-1]===b[j-1]?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);
 const matched=dp[a.length][b.length],pct=a.length?Math.round(100*matched/Math.max(a.length,b.length)):0;
 return {pct,matched,total:a.length};
}
let ew298Run=0,ew299Recognition=null;
function ew299Diff(expected,heard){
 const a=ew297Tokens(expected),b=ew297Tokens(heard),m=a.length,n=b.length;
 const dp=Array.from({length:m+1},()=>Array(n+1).fill(0));
 for(let i=0;i<=m;i++)dp[i][0]=i;
 for(let j=0;j<=n;j++)dp[0][j]=j;
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)dp[i][j]=Math.min(dp[i-1][j]+1,dp[i][j-1]+1,dp[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
 let i=m,j=n,items=[];while(i||j){
  if(i&&j&&a[i-1]===b[j-1]&&dp[i][j]===dp[i-1][j-1]){items.push(['ok',b[--j]]);i--;}
  else if(i&&j&&dp[i][j]===dp[i-1][j-1]+1){items.push(['different',b[--j]]);i--;}
  else if(j&&dp[i][j]===dp[i][j-1]+1)items.push(['extra',b[--j]]);
  else{items.push(['missing',a[--i]]);}
 }
 const matched=items.filter(x=>x[0]==='ok').length;
 return {items:items.reverse(),matched,total:m,pct:Math.round(100*matched/Math.max(1,m,n))};
}
function ew299Render(f,expected,heard,final){
 if(!f?.isConnected)return;
 f.replaceChildren();const heading=document.createElement('p');heading.textContent=final?'Chrome nhận diện được:':'Đang nhận diện trực tiếp (có thể thay đổi):';f.append(heading);
 const spoken=document.createElement('div');spoken.className='ew299-live';spoken.textContent=heard||'Đang chờ lời nói…';f.append(spoken);
 if(!final||!heard)return;
 const d=ew299Diff(expected,heard),score=document.createElement('p');score.textContent='Khớp nội dung nhận diện: '+d.pct+'% ('+d.matched+'/'+d.total+' từ mẫu). Không phải điểm phát âm.';f.append(score);
 const marks=document.createElement('div');marks.className='ew299-diff';marks.setAttribute('aria-label','Đối chiếu từ');
 for(const [kind,word] of d.items){const span=document.createElement('span');span.className='ew299-'+kind;span.textContent=word;span.title=({ok:'Trùng câu mẫu',different:'Từ khác câu mẫu',extra:'Từ nhận diện thêm',missing:'Từ thiếu so với câu mẫu'})[kind];marks.append(span)}f.append(marks);
 const hint=document.createElement('p');hint.className='muted';hint.textContent='Chữ là kết quả Chrome dự đoán từ âm thanh; khi phát âm chưa rõ Chrome vẫn có thể tự đoán thành câu đúng.';f.append(hint);
}
// V2.9.11: iOS audio-first recording; desktop live transcription preserved.
// V2.9.12: live audio level meter + iOS uncompressed WAV fallback.
function ew2912Wave(samples, sampleRate){
 const length=samples.length, out=new ArrayBuffer(44+length*2), v=new DataView(out);
 const str=(off,t)=>{for(let i=0;i<t.length;i++)v.setUint8(off+i,t.charCodeAt(i))};
 str(0,'RIFF');v.setUint32(4,36+length*2,true);str(8,'WAVE');str(12,'fmt ');
 v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
 v.setUint32(24,sampleRate,true);v.setUint32(28,sampleRate*2,true);
 v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,length*2,true);
 for(let i=0;i<length;i++){const x=Math.max(-1,Math.min(1,samples[i]));v.setInt16(44+i*2,x<0?x*32768:x*32767,true)}
 return new Blob([out],{type:'audio/wav'});
}
function ew2912Meter(session,stream,ios){
 const el=$('ew2912-meter'),caption=$('ew2912-level');
 if(!el)return;
 const AudioCtx=window.AudioContext||window.webkitAudioContext;
 if(!AudioCtx){if(caption)caption.textContent='Không hỗ trợ đo âm lượng trên trình duyệt này.';return}
 try{
  const keepCtx=ios&&ewKeepMic&&ewKeepMic.stream===stream&&ewKeepMic.ctx&&ewKeepMic.ctx.state!=='closed';
  const ctx=keepCtx?ewKeepMic.ctx:new AudioCtx();if(ios&&ewKeepMic&&ewKeepMic.stream===stream)ewKeepMic.ctx=ctx;
  const source=ctx.createMediaStreamSource(stream),analyser=ctx.createAnalyser();
  analyser.fftSize=1024;analyser.smoothingTimeConstant=.7;source.connect(analyser);
  const bars=Array.from(el.querySelectorAll('.ew2912-bar'));
  const data=new Uint8Array(analyser.fftSize);let frame=0,peak=0;
  const paint=()=>{
   if(session.stopping)return;
   analyser.getByteTimeDomainData(data);
   let sum=0;for(const x of data){const y=(x-128)/128;sum+=y*y}
   const rms=Math.sqrt(sum/data.length);peak=Math.max(peak,rms);
   const level=Math.min(1,Math.max(0,(rms-.008)*9));
   bars.forEach((bar,i)=>{const bias=.55+.45*Math.sin(i*1.8+frame*.17);bar.style.height=(5+Math.round(35*level*bias))+'px'});
   if(caption)caption.textContent=level>.08?'Micro đang nhận tiếng':'Đang nghe · Hãy nói gần micro';
   frame++;session.meterFrame=requestAnimationFrame(paint);
  };
  session.meterFrame=requestAnimationFrame(paint);
  session.audioCtx=ctx;session.audioSource=source;session.analyser=analyser;
  session.closeMeter=()=>{
   cancelAnimationFrame(session.meterFrame);
   bars.forEach(bar=>bar.style.height='5px');
   try{session.processor?.disconnect()}catch{}
   try{session.silentGain?.disconnect()}catch{}
   try{source.disconnect()}catch{}
   try{analyser.disconnect()}catch{}
   if(!(ios&&ewKeepMic&&ewKeepMic.ctx===ctx))ctx.close().catch(()=>{});
   if(caption)caption.textContent='Đã dừng thu âm';
  };
  ctx.resume().catch(()=>{});
  // iOS: capture PCM into a WAV file to avoid silent/incompatible MP4 recordings.
  if(ios){
   const processor=ctx.createScriptProcessor(2048,1,1),silent=ctx.createGain();silent.gain.value=0;
   session.pcm=[];session.pcmRate=ctx.sampleRate;
   processor.onaudioprocess=e=>{
    if(session.stopping)return;
    const input=e.inputBuffer.getChannelData(0);
    session.pcm.push(new Float32Array(input));
   };
   source.connect(processor);processor.connect(silent);silent.connect(ctx.destination);
   session.processor=processor;session.silentGain=silent;
  }
 }catch(err){if(caption)caption.textContent='Không thể hiển thị mức âm thanh.'}
}
function ew2912PcmBlob(session){
 if(!session.pcm?.length)return null;
 const total=session.pcm.reduce((n,a)=>n+a.length,0);
 if(total<2048)return null;
 const targetRate=16000,ratio=session.pcmRate/targetRate;
 const all=new Float32Array(total);let offset=0;
 for(const part of session.pcm){all.set(part,offset);offset+=part.length}
 const size=Math.floor(total/ratio),resampled=new Float32Array(size);
 for(let i=0;i<size;i++){
  const a=Math.floor(i*ratio),b=Math.min(total,Math.max(a+1,Math.floor((i+1)*ratio)));
  let sum=0;for(let j=a;j<b;j++)sum+=all[j];resampled[i]=sum/(b-a);
 }
 return ew2912Wave(resampled,targetRate);
}
let ew2910Session=null,ewKeepMic=null,ewIosRecBusy=false;
setInterval(()=>{if(ewKeepMic&&!(typeof page!=='undefined'&&(page==='speak'||page==='chat'))){try{ewKeepMic.stream.getTracks().forEach(t=>t.stop())}catch{}try{ewKeepMic.ctx?.close()}catch{}ewKeepMic=null}},4000);
addEventListener('pagehide',()=>{try{ewKeepMic?.stream.getTracks().forEach(t=>t.stop())}catch{}ewKeepMic=null});
function ew2910Mime(){
 if(!window.MediaRecorder?.isTypeSupported)return '';
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const choices=ios?['audio/mp4','audio/webm;codecs=opus','audio/webm']:['audio/webm;codecs=opus','audio/webm','audio/mp4'];
 return choices.find(x=>MediaRecorder.isTypeSupported(x))||'';
}
function ew2910Finish(session){
 if(!session||session.stopping)return;
 session.stopping=true;clearTimeout(ewSpeechTimer);
 const btn=$('ew298-main'),status=$('ew266-record-status');
 if(btn&&session.run===ew298Run){btn.disabled=true;btn.textContent='Đang hoàn tất…'}
 if(status&&session.run===ew298Run)status.textContent='Đang hoàn tất bản ghi…';
 if(session.iosPcm){session.onstop?.()}else if(session.rec?.state!=='inactive'){
  try{session.rec.requestData()}catch{}
  try{session.rec.stop()}catch{session.onstop?.()}
 }else session.onstop?.();
 if(session.recognition){try{session.recognition.stop()}catch{}}
}
async function ew298Speak(){
 const button=$('ew298-main'),f=$('ew266-voice'),status=$('ew266-record-status'),s=ew266Session;
 if(!button||!f||!status||!s||s.p!=='speak')return;
 if(ew2910Session&&!ew2910Session.stopping){ew2910Finish(ew2910Session);return}
 if(ew2910Session?.stopping)return;
 ewSpeechCleanup();const run=++ew298Run;f.replaceChildren();
 const expected=s.pool[s.i]?.[1]||'';
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){
  status.textContent='Thiết bị cần HTTPS và quyền micro. Hãy thử Safari hoặc Chrome mới nhất.';return;
 }
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 let stream=null;
 try{
  button.disabled=true;status.textContent='Đang kết nối micro…';
  // Mono and no forced echo processing: some iOS devices produce silent files when
  // speech recognition and browser audio processing compete for the same microphone.
  // iOS: nhận diện chữ khởi động trước, rồi mở (hoặc dùng lại) micro đang mở sẵn.
  let iosPre=null;
  if(ios){for(let w=0;w<30&&ewIosRecBusy;w++)await new Promise(r=>setTimeout(r,100));iosPre={ctl:null};}
  if(ios&&ewKeepMic&&ewKeepMic.stream.getAudioTracks().some(t=>t.readyState==='live')){stream=ewKeepMic.stream}
  else{
   stream=await navigator.mediaDevices.getUserMedia({audio:ios?{channelCount:1}:{echoCancellation:true,noiseSuppression:true}});
   if(ios)ewKeepMic={stream,ctx:null};
  }
  if(run!==ew298Run||!button.isConnected){if(!ios)stream.getTracks().forEach(t=>t.stop());return}
  const mime=ew2910Mime();
  // On iOS use Web Audio PCM capture and WAV playback; MediaRecorder is a fallback.
  const session={run,rec:null,iosPcm:false,recognition:null,stopping:false,
   closeStream(){if(this.closed)return;this.closed=true;if(ios&&ewKeepMic&&ewKeepMic.stream===stream)return;stream.getTracks().forEach(t=>t.stop())}};
  ew2910Session=session;
  ew2912Meter(session,stream,ios);
  session.iosPcm=!!(ios&&session.processor);
  const chunks=[];
  if(!session.iosPcm){
   if(!window.MediaRecorder)throw new Error('MediaRecorderUnavailable');
   session.rec=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream);
   ewSpeechRecorder=session.rec;
   session.rec.ondataavailable=e=>{if(e.data?.size>0)chunks.push(e.data)};
   session.rec.onerror=()=>{if(run===ew298Run&&status.isConnected)status.textContent='Lỗi thu âm trên thiết bị.';ew2910Finish(session)};
  }
  session.onstop=()=>{
   if(session.finished)return;session.finished=true;
   clearTimeout(ewSpeechTimer);
   // Read the captured PCM before closing the AudioContext.
   let blob=session.iosPcm?ew2912PcmBlob(session):new Blob(chunks,{type:session.rec?.mimeType||mime||'audio/webm'});
   session.closeMeter?.();session.closeStream();
   if(ewSpeechRecorder===session.rec)ewSpeechRecorder=null;
   if(ew2910Session===session)ew2910Session=null;
   if(run!==ew298Run||!button.isConnected)return;
   button.disabled=false;button.textContent='🎙️ Nói lại';
   if(!blob||blob.size<1500){status.textContent='Không nhận được dữ liệu âm thanh. Hãy thử lại hoặc kiểm tra micro.';return}
   if(ewSpeechAudioUrl)URL.revokeObjectURL(ewSpeechAudioUrl);
   ewSpeechAudioUrl=URL.createObjectURL(blob);
   const player=$('ew266-record-playback');
   if(!player){status.textContent='Đã ghi âm nhưng không tìm thấy trình phát.';return}
   player.hidden=false;player.pause();player.src=ewSpeechAudioUrl;
   player.onloadedmetadata=()=>{if(run===ew298Run&&status.isConnected)status.textContent='Đã ghi âm. Bấm phát để nghe lại.'};
   player.onerror=()=>{if(run===ew298Run&&status.isConnected)status.textContent='Không phát được bản ghi. Hãy thử Safari phiên bản mới.'};
   player.load();status.textContent='Đã ghi âm. Đang chuẩn bị nghe lại…';
  };
  if(session.rec)session.rec.onstop=session.onstop;
  stream.getAudioTracks().forEach(t=>t.addEventListener('ended',()=>{if(!session.stopping)ew2910Finish(session)},{once:true}));
  if(session.rec)session.rec.start(ios?undefined:1000);
  button.disabled=false;button.textContent='■ Dừng nói';
  status.textContent=ios?'Đang thu âm WAV trên iPhone. Nói để kiểm tra thanh âm lượng.':'Đang ghi âm và nhận diện tiếng Anh (tối đa 20 giây).';
  if(ios){
   const R=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!R)f.textContent='Trình duyệt chưa hỗ trợ phụ đề trực tiếp; ghi âm vẫn hoạt động.';
   else{
    // Nhận diện từng câu ngắn rồi tự nối tiếp; chờ lần trước kết thúc hẳn và tự thử lại khi bị hủy.
    const ctl={active:true,retries:0,final:'',cur:'',lastErr:'',r:null};
    const api={stop(){ctl.active=false;try{ctl.r&&ctl.r.stop()}catch{}},abort(){ctl.active=false;try{ctl.r&&ctl.r.abort()}catch{}}};
    session.recognition=api;ew299Recognition=api;
    const spawn=()=>{
     if(!ctl.active||run!==ew298Run)return;
     const r=new R();ctl.r=r;r.lang='en-US';r.continuous=false;r.interimResults=true;r.maxAlternatives=1;
     let got=false;ewIosRecBusy=true;
     r.onresult=e=>{if(run!==ew298Run||!f.isConnected)return;got=true;ctl.retries=0;let t='';for(let k=0;k<e.results.length;k++)t+=e.results[k][0].transcript+' ';ctl.cur=t.trim();ew299Render(f,expected,(ctl.final+' '+ctl.cur).trim(),false)};
     r.onerror=e=>{ctl.lastErr=e.error;if(e.error!=='aborted'&&e.error!=='no-speech'){ctl.active=false;if(run===ew298Run&&f.isConnected){const note=document.createElement('p');note.className='muted';note.textContent=(e.error==='not-allowed'||e.error==='service-not-allowed'?'iPhone chưa cho phép nhận diện giọng nói. Vào Cài đặt > Cài đặt chung > Bàn phím, bật Đọc chính tả. ':'Nhận diện tạm ngừng. ')+'Ghi âm vẫn tiếp tục. ['+e.error+']';f.append(note)}}};
     r.onend=async()=>{
      ewIosRecBusy=false;
      if(ctl.cur){ctl.final=(ctl.final+' '+ctl.cur).trim();ctl.cur=''}
      if(ew299Recognition===api&&!ctl.active)ew299Recognition=null;
      if(!ctl.active||run!==ew298Run){if(run===ew298Run&&f.isConnected){if(ctl.final)ew299Render(f,expected,ctl.final,true);else if(!f.textContent.trim()||/Đang chờ/.test(f.textContent))f.textContent='Không có kết quả nhận diện. Bạn vẫn có thể nghe lại.'}return}
      if(ctl.lastErr==='aborted'&&!got){ctl.retries++;if(ctl.retries>2){ctl.active=false;if(f.isConnected&&!ctl.final){const note=document.createElement('p');note.className='muted';note.textContent='iPhone đã hủy nhận diện. Ghi âm vẫn hoạt động; hãy thử lại.';f.append(note)}return}await new Promise(x=>setTimeout(x,900))}
      else await new Promise(x=>setTimeout(x,250));
      ctl.lastErr='';spawn();
     };
     try{r.start()}catch(e){ewIosRecBusy=false;ctl.active=false}
    };
    ew299Render(f,expected,'',false);spawn();
   }
  }else{
   const R=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!R)f.textContent='Trình duyệt chưa hỗ trợ phụ đề trực tiếp; ghi âm vẫn hoạt động.';
   else try{
    const r=new R();session.recognition=r;ew299Recognition=r;
    r.lang='en-US';r.continuous=true;r.interimResults=true;r.maxAlternatives=1;
    let last='';
    r.onresult=e=>{
     if(run!==ew298Run||!f.isConnected)return;
     const finals=[],interims=[];
     for(let k=0;k<e.results.length;k++){const item=e.results[k];(item.isFinal?finals:interims).push(item[0].transcript)}
     last=[...finals,...interims].join(' ').trim();ew299Render(f,expected,last,false);
    };
    r.onerror=e=>{
     if(run!==ew298Run||!f.isConnected||session.stopping)return;
     const note=document.createElement('p');note.className='muted';
     note.textContent='Nhận diện tạm ngừng ('+e.error+'). Ghi âm vẫn tiếp tục.';f.append(note);
    };
    r.onend=()=>{
     if(run!==ew298Run)return;
     if(ew299Recognition===r)ew299Recognition=null;
     if(last)ew299Render(f,expected,last,true);
     else if(!f.textContent.trim())f.textContent='Không có kết quả nhận diện. Bạn vẫn có thể nghe lại.';
    };
    r.start();ew299Render(f,expected,'',false);
   }catch(e){f.textContent='Không bật được nhận diện trực tiếp; ghi âm vẫn tiếp tục.'}
  }
  ewSpeechTimer=setTimeout(()=>{if(run===ew298Run)ew2910Finish(session)},20000);
 }catch(e){
  stream?.getTracks().forEach(t=>t.stop());
  if(run===ew298Run){button.disabled=false;button.textContent='🎙️ Thử ghi âm lại';
   status.textContent=e.name==='NotAllowedError'?'Micro bị từ chối. Hãy kiểm tra quyền micro.':e.name==='NotFoundError'?'Không tìm thấy micro.':'Không thể ghi âm: '+e.name}
 }
}
function ew266Draw(){const s=ew266Session;if(!s||s.p!==page)return;document.body.classList.add('ew-focus');const t=ew266Type(s.p),q=s.pool[s.i],a=s.answers[s.i];let body='';if(!q){const n=s.answers.filter(x=>x.ok).length;body=`<div class="ew262-phrase"><h2>Hoàn thành lượt luyện!</h2><h1>${s.p==='speak'?s.answers.length+'/'+s.pool.length:Math.round(n/s.pool.length*100)+'%'}</h1><p>${s.p==='speak'?'Số câu đã tự luyện (không phải điểm phát âm)':n+'/'+s.pool.length+' câu đúng'}</p></div>${s.pool.map((x,i)=>s.answers[i]?.ok===false?`<div class="ew262-note"><b>${esc(x[1])}</b><p>${esc(x[4])}</p><p>Đáp án: ${esc(Array.isArray(x[2])?x[2][x[3]]:x[2])}</p></div>`:'').join('')}<button onclick="ew266Start('${s.p}',${s.id})">Luyện lại</button>`;}else{body=s.p==='speak'?`<h2>${esc(q[1])}</h2>`:ew272Prompt(q);if(s.p==='speak'){body+=`<p>${esc(q[4])}</p><div class="actions">${ew263Sound(q[1])}</div><div class="ew-speech-tools"><button id="ew298-main" onclick="ew298Speak()">🎙️ Bắt đầu nói & ghi âm</button><p class="muted">Ghi âm hoạt động độc lập với phụ đề. Chữ cập nhật khi trình duyệt hỗ trợ nhận diện trực tiếp; nếu nhận diện lỗi, bạn vẫn nghe lại được bản ghi.</p><div id="ew2912-meter" class="ew2912-meter" aria-hidden="true">${Array.from({length:19},()=>'<i class="ew2912-bar"></i>').join('')}</div><p id="ew2912-level" class="muted">Thanh âm lượng sẽ chuyển động khi micro thu được tiếng.</p><p id="ew266-voice" role="status" aria-live="polite"></p><p id="ew266-record-status" role="status">Chưa bắt đầu.</p><audio id="ew266-record-playback" controls hidden></audio></div>${a?'':'<button class="secondary" onclick="ew266Submit(\'self\')">Tôi đã tự luyện đọc</button>'}`;}else{if(Array.isArray(q[2]))body+=q[2].map((v,i)=>`<button class="option ${a&&i===q[3]?'right':a&&a.v===i?'wrong':''}" ${a?'disabled':''} onclick="ew266Submit(${i})"><span class="ew272-letter">${String.fromCharCode(65+i)}</span><span>${esc(v)}</span></button>`).join('');else body+=`<input id="ew266-input" aria-label="Câu trả lời" placeholder="Nhập tiếng Anh" value="${esc(a?.v||'')}" ${a?'disabled':''}>${a?'':'<button onclick="if($(\'ew266-input\').value.trim())ew266Submit($(\'ew266-input\').value)">Kiểm tra</button>'}`;if(a)body+=`<div class="ew263-feedback ${a.ok?'ok':'bad'}" role="status"><b>${a.ok?'Chính xác!':'Chưa chính xác'}</b><p>${esc(q[4])}</p><p>Đáp án: ${esc(Array.isArray(q[2])?q[2][q[3]]:q[2])}</p></div>`;}if(a)body+='<button onclick="ew266Next()">Tiếp tục →</button>';}
app.innerHTML=`<section class="panel ew262 ew263 ew266"><button class="secondary" onclick="go('${s.p}')">← Chọn chủ đề</button><small>PRACTICE CENTER</small><h1>${t[1]} ${t[0]}</h1><p>${esc(ewPilotLessons[s.id].title)}</p><div class="ew265-progress-label"><span>Đã trả lời</span><b>${s.answers.length}/${s.pool.length}</b></div><div class="track"><i style="width:${s.answers.length/s.pool.length*100}%"></i></div>${body}<p class="muted">Bản thử nghiệm · Không ghi XP hoặc tiến độ.</p></section>`;}

function ew27Road(){const names=['First Conversations · Những cuộc trò chuyện đầu tiên','Personal Information · Thông tin cá nhân','People & Family · Con người và gia đình','The World Around Us · Thế giới xung quanh','Everyday Life · Cuộc sống hằng ngày','Practical English · Tiếng Anh thực tế'];app.innerHTML=`<div class="section-banner"><small>PRE-A1</small><h1>Tiếng Anh mất gốc</h1><p>6 chương · 30 bài</p><button class="secondary" onclick="ew261Select('')">← Các cấp độ</button></div>`+ew27Chapters.map((ids,i)=>`<details class="card ew261-chapter" ${i===0?'open':''}><summary>${ew29ChapterHead(names[i],i)}</summary><div class="ew261-lessons">${ids.map(id=>`<div class="ew261-lesson"><button class="ew261-main" onclick="if(!ewUser||!ewReadySafe()){go('account')}else{ew262Start(${id})}"><span>▶</span><span><small>Bài ${String(id-99).padStart(2,'0')}</small><strong>${esc(ewPilotLessons[id].title)} · ${esc(ewPilotLessons[id].vi)}</strong><small>${ewV3Label(id)}</small></span></button></div>`).join('')}</div></details>`).join('')+`<button class="secondary" onclick="ew261Select('A1')">Tiếp đến A1</button>`;}

function ew273Match(q,v){
 const norm=x=>ew263Norm(String(x)).replace(/\b(i)'m\b/g,'$1 am').replace(/\b(you|we|they)'re\b/g,'$1 are').replace(/\b(he|she|it|that|what|who|where|there)'s\b/g,'$1 is').replace(/\b(is|are|was|were|do|does|did|could|would|should|must)n’t\b/g,'$1 not').replace(/\b(is|are|was|were|do|does|did|could|would|should|must)n't\b/g,'$1 not').replace(/\bcan't\b/g,'cannot').replace(/\bcan not\b/g,'cannot');
 return q[0]==='Viết'?norm(v)===norm(q[2]):ew263Norm(v)===ew263Norm(q[2]);
}
function ew273Results(tasks,answers,actions){
 const n=tasks.length, right=tasks.filter((q,i)=>answers[i]?.ok).length,pct=n?Math.round(right/n*100):0;
 const groups=[...new Set(tasks.map(q=>q[0]))].map(k=>{const ids=tasks.map((q,i)=>q[0]===k?i:-1).filter(i=>i>=0);return {k,n:ids.length,r:ids.filter(i=>answers[i]?.ok).length}});
 const weak=groups.filter(g=>g.r<g.n).sort((a,b)=>a.r/a.n-b.r/b.n)[0];
 const ew2936Failed=ew263Step===5&&/^Chưa đạt/.test(ewV3Status||'');
 return `<div class="ew273-hero"><span class="ew273-trophy">${ew2936Failed?'📘':'🏆'}</span><h2>${ew2936Failed?'Chưa đạt, hãy học lại bài này':'Hoàn thành bài học!'}</h2>${ew2936Failed?'<p><b>Bài này chưa được tính hoàn thành và chưa cộng XP.</b> Bạn cần đạt từ 60% câu đúng. Hãy xem lại các câu sai bên dưới rồi làm lại bài.</p>':''}<div class="ew273-ring" style="--score:${pct}%"><div><strong>${pct}%</strong><small>${pct>=80?'Rất tốt!':'Tiếp tục cố gắng!'}</small></div></div><p>${right}/${n} câu đúng</p></div><div class="ew273-stats">${[[n,'Tổng số câu'],[right,'Câu đúng'],[n-right,'Câu sai']].map(([v,t])=>`<div><strong>${v}</strong><small>${t}</small></div>`).join('')}</div><h2>Kết quả theo kỹ năng</h2><div class="ew273-skills">${groups.map(g=>`<div class="ew273-skill"><span>${esc(g.k)}</span><div class="track"><i style="width:${g.r/g.n*100}%"></i></div><b>${g.r}/${g.n}</b></div>`).join('')}</div><div class="ew273-tip"><b>Gợi ý dành cho bạn</b><p>${weak?'Hãy luyện thêm phần '+esc(weak.k)+'.':'Bạn đã trả lời đúng tất cả câu hỏi.'}</p></div><h3>Ôn lại ${n-right} câu sai</h3>${tasks.map((q,i)=>answers[i]?.ok?'':`<details class="ew273-error"><summary>${esc(q[1])}</summary><p>Bạn trả lời: ${esc(String(Array.isArray(q[2])?q[2][answers[i]?.v]??'Chưa trả lời':answers[i]?.v??'Chưa trả lời'))}</p><p><b>Đáp án: ${esc(Array.isArray(q[2])?q[2][q[3]]:q[2])}</b></p><p>${esc(q[4])}</p></details>`).join('')||'<p>Không có câu sai.</p>'}<p class="muted">${ew263Step===5?ewV3Status:"Luyện tập không cộng XP."}</p><div class="actions ew273-actions">${actions}</div>`;
}
function ew273NextLesson(){const id=ewPilotId+1;if(ewPilotId>=100&&ewPilotLessons[id])ew262Start(id);else{go('road');ew261Select(ewPilotId>=300?'A2':ewPilotId>=200?'A1':'Pre-A1')}}
let ew273Review=null;
function ew273Retry(){const pool=ew263Tasks.filter((q,i)=>!ew263Answers[i]?.ok);if(!pool.length)return;ew273Review={pool,i:0,answers:[]};ew273RetryDraw()}
function ew273RetrySubmit(v){const s=ew273Review,q=s.pool[s.i];if(s.answers[s.i])return;s.answers[s.i]={v,ok:Array.isArray(q[2])?v===q[3]:ew273Match(q,v)};ew273RetryDraw()}
function ew273RetryDraw(){const s=ew273Review,q=s.pool[s.i],a=s.answers[s.i];let body;if(!q){body=ew273Results(s.pool,s.answers,`<button onclick="ew263Draw()">Về kết quả bài học</button>`)}else{body=ew272Prompt(q)+(Array.isArray(q[2])?q[2].map((v,i)=>`<button class="option ${a&&i===q[3]?'right':a&&a.v===i?'wrong':''}" ${a?'disabled':''} onclick="ew273RetrySubmit(${i})"><span class="ew272-letter">${String.fromCharCode(65+i)}</span>${esc(v)}</button>`).join(''):`<input id="ew273-retry-input" aria-label="Câu trả lời" value="${esc(a?.v||'')}" ${a?'disabled':''}>${a?'':'<button onclick="if(document.getElementById(&quot;ew273-retry-input&quot;).value.trim())ew273RetrySubmit(document.getElementById(&quot;ew273-retry-input&quot;).value)">Kiểm tra</button>'}`)+(a?`<div class="ew263-feedback ${a.ok?'ok':'bad'}"><b>${a.ok?'Chính xác!':'Chưa chính xác'}</b><p>${esc(q[4])}</p><p>Đáp án: ${esc(Array.isArray(q[2])?q[2][q[3]]:q[2])}</p></div><button onclick="ew273Review.i++;ew273RetryDraw()">Tiếp tục →</button>`:'')}
 app.innerHTML=`<section class="panel ew262 ew263"><button class="secondary" onclick="ew263Draw()">← Kết quả bài học</button><h1>Luyện lại lỗi sai</h1><p>${Math.min(s.i+1,s.pool.length)}/${s.pool.length}</p>${body}</section>`;
}

function ew28Road(){app.innerHTML=`<div class="section-banner"><small>A1</small><h1>Tiếng Anh cơ bản</h1><p>12 chương · 60 bài</p><button class="secondary" onclick="ew261Select('')">← Các cấp độ</button></div>`+ew28Chapters.map((ids,i)=>`<details class="card ew261-chapter" ${i===0?'open':''}><summary>${ew29ChapterHead(ew28Names[i],i)}</summary><div class="ew261-lessons">${ids.map(id=>`<div class="ew261-lesson"><button class="ew261-main" onclick="if(!ewUser||!ewReadySafe()){go('account')}else{ew262Start(${id})}"><span>▶</span><span><small>Bài ${String(id-199).padStart(2,'0')}</small><strong>${esc(ewPilotLessons[id].title)} · ${esc(ewPilotLessons[id].vi)}</strong><small>${ewV3Label(id)}</small></span></button></div>`).join('')}</div></details>`).join('');}

function ew29Back(){const level=ewPilotId>=300?'A2':ewPilotId>=200?'A1':'Pre-A1';go('road');ew261Select(level)}
function ew29ChapterHead(name,i){const [en,vi]=name.split(' · ');return `<span class="ew29-number" style="--chapter-bg:${['#dfede3','#e3edf8','#f9ecd9','#f0e8f8'][i%4]}"><small>CHƯƠNG</small><b>${String(i+1).padStart(2,'0')}</b></span><span class="ew29-chapter-title"><strong>${esc(en)}</strong><span>${esc(vi||'')}</span><small>5 bài học</small></span>`}

function ew29Road(){app.innerHTML=`<div class="section-banner"><small>A2</small><h1>Tiếng Anh mở rộng</h1><p>12 chương · 60 bài</p><button class="secondary" onclick="ew261Select('')">← Các cấp độ</button></div>`+ew29Chapters.map((ids,i)=>`<details class="card ew261-chapter" ${i===0?'open':''}><summary>${ew29ChapterHead(ew29Names[i],i)}</summary><div class="ew261-lessons">${ids.map(id=>`<div class="ew261-lesson"><button class="ew261-main" onclick="if(!ewUser||!ewReadySafe()){go('account')}else{ew262Start(${id})}"><span>▶</span><span><small>Bài ${String(id-299).padStart(2,'0')}</small><strong>${esc(ewPilotLessons[id].title)} · ${esc(ewPilotLessons[id].vi)}</strong><small>${ewV3Label(id)}</small></span></button></div>`).join('')}</div></details>`).join('');}

// V2.9.13: progress dashboard, derived only from authenticated Supabase results.
const ew2913Levels=[
 {key:'Pre-A1',title:'Tiếng Anh mất gốc',chapters:ew27Chapters,names:['First Conversations · Những cuộc trò chuyện đầu tiên','Personal Information · Thông tin cá nhân','People & Family · Con người và gia đình','The World Around Us · Thế giới xung quanh','Everyday Life · Cuộc sống hằng ngày','Practical English · Tiếng Anh thực tế']},
 {key:'A1',title:'Tiếng Anh cơ bản',chapters:ew28Chapters,names:ew28Names},
 {key:'A2',title:'Tiếng Anh mở rộng',chapters:ew29Chapters,names:ew29Names}
];
function ew2913Pct(n,total){return total?Math.round(n/total*100):0}
function ew2913Bar(n,total){return `<div class="track" role="progressbar" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${total}"><i style="width:${ew2913Pct(n,total)}%"></i></div>`}
function ew2913Lesson(id){const item=ewPilotLessons[id]||{};const done=ewV3Done.has(id);const locked=id>102&&!premium&&!window.ewAdminPreviewEnabled?.();const seq=!locked&&ew2938SeqLocked(id);return `<div class="ew2913-lesson ${done?'done':''}"><span aria-hidden="true">${done?'✓':(locked||seq)?'🔒':'○'}</span><div><strong>${esc(item.title||'Bài học')} · ${esc(item.vi||'')}</strong><small>${done?'Đã hoàn thành':locked?'Premium · Chưa mở khóa':seq?'Hoàn thành bài trước để mở khóa':'Chưa hoàn thành'}</small></div><button type="button" class="secondary" onclick="ew262Start(${id})">${done?'Học lại':locked?'Xem bài':seq?'Đang khóa':'Bắt đầu'}</button></div>`}
function ew2913Progress(){
 const total=ewV3Total(),done=ewV3Done.size,days=Object.values(state.days||{}).filter(n=>Number(n)>0).length;
 const week=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const key=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');return [d.toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit'}),Number(state.days?.[key])||0]});
 const max=Math.max(1,...week.map(x=>x[1]));
 const levels=ew2913Levels.map(l=>{const ids=l.chapters.flat();return {...l,ids,done:ids.filter(id=>ewV3Done.has(id)).length}});
 const first=levels.flatMap(l=>l.ids).find(id=>!ewV3Done.has(id));
 app.innerHTML=`<div class="section-banner"><small>YOUR LEARNING JOURNEY · V2.9.13</small><h1>Tiến độ học tập</h1><p>Theo dõi kết quả đã lưu của 150 bài học và 30 chương.</p></div>
 <div class="metrics polish-metrics"><div><small>⭐ TỔNG KINH NGHIỆM</small><h2>${Number(state.xp)||0} XP</h2></div><div><small>📚 BÀI HOÀN THÀNH</small><h2>${done}/${total}</h2></div><div><small>📅 NGÀY ĐÃ HỌC</small><h2>${days}</h2></div></div>
 <section class="card ew2913-overview"><div><small>TIẾN ĐỘ TOÀN CHƯƠNG TRÌNH</small><h2>${ew2913Pct(done,total)}% hoàn thành</h2><p>${done} bài đã hoàn thành · ${total-done} bài chưa hoàn thành</p>${ew2913Bar(done,total)}</div><div>${first?`<p><strong>Gợi ý bài tiếp theo</strong></p><p>${esc(ewPilotLessons[first]?.title||'Bài học')} · ${esc(ewPilotLessons[first]?.vi||'')}</p><button onclick="ew262Start(${first})">${first>102&&!premium?'Xem bài Premium':'Tiếp tục học'} →</button>`:'<p>🎉 Bạn đã hoàn thành toàn bộ chương trình!</p>'}</div></section>
 <section class="ew2913-level-grid">${levels.map(l=>`<div class="card ew2913-level"><small>${l.key}</small><h2>${l.title}</h2><p><strong>${l.done}/${l.ids.length} bài</strong> · ${ew2913Pct(l.done,l.ids.length)}%</p>${ew2913Bar(l.done,l.ids.length)}<p>${l.chapters.filter(ids=>ids.every(id=>ewV3Done.has(id))).length}/${l.chapters.length} chương hoàn thành</p><button class="secondary" onclick="ew2913Jump('${l.key}')">Xem lộ trình →</button></div>`).join('')}</section>
 <section class="card"><h2>Tiến độ theo chương</h2><p class="muted">Mở chương để xem từng bài và tiếp tục học. Kết quả hoàn thành lấy từ tài khoản đang đăng nhập.</p><div class="ew2913-chapters">${levels.map(l=>`<div class="ew2913-level-heading"><h3>${l.key} · ${l.title}</h3></div>${l.chapters.map((ids,i)=>{const n=ids.filter(id=>ewV3Done.has(id)).length;return `<details class="ew2913-chapter"><summary><span><strong>Chương ${String(i+1).padStart(2,'0')} · ${esc(l.names[i]||'')}</strong><small>${n}/${ids.length} bài · ${n===ids.length?'Đã hoàn thành':n?'Đang học':'Chưa hoàn thành'}</small></span><span>${ew2913Pct(n,ids.length)}%</span></summary>${ew2913Bar(n,ids.length)}<div>${ids.map(ew2913Lesson).join('')}</div></details>`}).join('')}`).join('')}</div></section>
 <div class="progress-grid"><section class="card"><h2>Hoạt động 7 ngày</h2><p>Lượt học được ghi nhận theo ngày</p><div class="week-chart">${week.map(([label,n])=>`<div><b>${n}</b><div class="week-track"><i style="height:${n/max*100}%"></i></div><small>${label}</small></div>`).join('')}</div></section><section class="card"><h2>Thành tích</h2><div class="member-badges polish-badges">${[['🌱','Bắt đầu hành trình',days>0||done>0],['📖','Bài học đầu tiên',done>=1],['⭐','Học 3 ngày',days>=3],['🏆','Hoàn thành 10 bài',done>=10]].map(([icon,title,earned])=>`<div class="member-badge ${earned?'earned':''}"><span>${icon}</span><strong>${title}</strong><small>${earned?'Đã đạt':'Chưa mở khóa'}</small></div>`).join('')}</div></section></div>`;
}
function ew2913Jump(level){go('road');ew261Select(level)}

// V2.9.18: Admin preview control on the curriculum landing pages.
const ew2918OriginalFoundation=renderFoundation;renderFoundation=function(){ew2918OriginalFoundation();if(window.ewAdminPreviewControl&&app&&page==='road')app.insertAdjacentHTML('afterbegin',window.ewAdminPreviewControl())};

window.ew2918JumpStage=function(stage){if(!window.ewAdminPreviewEnabled?.()||!Number.isInteger(stage)||stage<0||stage>4||!ewPilotLessons[ewPilotId])return;ew265Transition=false;ew263Step=stage;ew263Word=0;ew263Note=0;ew263Index=Math.max(0,ew2935First(stage));ew263Tiles=[];ew263Input='';ew263Draw();window.scrollTo(0,0)};
