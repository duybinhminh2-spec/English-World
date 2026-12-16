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
 const title=`<div class="section-banner"><small>ENGLISH WORLD · V2.9.16.2</small><h1>✍️ Luyện viết thông minh</h1><p>Viết câu tiếng Anh và xem góp ý bằng tiếng Việt.</p></div><button class="secondary" onclick="ewWritingBack()">← Chọn chủ đề</button>`;
 if(!p){app.innerHTML=title+'<section class="card ew-writing-card"><h2>🎉 Hoàn thành lượt luyện!</h2><p>Bạn đã thực hành '+session.list.length+' câu. Kết quả chỉ mang tính tham khảo.</p><button onclick="ewWritingRestart()">Luyện lại</button><button class="secondary" onclick="go(\'library\')">Mở Thư viện cá nhân</button></section>';return}
 const last=session.feedback;
 app.innerHTML=title+`<section class="card ew-writing-card"><div class="ew-writing-meta"><span>${safe(l.title)} · ${safe(l.vi||'')}</span><strong>${session.index+1}/${session.list.length}</strong></div><div class="track"><i style="width:${100*session.index/session.list.length}%"></i></div><p class="muted">${p.en?'Viết câu tiếng Anh tương ứng với ý sau:':'Luyện viết tự do theo chủ đề:'}</p><div class="ew-writing-prompt">${safe(p.vi)}</div><label for="ew-writing-answer">Câu của bạn</label><textarea id="ew-writing-answer" rows="3" maxlength="500" placeholder="Viết tiếng Anh theo cách của bạn…">${safe(session.draft)}</textarea><div class="actions"><button onclick="ewWritingCheck()">Nhận góp ý</button>${p.en?'<button class="secondary" onclick="ewWritingHint()">Xem gợi ý</button>':''}</div><div id="ew-writing-feedback" aria-live="polite">${last||''}</div><div class="actions"><button class="secondary" onclick="ewWritingNext()">Câu tiếp theo →</button></div><p class="muted">Góp ý dựa trên câu mẫu và một số quy tắc thông dụng; chưa phải AI chấm ngữ pháp, không bảo đảm nhận biết mọi cách diễn đạt đúng. Không cộng XP.</p></section><section class="card ew-writing-card"><h3>📝 Viết tự do</h3><p>Thử viết một câu hoặc đoạn văn ngắn của riêng bạn. Chức năng này chỉ kiểm tra vài quy tắc cơ bản.</p><textarea id="ew-writing-free" rows="4" maxlength="1500" placeholder="Today I want to talk about…"></textarea><button onclick="ewWritingFreeCheck()">Xem góp ý cơ bản</button><div id="ew-writing-free-result" aria-live="polite"></div></section><section class="card ew-writing-card"><h3>Lịch sử trên thiết bị này</h3><p class="muted">Tối đa 40 lượt viết, lưu trong trình duyệt theo tài khoản; chưa đồng bộ Supabase.</p>${h.length?h.slice(0,5).map(x=>`<div class="ew-writing-history"><strong>${safe(x.input)}</strong><p class="muted">${safe(x.date)}</p></div>`).join(''):'<p>Chưa có lượt viết nào.</p>'}</section>`;
}
window.ew266StartLocal=function(p,id){if(p!=='writing')return oldStart(p,id);if(!ewUser||page!=='writing')return;const list=prompts(id);if(!list.length){const lesson=ewPilotLessons?.[id]||{};list.push({en:'',vi:'Hãy tự viết 1–3 câu tiếng Anh về '+clean(lesson.vi||lesson.title||'chủ đề này')+'.'});}session={id,list,index:0,draft:'',feedback:''};draw()};
window.ewWritingBack=()=>{session=null;go('writing')};
window.ewWritingRestart=()=>{if(session){session.index=0;session.draft='';session.feedback='';draw()}};
window.ewWritingHint=()=>{if(!session)return;session.draft=document.getElementById('ew-writing-answer')?.value||'';session.feedback=`<div class="ew-writing-result"><b>Một cách diễn đạt tham khảo:</b><p>${safe(session.list[session.index].en)}</p><p class="muted">Có thể có nhiều câu đúng khác với ví dụ này.</p></div>`;draw()};
window.ewWritingCheck=()=>{if(!session)return;const input=clean(document.getElementById('ew-writing-answer')?.value);if(!input){document.getElementById('ew-writing-feedback').textContent='Hãy viết một câu trước nhé.';return}const sample=session.list[session.index].en;const c=sample?compare(input,sample):null,notes=patterns(input);
 const verdict=!c?'Đã nhận bài viết tự do. Dưới đây là góp ý cơ bản.':c.exact?'Câu của bạn trùng nội dung câu mẫu.':c.ratio>.75?'Câu khá gần câu mẫu; hãy xem lại những từ khác nhau.':'Câu khác với ví dụ tham khảo; điều này không có nghĩa chắc chắn sai.';
 session.draft=input;session.feedback=`<div class="ew-writing-result"><h3>${safe(verdict)}</h3><p><b>Bạn viết:</b> ${safe(input)}</p>${sample?`<p><b>Ví dụ tham khảo:</b> ${safe(sample)}</p>`:''}${notes.length?`<b>Góp ý theo quy tắc:</b><ul>${notes.map(x=>`<li>${safe(x)}</li>`).join('')}</ul>`:'<p>Chưa phát hiện lỗi thuộc các quy tắc cơ bản đang hỗ trợ.</p>'}<p class="muted">Độ khớp câu mẫu không phải điểm đúng/sai ngữ pháp.</p><button class="secondary" onclick="ewWritingRevise()">Sửa và viết lại</button></div>`;
 store({input,example:sample,date:new Date().toLocaleString('vi-VN')});draw()};
window.ewWritingRevise=()=>{if(!session)return;session.feedback='';draw();document.getElementById('ew-writing-answer')?.focus()};
window.ewWritingNext=()=>{if(!session)return;session.index++;session.draft='';session.feedback='';draw();window.scrollTo(0,0)};
window.ewWritingFreeCheck=()=>{const el=document.getElementById('ew-writing-free-result'),input=clean(document.getElementById('ew-writing-free')?.value);if(!el)return;if(!input){el.textContent='Hãy viết một câu hoặc đoạn ngắn trước nhé.';return}const n=patterns(input);el.innerHTML=`<div class="ew-writing-result"><b>${n.length?'Một số điểm nên kiểm tra:':'Chưa phát hiện lỗi thuộc các quy tắc cơ bản đang hỗ trợ.'}</b>${n.length?`<ul>${n.map(x=>`<li>${safe(x)}</li>`).join('')}</ul>`:''}<p class="muted">Chưa thể đánh giá đầy đủ ngữ pháp, ý nghĩa hay độ tự nhiên của đoạn văn.</p></div>`};
})();
