(function(){
const stage=q=>q[0]==='Hội thoại'||q[0]==='Vận dụng'?3:q[0]==='Ôn tập'?4:q[0]==='Hiểu'?1:2;
const norm=x=>String(x||'').trim().toLowerCase().replace(/[.!?]+$/,'');
const scenes=['Bạn gặp người mới và cần nói: ','Bạn đang trò chuyện với đồng nghiệp và muốn nói: ','Bạn cần diễn đạt trong sinh hoạt: ','Bạn nhắn tin cho bạn bè để nói: ','Bạn muốn lịch sự diễn đạt: ','Bạn cần phản hồi bằng câu: ','Bạn đang trao đổi về kế hoạch và nói: ','Trong tình huống thực tế, bạn muốn nói: '];
window.ew2928Enrich=function(id,content){
const n=Number(id);if(n<200||n>259||!content||!Array.isArray(content.tasks)||!Array.isArray(content.phrases))return content;
const existing=content.tasks.filter(q=>stage(q)===3);if(existing.length>=6)return content;
const phrases=content.phrases.filter(p=>Array.isArray(p)&&typeof p[0]==='string'&&typeof p[2]==='string'&&p[0].trim()&&p[2].trim());if(phrases.length<4)return content;
const used=new Set(existing.map(q=>norm(Array.isArray(q[2])?q[2][q[3]]:'')));const added=[];
for(let i=0;i<phrases.length&&existing.length+added.length<8;i++){
const phrase=phrases[i],answer=phrase[0];if(used.has(norm(answer)))continue;
const alternatives=phrases.filter(p=>norm(p[0])!==norm(answer)&&norm(p[2])!==norm(phrase[2]));if(alternatives.length<2)continue;
const a=alternatives[(i+1)%alternatives.length][0],b=alternatives[(i+3)%alternatives.length][0];if(new Set([answer,a,b].map(norm)).size!==3)continue;
const answerIndex=(i+added.length)%3,options=[a,b];options.splice(answerIndex,0,answer);
added.push(['Hội thoại',scenes[i%scenes.length]+phrase[2],options,answerIndex,'Gợi ý: '+phrase[2]+' → '+answer]);used.add(norm(answer));}
if(added.length){const idx=content.tasks.findIndex(q=>stage(q)===4);content.tasks.splice(idx<0?content.tasks.length:idx,0,...added);}return content;};})();
