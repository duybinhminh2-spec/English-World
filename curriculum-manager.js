(()=>{
const root=document.getElementById('ew-admin');const E=(tag,text)=>{let n=document.createElement(tag);if(text!=null)n.textContent=text;return n};const B=(t,f)=>{let n=E('button',t);n.type='button';n.onclick=f;return n};const clone=x=>JSON.parse(JSON.stringify(x));const stage=q=>q[0]==='Hiểu'?1:(q[0]==='Hội thoại'||q[0]==='Vận dụng')?3:q[0]==='Ôn tập'?4:2;
let opened=new Set();
function toast(msg){document.querySelector(".cm-toast")?.remove();const n=E("div",msg);n.className="cm-toast";n.setAttribute("role","status");document.body.append(n);setTimeout(()=>n.remove(),3500)}
function fold(card,key,title){const d=E("details");d.className="cm-fold";d.open=opened.has(key);d.append(E("summary",title),card);d.ontoggle=()=>{if(d.open)opened.add(key);else opened.delete(key)};return d}
let id=100, record, content, phase=3, dirty=false, busy=false, session=0;const status=E('p');status.setAttribute('role','status');
async function rpc(action,c=null,v=record?.version,r=record?.revision){if(page!=='admin'||!ewUser||!ewReady)throw Error('Admin required');const {data,error}=await ewClient.rpc('ew_cm',{p_action:action,p_id:id,p_content:c,p_version:v??null,p_revision:r??null});if(error)throw error;return data}
function field(parent,label,value,change,multi=false){const l=E('label',label),n=E(multi?'textarea':'input');n.value=value??'';if(multi)n.rows=2;n.oninput=()=>{change(n.value);dirty=true;status.textContent='● Có thay đổi chưa lưu';};l.append(n);parent.append(l);return n}
function moveItem(items,from,to){if(to<0||to>=items.length)return false;[items[from],items[to]]=[items[to],items[from]];opened.clear();return true}
function validateLesson(c){if(!c||!Array.isArray(c.phrases)||!Array.isArray(c.notes)||!Array.isArray(c.tasks))throw Error('Dữ liệu bài học không hợp lệ');if(!String(c.title||'').trim()||!String(c.vi||'').trim())throw Error('Vui lòng nhập tên bài học');for(let i=0;i<c.tasks.length;i++){const q=c.tasks[i];if(!Array.isArray(q)||!String(q[1]||'').trim())throw Error('Câu hỏi '+(i+1)+' chưa có đề bài');if(Array.isArray(q[2])){if(q[2].length<2||q[2].some(x=>!String(x||'').trim()))throw Error('Câu hỏi '+(i+1)+' cần ít nhất 2 lựa chọn không để trống');if(!Number.isInteger(Number(q[3]))||Number(q[3])<0||Number(q[3])>=q[2].length)throw Error('Câu hỏi '+(i+1)+' chưa chọn đáp án hợp lệ')}else if(!String(q[2]||'').trim())throw Error('Câu hỏi '+(i+1)+' chưa có câu trả lời mẫu')}}
function draw(){root.replaceChildren();const wrap=E('div');wrap.className='cm-wrap';root.append(wrap);wrap.append(E('small','ENGLISH WORLD · V2.9.30'),E('h1','Quản lý giáo trình'),B('← Quản trị học viên',()=>{if(!dirty||confirm('Bỏ thay đổi chưa lưu?')){session++;ewAdminLoad()}}),E('p','Giáo trình chính thức · 150 bài / 30 chương / 3 cấp độ'));
const filter=E('input');filter.placeholder='Tìm tên bài học';const select=E('select');const fill=()=>{select.replaceChildren();for(const [level,chapters] of [['Pre-A1',ew27Chapters],['A1',ew28Chapters],['A2',ew29Chapters]])for(const [i,chapter] of chapters.entries()){const group=E('optgroup');group.label=level+' · Chương '+(i+1);for(const k of chapter){const l=ewPilotLessons[k];const title=`${k} · ${l.title} – ${l.vi}`;if(!title.toLowerCase().includes(filter.value.toLowerCase())&&k!==id)continue;const o=E('option',title);o.value=k;group.append(o)}if(group.children.length)select.append(group)}select.value=id};fill();filter.oninput=fill;select.onchange=()=>{if(dirty&&!confirm('Bỏ thay đổi chưa lưu?')){select.value=id;return}load(Number(select.value))};const side=E("div");side.className="cm-side";side.append(E("h3","Danh sách bài học"),filter,select,status);wrap.append(side);if(!content)return;
const editor=E('div');editor.className='cm-editor';wrap.append(editor);editor.append(E('h2',content.title+' · '+content.vi),E('p',`Phiên bản ${record.version} · ${record.draft?'Có bản nháp':'Chưa có bản nháp'}`));const tabs=E('div');tabs.className='cm-tabs cm-stage-tabs';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Các phần của bài học');['Học','Hiểu','Luyện tập','Vận dụng','Ôn tập','Thông tin'].forEach((t,i)=>{let count=i===0?content.phrases.length:i===5?null:content.tasks.filter(q=>stage(q)===i).length+(i===1?content.notes.length:0);let b=B(t+(count===null?'':' · '+count),()=>{phase=i;draw()});b.className=i===phase?'cm-active':'secondary';b.setAttribute('aria-pressed',String(i===phase));tabs.append(b)});editor.append(tabs);const body=E('div');editor.append(body);
function redraw(){dirty=true;draw();status.textContent='Có thay đổi chưa lưu'}
if(phase===5){for(const k of ['title','vi','scene','goal'])field(body,k,content[k],v=>content[k]=v,true)}
if(phase===0||phase===1){const key=phase===0?'phrases':'notes',labels=phase===0?['Tiếng Anh','IPA','Tiếng Việt','Ghi chú']:['Tiêu đề','Giải thích','Ví dụ','Dịch'];body.append(E('h3',phase===0?'Từ vựng và mẫu câu':'Giải thích kiến thức'));content[key].forEach((r,i)=>{const card=E('article');labels.forEach((l,j)=>field(card,l,r[j],v=>r[j]=v,true));const tools=E('div');tools.className='cm-item-tools';tools.append(B('↑ Lên',()=>{if(moveItem(content[key],i,i-1))redraw()}),B('↓ Xuống',()=>{if(moveItem(content[key],i,i+1))redraw()}),B('Nhân bản',()=>{content[key].splice(i+1,0,clone(r));redraw()}));card.append(tools);card.append(B('Xóa mục',()=>{if(confirm('Xóa mục này?')){content[key].splice(i,1);opened.clear();redraw()}}));body.append(fold(card,key+i,`${i+1}. ${r[0]||'Mục mới'}`))});body.append(B('+ Thêm mục',()=>{opened.add(key+content[key].length);content[key].push(['','','','']);redraw()}))}
if(phase>0&&phase<5){body.append(E('h3','Câu hỏi · '+content.tasks.filter(q=>stage(q)===phase).length));content.tasks.forEach((q,i)=>{if(stage(q)!==phase)return;const card=E('article');card.append(E('strong',q[0]));if(phase===2){const s=E('select');for(const k of ['Nghe','Đọc','Viết','Sắp xếp']){const o=E('option',k);s.append(o)}s.value=q[0];s.onchange=()=>{q[0]=s.value;redraw()};card.append(s)}field(card,'Đề bài',q[1],v=>q[1]=v,true);const choice=Array.isArray(q[2]);card.append(B(choice?'Đổi sang nhập câu':'Đổi sang trắc nghiệm',()=>{q[2]=choice?'':['',''];q[3]=0;redraw()}));if(choice){q[2].forEach((a,j)=>field(card,'Lựa chọn '+(j+1),a,v=>q[2][j]=v));const correct=E('select');q[2].forEach((_,j)=>{const o=E('option','Đáp án '+(j+1));o.value=j;correct.append(o)});correct.value=q[3];correct.onchange=()=>{q[3]=Number(correct.value);dirty=true};card.append(correct,B('+ Lựa chọn',()=>{q[2].push('');redraw()}),B('Bớt lựa chọn cuối',()=>{if(q[2].length>2){q[2].pop();q[3]=Math.min(q[3],q[2].length-1);redraw()}}))}else field(card,'Câu trả lời mẫu',q[2],v=>q[2]=v,true);field(card,'Giải thích',q[4],v=>q[4]=v,true);field(card,'Ngữ cảnh / nội dung nghe (tùy chọn)',q[5],v=>q[5]=v,true);const tools=E('div');tools.className='cm-item-tools';tools.append(B('↑ Lên',()=>{const j=content.tasks.slice(0,i).map((x,k)=>stage(x)===phase?k:-1).filter(k=>k>=0).pop();if(j!==undefined){[content.tasks[i],content.tasks[j]]=[content.tasks[j],content.tasks[i]];opened.clear();redraw()}}),B('↓ Xuống',()=>{const j=content.tasks.findIndex((x,k)=>k>i&&stage(x)===phase);if(j>=0){[content.tasks[i],content.tasks[j]]=[content.tasks[j],content.tasks[i]];opened.clear();redraw()}}),B('Nhân bản',()=>{content.tasks.splice(i+1,0,clone(q));redraw()}));card.append(tools);card.append(B('Xóa câu',()=>{if(confirm('Xóa câu hỏi này?')){content.tasks.splice(i,1);opened.clear();redraw()}}));body.append(fold(card,'q'+i,`${content.tasks.slice(0,i+1).filter(x=>stage(x)===phase).length}. ${q[1]||'Câu hỏi mới'}`))});body.append(B('+ Thêm câu hỏi',()=>{opened.add('q'+content.tasks.length);const pos=content.tasks.findIndex(q=>stage(q)>phase);const at=pos<0?content.tasks.length:pos;opened.clear();opened.add('q'+at);content.tasks.splice(at,0,[['','Hiểu','Đọc','Hội thoại','Ôn tập'][phase],'',['',''],0,'']);redraw()}))}

// V2.9.20: Optional local editorial package, never writes or publishes automatically.
if(window.ewPreA1Prepared?.[String(id)]){
  const importPanel=E('section');importPanel.className='cm-import-panel';
  importPanel.append(E('h3','📚 Bộ giáo trình Pre-A1 · V2.9.20'),E('p','Nội dung biên tập có sẵn trong website. Chỉ nạp vào trình soạn thảo; KHÔNG tự ghi Supabase. Hãy kiểm tra kỹ trước khi lưu nháp và xuất bản.'),E('small','Lưu ý: một số phiên âm IPA còn thiếu và nội dung chưa qua kiểm định học thuật toàn diện.'));
  importPanel.append(B('Nạp nội dung biên tập cho bài này',()=>{
    if(dirty&&!confirm('Bỏ các thay đổi chưa lưu hiện tại?'))return;
    if(!confirm('Nạp nội dung V2.9.20 cho bài '+id+' vào trình biên tập? Bài đang xuất bản sẽ không bị thay đổi cho tới khi bạn lưu và xuất bản.'))return;
    content=clone(window.ewPreA1Prepared[String(id)]);dirty=true;phase=0;draw();status.textContent='● Đã nạp nội dung mới — chưa lưu Supabase';
  }));
  editor.append(importPanel);
}
// V2.9.29: Claude Pre-A1 editorial source; explicitly opt-in, draft only.
if(window.ewClaudePreA1?.[String(id)]){
 const pack=window.ewClaudePreA1[String(id)];
 const p=E('section');p.className='cm-import-panel';
 p.append(E('h3','📘 Giáo trình Claude · Pre-A1 · V2.9.29'),
 E('p',`Nguồn tham khảo: ${pack.phrases.length} mẫu câu, ${pack.notes.length} ghi chú, ${pack.tasks.length} câu hỏi. Không tự lưu hay xuất bản.`));
 const summary=E('p','Phân bổ: '+['Hiểu','Nghe','Đọc','Sắp xếp','Viết','Hội thoại','Ôn tập'].map(t=>t+' '+pack.tasks.filter(q=>q[0]===t).length).join(' · '));p.append(summary);
 p.append(B('So sánh với bài hiện tại',()=>{
  const modal=E('dialog');modal.className='cm-preview';
  modal.append(E('h2','Đối chiếu bài '+id),E('p','Hiện tại: '+content.phrases.length+' mẫu câu, '+content.notes.length+' ghi chú, '+content.tasks.length+' câu hỏi.'),
   E('p','Claude: '+pack.phrases.length+' mẫu câu, '+pack.notes.length+' ghi chú, '+pack.tasks.length+' câu hỏi.'));
  const compare=E('div');for(const type of ['Hiểu','Nghe','Đọc','Sắp xếp','Viết','Hội thoại','Ôn tập'])compare.append(E('p',type+': hiện tại '+content.tasks.filter(q=>q[0]===type).length+' · Claude '+pack.tasks.filter(q=>q[0]===type).length));modal.append(compare);
  modal.append(B('Đóng',()=>modal.close()));document.body.append(modal);modal.onclose=()=>modal.remove();modal.showModal();
 }));
 p.append(B('Nạp nội dung Claude vào bản nháp (chưa lưu)',()=>{
  if(dirty&&!confirm('Bỏ thay đổi chưa lưu trong trình biên tập?'))return;
  if(!confirm('Thay nội dung đang biên tập bằng bản Claude cho bài '+id+'? Không tự lưu hoặc xuất bản; hãy kiểm tra trước khi lưu nháp.'))return;
  const candidate=clone(pack);validateLesson(candidate);content=candidate;dirty=true;phase=0;draw();status.textContent='● Đã nạp bản Claude — CHƯA lưu Supabase';
 }));
 editor.append(p);
}
// V2.9.30: merge preview only, no automatic database write.
if(window.ew2930MergedPreA1?.[String(id)]){
 const merged=window.ew2930MergedPreA1[String(id)];
 const panel=E('section');panel.className='cm-import-panel';
 const cnt=t=>merged.tasks.filter(q=>q[0]===t).length;
 panel.append(E('h3','🚀 V2.9.30 · Bản kết hợp Pre-A1'),E('p',`Bản tham khảo kết hợp: ${merged.phrases.length} mẫu câu, ${merged.notes.length} ghi chú, ${merged.tasks.length} bài tập; Vận dụng: ${cnt('Hội thoại')+cnt('Vận dụng')} câu.`));
 panel.append(E('small',id<=103?'Bài 100–103 có thêm tình huống được biên tập riêng.':'Bài này mới được kết hợp nội dung, phần Vận dụng chưa được kiểm định hoàn thiện.'));
 panel.append(B('Nạp bản kết hợp để xem và chỉnh sửa (chưa lưu)',()=>{
  if(dirty&&!confirm('Bỏ thay đổi chưa lưu?'))return;
  if(!confirm('Nạp bản kết hợp Pre-A1 cho bài '+id+'? Chưa lưu hoặc xuất bản.'))return;
  content=clone(merged);dirty=true;phase=3;draw();status.textContent='● Đang xem bản kết hợp V2.9.30 — chưa lưu Supabase';
 }));editor.append(panel);
}
if(window.ew2930Outline?.[String(id)]){
 const outline=window.ew2930Outline[String(id)];const p=E('section');p.className='cm-import-panel';
 p.append(E('h3','📖 V2.9.30 · Đề cương '+(id<300?'A1':'A2')),E('p','Tên bài: '+outline.title+' · '+outline.vi),E('p','Trọng tâm: '+outline.focus),E('small','Đây chỉ là đề cương tham khảo, chưa phải giáo trình hoàn chỉnh; không có nút ghi đè.'));
 editor.append(p);
}
// V2.9.30: merge preview only, no automatic database write.
if(window.ew2930MergedPreA1?.[String(id)]){
 const merged=window.ew2930MergedPreA1[String(id)];
 const panel=E('section');panel.className='cm-import-panel';
 const cnt=t=>merged.tasks.filter(q=>q[0]===t).length;
 panel.append(E('h3','🚀 V2.9.30 · Bản kết hợp Pre-A1'),E('p',`Bản tham khảo kết hợp: ${merged.phrases.length} mẫu câu, ${merged.notes.length} ghi chú, ${merged.tasks.length} bài tập; Vận dụng: ${cnt('Hội thoại')+cnt('Vận dụng')} câu.`));
 panel.append(E('small',id<=103?'Bài 100–103 có thêm tình huống được biên tập riêng.':'Bài này mới được kết hợp nội dung, phần Vận dụng chưa được kiểm định hoàn thiện.'));
 panel.append(B('Nạp bản kết hợp để xem và chỉnh sửa (chưa lưu)',()=>{
  if(dirty&&!confirm('Bỏ thay đổi chưa lưu?'))return;
  if(!confirm('Nạp bản kết hợp Pre-A1 cho bài '+id+'? Chưa lưu hoặc xuất bản.'))return;
  content=clone(merged);dirty=true;phase=3;draw();status.textContent='● Đang xem bản kết hợp V2.9.30 — chưa lưu Supabase';
 }));editor.append(panel);
}
if(window.ew2930Outline?.[String(id)]){
 const outline=window.ew2930Outline[String(id)];const p=E('section');p.className='cm-import-panel';
 p.append(E('h3','📖 V2.9.30 · Đề cương '+(id<300?'A1':'A2')),E('p','Tên bài: '+outline.title+' · '+outline.vi),E('p','Trọng tâm: '+outline.focus),E('small','Đây chỉ là đề cương tham khảo, chưa phải giáo trình hoàn chỉnh; không có nút ghi đè.'));
 editor.append(p);
}
const actions=E('div');actions.className='cm-tabs cm-actions';editor.append(actions);actions.append(B('Xem trước nội dung',()=>{
 const d=E('dialog');d.className='cm-preview cm-preview-lesson';
 const head=E('div');head.className='cm-preview-head';head.append(E('small','ENGLISH WORLD · XEM TRƯỚC BẢN BIÊN TẬP'),E('h2',content.title+' – '+content.vi),E('p',content.goal||''));
 const close=B('✕ Đóng xem trước',()=>d.close());close.className='secondary';head.append(close);d.append(head);
 const section=(name)=>{const el=E('section');el.className='cm-preview-section';el.append(E('h3',name));d.append(el);return el};
 if(phase===0){const area=section('Từ vựng và mẫu câu · '+content.phrases.length+' mục');content.phrases.forEach((r,i)=>{const card=E('article');card.className='cm-phrase-card';card.append(E('small','MẪU CÂU '+(i+1)),E('h4',r[0]||''));if(r[1]){const ipa=E('p',r[1]);ipa.className='cm-ipa';card.append(ipa)}else{const warn=E('p','⚠ Chưa có phiên âm IPA');warn.className='cm-missing';card.append(warn)}if(r[2]){const meaning=E('p',r[2]);meaning.className='cm-meaning';card.append(meaning)}if(r[3])card.append(E('p',r[3]));area.append(card)})}
 if(phase===1){const area=section('Giải thích kiến thức · '+content.notes.length+' mục');content.notes.forEach((r,i)=>{const card=E('article');card.className='cm-phrase-card';card.append(E('small','KIẾN THỨC '+(i+1)),E('h4',r[0]||''),E('p',r[1]||''));if(r[2]){const ex=E('blockquote',r[2]);card.append(ex)}if(r[3]){const trans=E('p',r[3]);trans.className='cm-meaning';card.append(trans)}area.append(card)})}
 if(phase>0&&phase<5){const qs=content.tasks.filter(q=>stage(q)===phase);const area=section('Bài tập · '+qs.length+' câu');qs.forEach((q,i)=>{const card=E('article');card.className='cm-phrase-card';card.append(E('small','CÂU '+(i+1)+' · '+q[0]),E('h4',q[1]||''));if(q[5])card.append(E('p',q[5]));if(Array.isArray(q[2])){const opts=E('ol');q[2].forEach(x=>opts.append(E('li',x)));card.append(opts)}else card.append(E('p','Câu trả lời mẫu: '+(q[2]||'')));const ans=E('details');ans.append(E('summary','Xem đáp án và giải thích'));ans.append(E('p','Đáp án: '+(Array.isArray(q[2])?q[2][q[3]]:q[2])));if(q[4])ans.append(E('p',q[4]));card.append(ans);area.append(card)})}
 if(phase===5){const area=section('Thông tin bài học');area.append(E('p','Bối cảnh: '+(content.scene||'')),E('p','Mục tiêu: '+(content.goal||'')))}
 document.body.append(d);d.onclose=()=>d.remove();d.showModal();
}));
const run=async f=>{if(busy)return;busy=true;try{await f()}catch(e){status.textContent=e.message;toast(e.message)}finally{busy=false}};
actions.append(B('Lưu bản nháp',()=>run(async()=>{validateLesson(content);await rpc('save',content);await load(id);toast('Đã lưu bản nháp')})),B('Xuất bản',()=>run(async()=>{if(dirty)throw Error('Lưu nháp trước');if(!record.draft||!confirm('Xuất bản bản nháp lên website chính thức?'))return;validateLesson(content);await rpc('publish',content);await load(id)})),B('Bỏ bản nháp',()=>run(async()=>{if(!confirm('Bỏ bản nháp?'))return;await rpc('discard');await load(id)})));
for(const h of record.history||[])wrap.append(B('Khôi phục v'+h.version+' thành bản nháp',()=>run(async()=>{if(dirty&&!confirm('Bỏ thay đổi chưa lưu?'))return;content=await rpc('history',null,h.version);dirty=true;draw()})));}
async function load(k){const token=++session;id=k;content=null;draw();try{const r=await rpc('read');if(token!==session||page!=='admin')return;record=r;content=clone(r.draft||r.live);dirty=false;draw();status.textContent=''}catch(e){status.textContent=e.message}}
window.addEventListener('beforeunload',e=>{if(dirty&&!root.hidden){e.preventDefault();e.returnValue=''}});window.ewCMOpen=async()=>{const u=ewUser?.id;if(page!=='admin'||!u||!ewReady)return;const {data,error}=await ewClient.rpc('is_admin');if(page!=='admin'||ewUser?.id!==u)return;if(error||data!==true){go('account');return}await load(100)};
})();
