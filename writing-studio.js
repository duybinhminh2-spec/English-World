/* English World V2.9.16 – Writing Studio (offline guided feedback).
   This is NOT an AI grammar checker. It compares writing to lesson examples and
   flags a small number of common patterns. No learner text leaves the device. */
(function(){
'use strict';
const oldStart=window.ew266StartLocal;
let session=null;
const clean=x=>String(x||'').trim();
const safe=x=>clean(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const words=x=>clean(x).toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9'\s]/g,' ').split(/\s+/).filter(Boolean);
const key=()=>`ew_writing_2916_${(typeof ewUser!=='undefined'?ewUser?.id:null)||'guest'}`;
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
 const title=`<div class="section-banner"><small>ENGLISH WORLD · V2.9.16.3</small><h1>✍️ Luyện viết thông minh</h1><p>Viết câu tiếng Anh và xem góp ý bằng tiếng Việt.</p></div><button class="secondary" onclick="ewWritingBack()">← Chọn chủ đề</button>`;
 if(!p){app.innerHTML=title+'<section class="card ew-writing-card"><h2>🎉 Hoàn thành lượt luyện!</h2><p>Bạn đã thực hành '+session.list.length+' câu. Kết quả chỉ mang tính tham khảo.</p><button onclick="ewWritingRestart()">Luyện lại</button><button class="secondary" onclick="go(\'library\')">Mở Thư viện cá nhân</button></section>';return}
 const last=session.feedback;
 app.innerHTML=title+`<section class="card ew-writing-card"><div class="ew-writing-meta"><span>${safe(l.title)} · ${safe(l.vi||'')}</span><strong>${session.index+1}/${session.list.length}</strong></div><div class="track"><i style="width:${100*session.index/session.list.length}%"></i></div><p class="muted">${p.en?'Viết câu tiếng Anh tương ứng với ý sau:':'Luyện viết tự do theo chủ đề:'}</p><div class="ew-writing-prompt">${safe(p.vi)}</div><label for="ew-writing-answer">Câu của bạn</label><textarea id="ew-writing-answer" rows="3" maxlength="500" placeholder="Viết tiếng Anh theo cách của bạn…">${safe(session.draft)}</textarea><div class="actions"><button onclick="ewWritingCheck()">Nhận góp ý</button>${p.en?'<button class="secondary" onclick="ewWritingHint()">Xem gợi ý</button>':''}</div><div id="ew-writing-feedback" aria-live="polite">${last||''}</div><div class="actions"><button class="secondary" onclick="ewWritingNext()">Câu tiếp theo →</button></div><p class="muted">Góp ý dựa trên câu mẫu và một số quy tắc thông dụng; chưa phải AI chấm ngữ pháp, không bảo đảm nhận biết mọi cách diễn đạt đúng. Không cộng XP.</p></section><section class="card ew-writing-card"><h3>📝 Viết tự do</h3><p>Thử viết một câu hoặc đoạn văn ngắn của riêng bạn. Chức năng này chỉ kiểm tra vài quy tắc cơ bản.</p><textarea id="ew-writing-free" rows="4" maxlength="1500" placeholder="Today I want to talk about…"></textarea><button onclick="ewWritingFreeCheck()">Xem góp ý cơ bản</button><div id="ew-writing-free-result" aria-live="polite"></div></section><section class="card ew-writing-card"><h3>Lịch sử trên thiết bị này</h3><p class="muted">Tối đa 40 lượt viết, lưu trong trình duyệt theo tài khoản; chưa đồng bộ Supabase.</p>${h.length?h.slice(0,5).map(x=>`<div class="ew-writing-history"><strong>${safe(x.input)}</strong><p class="muted">${safe(x.date)}</p></div>`).join(''):'<p>Chưa có lượt viết nào.</p>'}</section>`;
}
window.ew266StartLocal=function(p,id){if(p!=='writing')return oldStart(p,id);if(!ewUser||page!=='writing')return;const list=prompts(id);if(!list.length){const lesson=ewPilotLessons?.[id]||{};list.push({en:'',vi:'Hãy tự viết 1–3 câu tiếng Anh về '+clean(lesson.vi||lesson.title||'chủ đề này')+'.'});}session={id,list,index:0,draft:'',feedback:''};draw()};
window.ewWritingBack=()=>{session=null;go('writing')};
window.ewWritingRestart=()=>{if(session){session.index=0;session.draft='';session.feedback='';draw()}};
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
 draw();
};
window.ewWritingRevise=()=>{if(!session)return;session.feedback='';draw();document.getElementById('ew-writing-answer')?.focus()};
window.ewWritingNext=()=>{if(!session)return;session.index++;session.draft='';session.feedback='';draw();window.scrollTo(0,0)};
window.ewWritingFreeCheck=()=>{const el=document.getElementById('ew-writing-free-result'),input=clean(document.getElementById('ew-writing-free')?.value);if(!el)return;if(!input){el.textContent='Hãy viết một câu hoặc đoạn ngắn trước nhé.';return}const n=patterns(input);el.innerHTML=`<div class="ew-writing-result"><b>${n.length?'Một số điểm nên kiểm tra:':'Chưa phát hiện lỗi thuộc các quy tắc cơ bản đang hỗ trợ.'}</b>${n.length?`<ul>${n.map(x=>`<li>${safe(x)}</li>`).join('')}</ul>`:''}<p class="muted">Chưa thể đánh giá đầy đủ ngữ pháp, ý nghĩa hay độ tự nhiên của đoạn văn.</p></div>`};
})();
