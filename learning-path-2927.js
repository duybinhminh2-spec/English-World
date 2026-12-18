
/* V2.9.27: local, non-destructive curriculum practice supplement.
   Supabase records are NEVER overwritten by this script. */
(function(){
  const special = {"100": [["Bạn gặp một người bạn mới vào buổi sáng. Bạn chào thế nào?", "Good morning."], ["Một người hỏi “How are you?”. Bạn đáp thế nào?", "I’m fine, thank you."], ["Bạn gặp đồng nghiệp lần đầu. Bạn nói gì?", "Nice to meet you."], ["Bạn rời văn phòng và muốn chào tạm biệt. Bạn nói gì?", "See you later."], ["Bạn gặp người quen vào buổi tối. Bạn chào thế nào?", "Good evening."], ["Bạn muốn hỏi thăm sức khỏe người đối diện. Bạn nói gì?", "How are you?"]]};
  const stage = q => q[0]==='Hội thoại'||q[0]==='Vận dụng'?3:q[0]==='Ôn tập'?4:q[0]==='Hiểu'?1:2;
  const norm = x => String(x||'').trim().toLowerCase().replace(/[.!?]+$/,'');
  window.ew2927Enrich = function(id, content){
    if(!content || !Array.isArray(content.tasks) || !Array.isArray(content.phrases)) return content;
    const n=Number(id);
    if(n<100 || n>129) return content;
    const existing=content.tasks.filter(q=>stage(q)===3);
    if(existing.length>=5) return content; // never overwrite an expanded lesson
    const phrases=content.phrases.filter(p=>Array.isArray(p)&&p[0]&&p[2]);
    if(phrases.length<5) return content;
    const candidates=[];
    if(special[id]){
      for(const [prompt,answer] of special[id]){
        const correct=phrases.find(p=>norm(p[0])===norm(answer));
        if(correct) candidates.push([prompt,correct[0]]);
      }
    }
    // Contextual translation challenges from the actual lesson, rather than generic unrelated questions.
    const contexts=['Bạn đang giao tiếp trong tình huống này. Hãy chọn câu tiếng Anh phù hợp: ',
      'Trong cuộc trò chuyện, bạn cần diễn đạt ý sau: ',
      'Bạn muốn nói điều này một cách lịch sự: ',
      'Hãy chọn cách diễn đạt tự nhiên cho ý: ',
      'Trong tình huống thực tế, bạn muốn nói: '];
    for(let i=0;i<phrases.length;i++){
      candidates.push([contexts[i%contexts.length]+phrases[i][2],phrases[i][0]]);
    }
    const used=new Set(existing.map(q=>norm(Array.isArray(q[2])?q[2][q[3]]:q[2])));
    const newQs=[];
    for(const [prompt,answer] of candidates){
      if(existing.length+newQs.length>=6) break;
      if(used.has(norm(answer))) continue;
      const distractors=phrases.map(p=>p[0]).filter(t=>norm(t)!==norm(answer));
      if(distractors.length<2) continue;
      const choices=[answer,distractors[(newQs.length*2)%distractors.length],
        distractors[(newQs.length*2+1)%distractors.length]];
      if(new Set(choices.map(norm)).size!==3) continue;
      const correctIndex=newQs.length%3;
      const ordered=choices.slice(1);
      ordered.splice(correctIndex,0,answer);
      newQs.push(['Hội thoại',prompt,ordered,correctIndex,
        'Gợi ý: '+(phrases.find(p=>norm(p[0])===norm(answer))?.[2]||'Chọn cách diễn đạt phù hợp.')]);
      used.add(norm(answer));
    }
    if(!newQs.length)return content;
    const insert=content.tasks.findIndex(q=>stage(q)===4);
    const at=insert<0?content.tasks.length:insert;
    content.tasks.splice(at,0,...newQs);
    return content;
  };
})();
