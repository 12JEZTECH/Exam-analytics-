export async function mount(host,api,role){
const el=(tag,text,parent=host)=>{const n=document.createElement(tag);if(text)n.textContent=text;parent.append(n);return n};
const field=(form,label,type='text')=>{const l=el('label',label,form),n=el('input','',l);n.type=type;n.required=true;return n};
const select=(form,label,rows,key='name')=>{const l=el('label',label,form),n=el('select','',l);n.required=true;for(const r of rows)n.add(new Option(r[key],r.id));return n};
const status=el('p','Loading examination allocations…');status.setAttribute('role','status');
const run=fn=>async e=>{e?.preventDefault();try{await fn();}catch(err){status.textContent=err.message||'Request failed'}};
const manager=['ADMIN','DEAN'].includes(role);
if(manager){
const [teachers,subjects,exams]=await Promise.all(['teachers','subjects','exams'].map(api));
el('h2','Assign teacher and subject');
const f=el('form');const t=select(f,'Teacher',teachers,'email'),s=select(f,'Subject',subjects),x=select(f,'Exam',exams,'title'),l=field(f,'Class / level'),st=field(f,'Stream');el('button','Assign',f);
f.onsubmit=run(async()=>{await api('exam-allocations','POST',{teacher_id:t.value,subject_id:s.value,exam_id:x.value,level:l.value,stream:st.value});await refresh();status.textContent='Allocation saved'});
el('h2','Submission timeline');
const w=el('form'),ex=select(w,'Exam',exams,'title'),op=field(w,'Opens (local time)','datetime-local'),cl=field(w,'Closes (local time)','datetime-local');el('button','Save / extend deadline',w);
w.onsubmit=run(async()=>{await api('exam-windows/'+ex.value,'PUT',{opens_at:new Date(op.value).toISOString(),closes_at:new Date(cl.value).toISOString()});await refresh();status.textContent='Deadline saved'});
}
const list=el('section'),detail=el('section');let timer;
async function refresh(){clearInterval(timer);detail.replaceChildren();list.replaceChildren();const rows=await api('exam-allocations');el('h2','Submission progress',list);el('p',rows.filter(a=>a.submitted_at).length+' / '+rows.length+' submitted',list);for(const a of rows){const b=el('button',a.exam+' | '+a.subject+' | '+a.level+' '+a.stream+' | '+a.teacher+' | '+a.status,list);b.onclick=run(()=>open(a));}status.textContent='Allocations loaded'}
async function open(a){clearInterval(timer);detail.replaceChildren();el('h2',a.subject+' — '+a.level+' '+a.stream,detail);const clock=el('p','',detail);const learners=await api('exam-allocations/'+a.id+'/learners');const f=el('form','',detail),inputs=[];for(const l of learners){const n=field(f,l.admission+' '+l.name,'number');n.min='0';n.max='100';n.step='0.01';n.value=l.score==null?'':String(Number(l.score)/Number(l.maximum)*100);inputs.push([l.id,n]);}const submit=el('button','Submit final marks',f);const offset=Date.parse(a.server_time)-Date.now();const tick=()=>{if(!host.isConnected){clearInterval(timer);return}const now=Date.now()+offset,remaining=Date.parse(a.closes_at)-now,open=a.status==='OPEN'&&remaining>0&&!manager;clock.textContent=a.submitted_at?'Submitted':!a.closes_at?'Deadline not configured':remaining<=0?'LOCKED — deadline elapsed':Math.floor(remaining/86400000)+'d '+Math.floor(remaining/3600000%24)+'h '+Math.floor(remaining/60000%60)+'m '+Math.floor(remaining/1000%60)+'s remaining';submit.disabled=!open||!inputs.length;for(const [,n] of inputs)n.disabled=!open};tick();timer=setInterval(tick,1000);f.onsubmit=run(async()=>{if(submit.disabled)return;await api('exam-allocations/'+a.id+'/submit','POST',{rows:inputs.map(([learner_id,n])=>({learner_id,score:Number(n.value),maximum:100}))});await refresh();status.textContent='Marks submitted successfully'});}
await refresh();
}
