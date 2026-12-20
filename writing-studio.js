/* English World V2.9.16.4 – Writing Studio (offline + admin AI pilot).
   This is NOT an AI grammar checker. It compares writing to lesson examples and
   flags a small number of common patterns. Only the opt-in AI button sends text to the server. */
(function(){
'use strict';
const oldStart=window.ew266StartLocal;
let session=null;
let aiPending=false;
let aiSequence=0;
const clean=x=>String(x||'').trim();
const safe=x=>clean(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const words=x=>clean(x).toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9'\s]/g,' ').split(/\s+/).filter(Boolean);
const key=()=>`ew_writing_2916_${(typeof ewUser!=='undefined'?ewUser?.id:null)||'guest'}`;

// V2.9.18: writing completion is separate from XP and the general lesson record.
const progressKey=()=>`ew_writing_progress_2918_${(typeof ewUser!=='undefined'?ewUser?.id:null)||'guest'}`;
function progressAll(){try{const d=JSON.parse(localStorage.getItem(progressKey())||'{}');return d&&typeof d==='object'&&!Array.isArray(d)?d:{}}catch{return {}}}
function progressFor(id,total){const d=progressAll()[String(id)]||{};const completed=Array.isArray(d.completed)?[...new Set(d.completed.filter(n=>Number.isInteger(n)&&n>=0&&n<total))]:[];return {completed,index:Number.isInteger(d.index)?Math.max(0,Math.min(total-1,d.index)):0}}
function saveProgress(){if(!session||!ewUser)return;try{const all=progressAll();all[String(session.id)]={completed:[...session.completed],index:Math.min(session.index,session.list.length-1)};localStorage.setItem(progressKey(),JSON.stringify(all))}catch{}}
function markPracticed(){if(!session)return;session.completed.add(session.index);saveProgress()}
window.ewWritingJump=function(index){if(!session||!Number.isInteger(index)||index<0||index>=session.list.length)return;if(!window.ewAdminPreviewEnabled?.()&&!session.completed.has(index)&&index>session.index)return;aiSequence++;aiPending=false;session.draft='';session.feedback='';session.index=index;saveProgress();draw()};

const history=()=>{try{const x=JSON.parse(localStorage.getItem(key())||'[]');return Array.isArray(x)?x:[]}catch{return []}};
function store(entry){try{localStorage.setItem(key(),JSON.stringify([entry,...history()].slice(0,40)))}catch{}}
function compare(input,example){
 const a=words(input),b=words(example);const m=a.length,n=b.length;
 const dp=Array.from({length:m+1},()=>Array(n+1).fill(0));
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)dp[i][j]=a[i-1]===b[j-1]?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);
 return {match:dp[m][n],count:n,exact:a.join(' ')===b.join(' '),ratio:n?dp[m][n]/n:0};
}
function patterns(input){const out=[];const s=' '+clean(input).toLowerCase().replace(/[’‘]/g,"'")+' ';
 const rules=[
  [/\bi\s+is\b/, 'Với chủ ngữ I, dùng “am”, không dùng “is”.'],
  [/\bi\s+are\b/, 'Với chủ ngữ I, dùng “am”, không dùng “are”.'],
  [/\b(he|she|it)\s+are\b/, 'He / She / It thường đi với “is” ở thì hiện tại.'],
  [/\b(you|we|they)\s+is\b/, 'You / We / They thường đi với “are” ở thì hiện tại.'],
  [/\b(he|she|it)\s+am\b/, 'He / She / It không đi với “am”.'],
  [/\b(he|she|it)\s+don't\b/, 'Ở hiện tại đơn, He / She / It thường đi với “doesn’t”.'],
  [/\b(i|you|we|they)\s+doesn't\b/, 'Ở hiện tại đơn, I / You / We / They thường đi với “don’t”.'],
  [/\ba\s+(apple|orange|egg|umbrella|engineer)\b/, 'Trước từ bắt đầu bằng âm nguyên âm trong ví dụ này, dùng “an”.'],
  [/\ban\s+(book|cat|dog|teacher|student)\b/, 'Trước từ bắt đầu bằng âm phụ âm trong ví dụ này, dùng “a”.']
 ];
 for(const [re,msg] of rules)if(re.test(s))out.push(msg);
 if(input&&/^[a-z]/.test(input))out.push('Có thể viết hoa chữ cái đầu câu.');
 if(input&&!/[.!?]$/.test(input))out.push('Có thể thêm dấu câu ở cuối.');
 return [...new Set(out)];
}

// Conservative offline meaning assessment. Never label a merely dissimilar
// sentence as "wrong meaning": that requires semantic understanding.
const meaningAliases=[
 [/\b(i'm|i am)\b/g,'i am'],[/\b(you're|you are)\b/g,'you are'],
 [/\b(he's|he is)\b/g,'he is'],[/\b(she's|she is)\b/g,'she is'],
 [/\b(it's|it is)\b/g,'it is'],[/\b(we're|we are)\b/g,'we are'],
 [/\b(they're|they are)\b/g,'they are'],
 [/\b(hi|hello|hey)\b/g,'hello'],
 [/\b(thanks|thank you)\b/g,'thank you'],
 [/\b(goodbye|bye|bye bye)\b/g,'goodbye'],
 [/\b(i am called|my name is)\b/g,'my name is']
];
function normMeaning(v){
 let t=' '+words(v).join(' ')+' ';
 for(const [re,to] of meaningAliases)t=t.replace(re,to);
 return t.trim().replace(/\s+/g,' ');
}
const fixRules=[
 [/\bi\s+(is|are)\b/gi,'I am'],
 [/\b(he|she|it)\s+are\b/gi,(_,x)=>x+' is'],
 [/\b(you|we|they)\s+is\b/gi,(_,x)=>x+' are'],
 [/\b(he|she|it)\s+am\b/gi,(_,x)=>x+' is'],
 [/\b(he|she|it)\s+don't\b/gi,(_,x)=>x+" doesn't"],
 [/\b(i|you|we|they)\s+doesn't\b/gi,(_,x)=>x+" don't"],
 [/\ba\s+(apple|orange|egg|umbrella|engineer)\b/gi,'an $1'],
 [/\ban\s+(book|cat|dog|teacher|student)\b/gi,'a $1']
];
function fixGrammar(input){
 let s=clean(input);
 for(const [re,to] of fixRules)s=s.replace(re,to);
 return s;
}
function meaningAssessment(input,sample){
 if(!sample)return {status:'unknown',reason:'Bài viết tự do không có câu yêu cầu để đối chiếu.'};
 const a=normMeaning(input),b=normMeaning(sample);
 if(a===b)return {status:'correct',reason:'Nội dung trùng hoặc tương đương với câu tham khảo theo các mẫu đã hỗ trợ.'};
 const repaired=normMeaning(fixGrammar(input));
 if(repaired===b)return {status:'correct',reason:'Các từ diễn đạt ý chính phù hợp; câu có thể cần sửa ngữ pháp.'};
 // Detect only a narrowly supported one-word substitution, not a general
 // semantic judgment. More complex rephrasings must remain unclassified.
 const aw=a.split(' '),bw=b.split(' ');
 const diff=aw.length===bw.length?aw.map((w,i)=>w===bw[i]?null:[w,bw[i]]).filter(Boolean):[];
 const opposites={student:['teacher'],teacher:['student'],morning:['evening','night','afternoon'],evening:['morning','night','afternoon'],yes:['no'],no:['yes'],happy:['sad'],sad:['happy'],good:['bad'],bad:['good'],mother:['father'],father:['mother'],brother:['sister'],sister:['brother']};
 if(diff.length===1&&opposites[diff[0][1]]?.includes(diff[0][0]))
  return {status:'wrong',reason:`Bạn dùng “${diff[0][0]}” trong khi ý yêu cầu là “${diff[0][1]}”. Hai từ diễn đạt ý khác nhau.`};
 return {status:'unknown',reason:'Câu của bạn khác câu mẫu. Bộ kiểm tra ngoại tuyến chưa đủ khả năng kết luận đúng hay sai nghĩa; không tự chấm sai.'};
}
const vocab={
 i:'tôi',you:'bạn',he:'anh ấy',she:'cô ấy',we:'chúng tôi',they:'họ',
 am:'là / thì / ở (với I)',is:'là / thì / ở (với he, she, it)',are:'là / thì / ở (với you, we, they)',
 a:'một (trước âm phụ âm)',an:'một (trước âm nguyên âm)',the:'mạo từ xác định',
 student:'học sinh / sinh viên',teacher:'giáo viên',good:'tốt / lời chào',morning:'buổi sáng',
 afternoon:'buổi chiều',evening:'buổi tối',night:'ban đêm',hello:'xin chào',hi:'xin chào',
 happy:'vui vẻ',sad:'buồn',thank:'cảm ơn',thanks:'cảm ơn',you:'bạn',name:'tên',
 my:'của tôi',your:'của bạn',english:'tiếng Anh',learning:'đang học',learn:'học',
 today:'hôm nay',every:'mỗi',day:'ngày',fine:'khỏe / ổn',how:'như thế nào',
 what:'cái gì / gì',where:'ở đâu',from:'từ',friend:'bạn bè',please:'làm ơn',
 sorry:'xin lỗi',yes:'vâng',no:'không',this:'đây',that:'đó',book:'quyển sách'
};
function fullExplanation(sample,vi){
 if(!sample)return '<p>Không có đáp án mẫu để giải thích. Bạn có thể luyện viết tự do.</p>';
 const w=words(sample),items=w.slice(0,22).map(x=>`<li><b>${safe(x)}</b>: ${safe(vocab[x]||'xem nghĩa trong ngữ cảnh của câu')}</li>`).join('');
 let grammar='Chú ý trật tự từ và cách dùng từ trong câu mẫu.';
 if(/\bi am\b|\bi'm\b/i.test(sample))grammar='Chủ ngữ “I” đi với “am”; “I’m” là dạng viết tắt của “I am”.';
 else if(/\b(he|she|it) is\b/i.test(sample))grammar='He / She / It đi với “is” ở thì hiện tại.';
 else if(/\b(you|we|they) are\b/i.test(sample))grammar='You / We / They đi với “are” ở thì hiện tại.';
 else if(/\bgood morning\b/i.test(sample))grammar='“Good morning” là lời chào dùng vào buổi sáng.';
 return `<p><b>Đáp án tham khảo:</b> ${safe(sample)}</p><p><b>Ý cần diễn đạt:</b> ${safe(vi)}</p><p><b>Phân tích từ vựng:</b></p><ul>${items}</ul><p><b>Cấu trúc / cách dùng:</b> ${safe(grammar)}</p><p class="muted">Giải thích theo từ điển mẫu cơ bản; một số từ cần hiểu theo ngữ cảnh, không phải bản phân tích ngôn ngữ toàn diện.</p>`;
}
function prompts(id){
 const l=ewPilotLessons?.[id];if(!l)return [];
 const authored=window.ewWritingCurriculum?.[String(id)];
 if(Array.isArray(authored)&&authored.length){return authored.filter(x=>x&&typeof x.en==='string'&&typeof x.vi==='string').map(x=>({en:clean(x.en),vi:clean(x.vi)}));}
 const found=[];const add=(en,vi)=>{en=clean(en);vi=clean(vi);if(en&&vi&&/[a-z]/i.test(en)&&!found.some(x=>x.en===en))found.push({en,vi})};
 // Nội dung giáo trình trên Supabase có thể nằm ở phrases, notes hoặc tasks.
 for(const p of (Array.isArray(l.phrases)?l.phrases:[])){
  if(Array.isArray(p))add(p[0],p[2]);else if(p&&typeof p==='object')add(p.en||p.english||p.text,p.vi||p.vietnamese||p.meaning);
 }
 for(const n of (Array.isArray(l.notes)?l.notes:[]))if(Array.isArray(n))add(n[2],n[3]);
 for(const t of (Array.isArray(l.tasks)?l.tasks:[])){
  if(!Array.isArray(t))continue;
  // Chỉ lấy câu trả lời dạng văn bản, không suy đoán từ các lựa chọn trắc nghiệm.
  if(typeof t[2]==='string'&&typeof t[1]==='string'&&/[À-ỹ]/.test(t[1]))add(t[2],t[1]);
 }
 return found.slice(0,8);
}
function draw(){if(!session||page!=='writing')return;const l=ewPilotLessons[session.id]||{title:"Bài luyện viết",vi:""};const p=session.list[session.index];const h=history();
 const level=session.id>=300?'A2':session.id>=200?'A1':'Pre-A1';
 const done=Math.round(100*session.completed.size/session.list.length);
 const title=`<div class="ew-write-hero"><div><span class="ew-write-kicker">ENGLISH WORLD · WRITING STUDIO</span><h1>✍️ Luyện viết</h1><p>Viết từng câu nhỏ, tiến bộ mỗi ngày.</p></div><div class="ew-write-hero-art" aria-hidden="true">📒<span>✏️</span></div></div><button class="secondary ew-write-back" onclick="ewWritingBack()">← Chọn chủ đề</button>`;
 if(!p){app.innerHTML=title+'<section class="card ew-writing-card"><h2>🎉 Hoàn thành lượt luyện!</h2><p>Bạn đã thực hành '+session.list.length+' câu. Kết quả chỉ mang tính tham khảo.</p><button onclick="ewWritingRestart()">Luyện lại</button><button class="secondary" onclick="go(\'library\')">Mở Thư viện cá nhân</button></section>';return}
 const last=session.feedback;
 const steps=session.list.map((_,i)=>`<button type="button" class="ew-write-step ${i===session.index?'active':session.completed.has(i)?'passed':''}" aria-label="Câu ${i+1}${session.completed.has(i)?' đã luyện':''}" onclick="ewWritingJump(${i})" ${window.ewAdminPreviewEnabled?.()||session.completed.has(i)||i===session.index?'':'disabled'}>${session.completed.has(i)?'✓':i+1}</button>`).join('');
 app.innerHTML=title+`<section class="ew-write-lesson"><div class="ew-write-lesson-icon" aria-hidden="true">${ewWritingTopicIcon(l,session.id)}</div><div class="ew-write-lesson-name"><small>${level} · ${safe(l.title)}</small><h2>${safe(l.vi||l.title)}</h2><span>${session.list.length} câu thực hành</span></div><div class="ew-write-lesson-progress"><strong>${session.completed.size}/${session.list.length} câu đã luyện</strong><div class="track"><i style="width:${done}%"></i></div><small>Chỉ tính câu đã nhận góp ý</small></div></section><section class="card ew-writing-card ew-write-exercise"><div class="ew-write-steps" aria-label="Tiến trình câu hỏi">${steps}</div>${window.ewAdminPreviewEnabled?.()?`<div class="ew-write-admin-jump"><label for="ew-write-jump">🛡 Admin · Đến câu</label><select id="ew-write-jump" onchange="ewWritingJump(Number(this.value))">${session.list.map((_,i)=>`<option value="${i}" ${i===session.index?'selected':''}>Câu ${i+1}</option>`).join('')}</select></div>`:''}<span class="ew-write-question-badge">✍️ Câu ${session.index+1}/${session.list.length}</span><p class="ew-write-instruction">${p.en?'Viết câu tiếng Anh tương ứng với ý sau:':'Luyện viết tự do theo chủ đề:'}</p><div class="ew-writing-prompt"><span aria-hidden="true">💬</span>${safe(p.vi)}</div><label for="ew-writing-answer">Câu của bạn</label><textarea id="ew-writing-answer" rows="3" maxlength="500" placeholder="Viết tiếng Anh theo cách của bạn…">${safe(session.draft)}</textarea><div class="actions ew-write-actions"><button id="ew-writing-ai-button" onclick="ewWritingAI()" ${aiPending?'disabled':''}>✨ ${aiPending?'AI đang chấm…':'Chấm bài bằng AI'}</button>${p.en?'<button class="secondary" onclick="ewWritingHint()">💡 Xem gợi ý</button>':''}</div><div id="ew-writing-feedback" aria-live="polite">${last||''}</div><div class="ew-write-nav"><button class="secondary" onclick="ewWritingBack()">← Danh sách bài</button><button onclick="ewWritingNext()">Câu tiếp theo →</button></div><p class="muted ew-write-disclaimer">AI dành cho Premium và Admin; máy chủ xác minh quyền và giới hạn lượt sử dụng. Nội dung bài viết được gửi tới dịch vụ AI để nhận góp ý. Không cộng XP.</p></section><section class="card ew-writing-card ew-write-extra"><h3>📝 Viết tự do</h3><p>Thử viết một câu hoặc đoạn văn ngắn của riêng bạn. AI sẽ góp ý về ngữ pháp, từ vựng, độ tự nhiên và cách diễn đạt.</p><textarea id="ew-writing-free" rows="4" maxlength="1500" placeholder="Today I want to talk about…"></textarea><button id="ew-writing-free-ai-button" onclick="ewWritingFreeAI()">✨ Chấm bài tự do bằng AI</button><div id="ew-writing-free-result" aria-live="polite"></div></section><section class="card ew-writing-card ew-write-extra"><h3>🕘 Lịch sử luyện viết</h3><p class="muted">Tối đa 40 lượt viết, lưu trong trình duyệt theo tài khoản; chưa đồng bộ Supabase.</p>${h.length?h.slice(0,5).map(x=>`<div class="ew-writing-history"><strong>${safe(x.input)}</strong><p class="muted">${safe(x.date)}</p></div>`).join(''):'<p>Chưa có lượt viết nào.</p>'}</section>`;
}

// Writing-only topic browser; all other practice sections keep their original hub.
const ewOriginalHub=ew266Hub;
let ewWritingLevel='all';
window.ewWritingChooseLevel=function(level){
 if(!['all','pre','a1','a2'].includes(level))return;
 ewWritingLevel=level;
 if(page==='writing')ew266Hub('writing');
};
ew266Hub=function(p){
 if(p!=='writing')return ewOriginalHub(p);
 ew266Session=null;
 const ids=Object.keys(ewPilotLessons).map(Number).filter(id=>id>=100&&id<400).sort((a,b)=>a-b);
 const authored=id=>Array.isArray(window.ewWritingCurriculum?.[String(id)])&&window.ewWritingCurriculum[String(id)].length>0;
 const count=ids.filter(authored).length;
 const tabs=[['all','Tất cả'],['pre','Pre-A1 · Mất gốc'],['a1','A1 · Cơ bản'],['a2','A2 · Mở rộng']];
 const filtered=ids.filter(id=>ewWritingLevel==='all'||(ewWritingLevel==='pre'?id<200:ewWritingLevel==='a1'?id>=200&&id<300:id>=300));
 const groups=new Map();
 for(const id of filtered){const level=id<200?'Pre-A1':id<300?'A1':'A2';const chapter=Math.floor((id%100)/5)+1;const key=level+'|'+chapter;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(id);}
 app.innerHTML=(window.ewAdminPreviewControl?.()||'')+`<div class="ew-write-hero"><div><span class="ew-write-kicker">ENGLISH WORLD · PRACTICE CENTER</span><h1>✍️ Luyện viết</h1><p>Từng câu nhỏ, tự tin diễn đạt bằng tiếng Anh.</p></div><div class="ew-write-hero-art" aria-hidden="true">📒<span>✏️</span></div></div><div class="ew-write-overview"><div><span>📚</span><strong>${ids.length}</strong><small>Chủ đề trong lộ trình</small></div><div><span>📝</span><strong>${count}</strong><small>Chủ đề có bài viết</small></div><div><span>✨</span><strong>3</strong><small>Cấp độ học tập</small></div></div><div class="ew-write-filter-head"><div><h2>Khám phá chủ đề</h2><p>Chọn cấp độ phù hợp với bạn</p></div><button class="secondary" onclick="go('practice')">← Luyện tập</button></div><div class="ew-write-tabs" role="group" aria-label="Lọc cấp độ">${tabs.map(([v,t])=>`<button class="${ewWritingLevel===v?'active':''}" aria-pressed="${ewWritingLevel===v}" onclick="ewWritingChooseLevel('${v}')">${t}</button>`).join('')}</div>${[...groups].map(([key,items])=>{const [level,chapter]=key.split('|');return `<section class="ew-write-chapter"><div class="ew-write-chapter-head"><div><span class="ew-write-level-tag ${level.toLowerCase().replace('-','')}">${level}</span><h3>Chương ${chapter}</h3></div><small>${items.filter(authored).length}/${items.length} chủ đề đã có bài viết</small></div><div class="ew-write-topic-grid">${items.map(id=>{const l=ewPilotLessons[id],ready=authored(id),icon=ewWritingTopicIcon(l,id),saved=ready?progressFor(id,window.ewWritingCurriculum[String(id)].length):{completed:[],index:0},total=ready?window.ewWritingCurriculum[String(id)].length:0;return `<button class="ew-write-topic ${ready?'':'not-ready'}" ${ready?`onclick="ew266Start('writing',${id})"`:'disabled'}><span class="ew-write-topic-icon">${icon}</span><strong>${safe(l.vi||l.title)}</strong><span class="ew-write-topic-en">${safe(l.title)}</span><span class="ew-write-topic-footer"><small>${ready?saved.completed.length+'/'+total+' câu đã luyện':'Đang biên soạn'}</small><b>${ready?(saved.completed.length===total?'Luyện lại ↗':saved.completed.length?'Tiếp tục ↗':'Bắt đầu ↗'):'Sắp có'}</b></span></button>`}).join('')}</div></section>`}).join('')}`;
};
window.ew266StartLocal=function(p,id){if(p!=='writing')return oldStart(p,id);if(!ewUser||page!=='writing')return;const list=prompts(id);if(!list.length){const lesson=ewPilotLessons?.[id]||{};list.push({en:'',vi:'Hãy tự viết 1–3 câu tiếng Anh về '+clean(lesson.vi||lesson.title||'chủ đề này')+'.'});}aiSequence++;aiPending=false;const saved=progressFor(id,list.length);session={id,list,index:saved.index,completed:new Set(saved.completed),draft:'',feedback:''};draw()};
window.ewWritingBack=()=>{aiSequence++;aiPending=false;session=null;go('writing')};
window.ewWritingRestart=()=>{aiSequence++;aiPending=false;if(session){session.index=0;session.draft='';session.feedback='';saveProgress();draw()}};
window.ewWritingHint=()=>{if(!session)return;session.draft=document.getElementById('ew-writing-answer')?.value||'';session.feedback=`<div class="ew-writing-result"><b>Một cách diễn đạt tham khảo:</b><p>${safe(session.list[session.index].en)}</p><p class="muted">Có thể có nhiều câu đúng khác với ví dụ này.</p></div>`;draw()};
window.ewWritingCheck=()=>{
 if(!session)return;
 const input=clean(document.getElementById('ew-writing-answer')?.value);
 if(!input){document.getElementById('ew-writing-feedback').textContent='Hãy viết một câu trước nhé.';return}
 const prompt=session.list[session.index],sample=prompt.en;
 const m=meaningAssessment(input,sample);
 const notes=patterns(input);
 const grammarNotes=notes.filter(x=>!x.startsWith('Có thể viết hoa')&&!x.startsWith('Có thể thêm dấu'));
 const explanation=fullExplanation(sample,prompt.vi);
 let feedback='';
 if(m.status==='wrong'){
  feedback=`<h3>❌ Câu chưa đúng nghĩa yêu cầu</h3><p>${safe(m.reason)}</p><p><b>Chưa chấm ngữ pháp</b> vì ý nghĩa chưa đúng.</p>${explanation}`;
 }else if(m.status==='correct'){
  const fixed=fixGrammar(input);
  if(grammarNotes.length){
   feedback=`<h3>✅ Bạn đã diễn đạt đúng nghĩa!</h3><p>⚠️ Tuy nhiên, câu còn lỗi ngữ pháp.</p><p><b>Câu sửa theo quy tắc:</b> ${safe(fixed)}</p><p><b>Vì sao cần sửa:</b></p><ul>${grammarNotes.map(x=>`<li>${safe(x)}</li>`).join('')}</ul>${explanation}`;
  }else{
   feedback=`<h3>✅ Đúng nghĩa theo các mẫu đã hỗ trợ</h3><p>Chưa phát hiện lỗi ngữ pháp trong bộ quy tắc cơ bản; điều này không bảo đảm câu hoàn toàn đúng.</p>${explanation}`;
  }
 }else{
  feedback=`<h3>🔎 Chưa xác định được ý nghĩa</h3><p>${safe(m.reason)}</p><p>Chưa chấm ngữ pháp để tránh đánh giá sai câu trả lời.</p>${explanation}`;
 }
 session.draft=input;
 session.feedback=`<div class="ew-writing-result">${feedback}<p><b>Câu bạn đã viết:</b> ${safe(input)}</p><button class="secondary" onclick="ewWritingRevise()">Sửa và viết lại</button></div>`;
 store({input,example:sample,date:new Date().toLocaleString('vi-VN')});
 markPracticed();
 draw();
};

// Admin-only AI pilot. The OpenAI secret stays in Supabase Edge Function Secrets.
window.ewWritingAI=async()=>{
 if(!session||aiPending||page!=='writing')return;
 const item=session.list[session.index];

 const input=clean(document.getElementById('ew-writing-answer')?.value);
 const target=document.getElementById('ew-writing-feedback');
 if(!input){if(target)target.textContent='Hãy viết câu tiếng Anh trước nhé.';return;}
 if(input.length>500){if(target)target.textContent='Câu viết quá dài (tối đa 500 ký tự).';return;}
 if(typeof ewClient==='undefined'||!ewClient||typeof ewUser==='undefined'||!ewUser){
  if(target)target.textContent='Vui lòng đăng nhập tài khoản Premium hoặc Admin để sử dụng AI.';return;
 }
 const {data:authData,error:authError}=await ewClient.auth.getSession();
 if(authError||!authData?.session?.access_token){
  if(target)target.textContent='Phiên đăng nhập hết hạn. Hãy đăng nhập lại.';return;
 }
 const currentSession=session, currentIndex=session.index, sequence=++aiSequence;
 session.draft=input;
 aiPending=true;
 const btn=document.getElementById('ew-writing-ai-button');
 if(btn){btn.disabled=true;btn.textContent='🤖 AI đang chấm…';}
 if(target)target.innerHTML='<div class="ew-writing-result">⏳ AI đang phân tích ý nghĩa và ngữ pháp…</div>';
 try{
  const response=await fetch('https://nqqcscssmeacyurogjyn.supabase.co/functions/v1/ew-writing-ai',{
   method:'POST',
   headers:{'Content-Type':'application/json','apikey':'sb_publishable_fVS9s0yn9DolsOqxtF2-7w_Eit15j45','Authorization':'Bearer '+authData.session.access_token},
   body:JSON.stringify({prompt:item.vi,answer:input,reference:item.en||'',mode:item.en?'guided':'free'}),
   cache:'no-store'
  });
  const result=await response.json().catch(()=>({}));
  if(session!==currentSession||session.index!==currentIndex||sequence!==aiSequence||page!=='writing')return;
  if(!response.ok){
   const fallback=response.status===403?'AI dành cho tài khoản Premium hoặc Admin.':response.status===429?'Đã hết lượt AI hôm nay. Vui lòng thử lại sau.':response.status===401?'Phiên đăng nhập không hợp lệ. Hãy đăng nhập lại.':'AI tạm thời chưa hoạt động. Vui lòng thử lại sau.';
   throw new Error(typeof result.error==='string'?result.error:fallback);
  }
  const meanings={correct:'Đúng ý nghĩa',wrong:'Chưa đúng ý nghĩa',uncertain:'Chưa xác định rõ ý nghĩa'};
  const grammars={correct:'Ngữ pháp phù hợp',wrong:'Cần sửa ngữ pháp',not_checked:'Chưa đánh giá ngữ pháp'};
  if(!meanings[result.meaning_status]||!grammars[result.grammar_status]||['meaning_feedback','grammar_feedback','corrected_sentence','reference_answer','full_explanation'].some(k=>typeof result[k]!=='string'))throw new Error('AI trả về dữ liệu chưa đúng định dạng.');
  const meaningIcon={correct:'✓',wrong:'✕',uncertain:'?'}[result.meaning_status];
  const grammarIcon={correct:'✓',wrong:'!',not_checked:'—'}[result.grammar_status];
  const meaningTone=result.meaning_status==='correct'?'ok':result.meaning_status==='wrong'?'error':'neutral';
  const grammarTone=result.grammar_status==='correct'?'ok':result.grammar_status==='wrong'?'warn':'neutral';
  const block=`<div class="ew-writing-result ew-ai-result">
    <div class="ew-ai-heading"><div><span class="ew-ai-eyebrow">ENGLISH WORLD · WRITING STUDIO</span><h3>🤖 Giáo viên AI nhận xét</h3></div><span class="ew-ai-pilot">AI hỗ trợ học tập</span></div>
    <div class="ew-ai-status-grid">
      <section class="ew-ai-status ew-ai-${meaningTone}"><div class="ew-ai-status-top"><span class="ew-ai-status-icon" aria-hidden="true">${meaningIcon}</span><span>Ý nghĩa</span></div><strong>${meanings[result.meaning_status]}</strong></section>
      <section class="ew-ai-status ew-ai-${grammarTone}"><div class="ew-ai-status-top"><span class="ew-ai-status-icon" aria-hidden="true">${grammarIcon}</span><span>Ngữ pháp</span></div><strong>${grammars[result.grammar_status]}</strong></section>
    </div>
    <section class="ew-ai-section"><h4><span aria-hidden="true">💬</span> Đánh giá ý nghĩa</h4><p>${safe(result.meaning_feedback)}</p></section>
    <section class="ew-ai-section"><h4><span aria-hidden="true">📘</span> Nhận xét ngữ pháp</h4><p>${safe(result.grammar_feedback||(result.grammar_status==='not_checked'?'Chưa đánh giá ngữ pháp của câu bạn viết trong trường hợp này.':'Không có nhận xét bổ sung.'))}</p></section>
    <section class="ew-ai-section ew-ai-answer-section"><h4><span aria-hidden="true">✍️</span> Câu viết và cách diễn đạt</h4><div class="ew-ai-answer-label">Câu của bạn</div><div class="ew-ai-answer ew-ai-original">${safe(input)}</div>${result.corrected_sentence?`<div class="ew-ai-answer-label">${result.grammar_status==='wrong'?'Câu sửa / gợi ý':'Cách diễn đạt gợi ý'}</div><div class="ew-ai-answer ew-ai-suggested">${safe(result.corrected_sentence)}</div>`:''}<div class="ew-ai-answer-label">Đáp án tham khảo</div><div class="ew-ai-answer">${safe(result.reference_answer||item.en)}</div></section>
    <section class="ew-ai-section ew-ai-explanation"><h4><span aria-hidden="true">💡</span> Giải thích bài học</h4><p>${safe(result.full_explanation)}</p></section>
    <div class="ew-ai-footer"><p>AI có thể mắc lỗi; hãy đối chiếu khi cần. Không cộng XP.</p><button class="secondary" onclick="ewWritingRevise()">✏️ Sửa và viết lại</button></div>
  </div>`;
  session.feedback=block;
  store({input,example:item.en,date:new Date().toLocaleString('vi-VN'),type:'ai'});
  markPracticed();
  const area=document.getElementById('ew-writing-feedback');if(area)area.innerHTML=block;
 }catch(error){
  if(session!==currentSession||session.index!==currentIndex||sequence!==aiSequence||page!=='writing')return;
  const area=document.getElementById('ew-writing-feedback');
  if(area)area.innerHTML=`<div class="ew-writing-result"><b>Chưa chấm được bằng AI</b><p>${safe(error?.message||'Lỗi kết nối. Vui lòng thử lại.')}</p><p class="muted">Vui lòng thử lại sau.</p></div>`;
 }finally{
  if(sequence===aiSequence){aiPending=false;const button=document.getElementById('ew-writing-ai-button');if(button){button.disabled=false;button.textContent='✨ Chấm bài bằng AI';}}
 }
};

window.ewWritingRevise=()=>{if(!session)return;session.feedback='';draw();document.getElementById('ew-writing-answer')?.focus()};
window.ewWritingNext=()=>{if(aiPending)return;if(!session)return;aiSequence++;session.index++;session.draft='';session.feedback='';saveProgress();draw();window.scrollTo(0,0)};
window.ewWritingFreeAI=async()=>{
 if(aiPending||page!=='writing')return;
 const el=document.getElementById('ew-writing-free-result');
 const input=clean(document.getElementById('ew-writing-free')?.value);
 if(!el)return;
 if(!input){el.textContent='Hãy viết một câu hoặc đoạn văn trước nhé.';return;}
 if(input.length>1500){el.textContent='Đoạn viết tối đa 1500 ký tự.';return;}
 if(!ewClient||!ewUser){el.textContent='Vui lòng đăng nhập Premium hoặc Admin để sử dụng AI.';return;}
 const {data,error}=await ewClient.auth.getSession();
 if(error||!data?.session?.access_token){el.textContent='Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.';return;}
 aiPending=true;
 const button=document.getElementById('ew-writing-free-ai-button');
 if(button){button.disabled=true;button.textContent='⏳ AI đang chấm…';}
 el.textContent='AI đang phân tích bài viết…';
 try{
  const response=await fetch('https://nqqcscssmeacyurogjyn.supabase.co/functions/v1/ew-writing-ai',{
   method:'POST',headers:{'Content-Type':'application/json','apikey':'sb_publishable_fVS9s0yn9DolsOqxtF2-7w_Eit15j45','Authorization':'Bearer '+data.session.access_token},
   body:JSON.stringify({mode:'free',prompt:'Luyện viết tự do theo chủ đề học tiếng Anh',answer:input,reference:''}),cache:'no-store'
  });
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw Error(typeof result.error==='string'?result.error:response.status===403?'Chức năng AI chỉ dành cho Premium và Admin.':response.status===429?'Đã hết lượt AI hôm nay.':'Không thể chấm bài lúc này.');
  if(typeof result.grammar_feedback!=='string'||typeof result.corrected_sentence!=='string'||typeof result.full_explanation!=='string')throw Error('Máy chủ AI chưa hỗ trợ chấm bài viết tự do. Cần cập nhật Edge Function.');
  el.innerHTML='<div class="ew-writing-result ew-ai-result"><h3>✨ Nhận xét từ giáo viên AI</h3><h4>Ngữ pháp và diễn đạt</h4><p>'+safe(result.grammar_feedback)+'</p><h4>Bài viết gợi ý</h4><p>'+safe(result.corrected_sentence)+'</p><h4>Giải thích</h4><p>'+safe(result.full_explanation)+'</p><p class="muted">AI có thể mắc lỗi. Không cộng XP.</p></div>';
  store({input,example:'',date:new Date().toLocaleString('vi-VN'),type:'ai-free'});
 }catch(e){el.textContent='Chưa chấm được: '+e.message;}
 finally{aiPending=false;if(button){button.disabled=false;button.textContent='✨ Chấm bài tự do bằng AI';}}
};
window.ewWritingFreeCheck=()=>{const el=document.getElementById('ew-writing-free-result'),input=clean(document.getElementById('ew-writing-free')?.value);if(!el)return;if(!input){el.textContent='Hãy viết một câu hoặc đoạn ngắn trước nhé.';return}const n=patterns(input);el.innerHTML=`<div class="ew-writing-result"><b>${n.length?'Một số điểm nên kiểm tra:':'Chưa phát hiện lỗi thuộc các quy tắc cơ bản đang hỗ trợ.'}</b>${n.length?`<ul>${n.map(x=>`<li>${safe(x)}</li>`).join('')}</ul>`:''}<p class="muted">Chưa thể đánh giá đầy đủ ngữ pháp, ý nghĩa hay độ tự nhiên của đoạn văn.</p></div>`};
})();
