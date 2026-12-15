(() => {
  'use strict';
  const key = 'mandirigma623-class-links-v1';
  const store = (k, fallback = []) => {
    const raw = localStorage.getItem(k);
    if (raw === null) return fallback;
    const value = JSON.parse(raw);
    if (!Array.isArray(value)) throw Error('Invalid saved data');
    return value;
  };
  const classes = () => store('mandirigma623-teacher-classes');
  const curricula = () => store('mandirigma623-teacher-curriculum');
  function lessons(){return window.ProjectTeachingLessons?.()||[];}
  const links = () => store(key);
  const save = rows => localStorage.setItem(key, JSON.stringify(rows));
  const clone = value => JSON.parse(JSON.stringify(value));
  const title = (kind,item) => kind === 'curriculum' ? item.values[0] : item.plan.title;
  function formatTime(value) {
    const m = /^(\d{2}):(\d{2})$/.exec(String(value || ''));
    if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return value || '';
    const h = Number(m[1]);
    return (h % 12 || 12) + ':' + m[2] + (h < 12 ? ' AM' : ' PM');
  }
  function to24Hour(hour, minute, period) {
    if (!/^(?:[1-9]|1[0-2])$/.test(hour) || !/^[0-5]\d$/.test(minute) || !/^(AM|PM)$/.test(period)) return '';
    return String(Number(hour) % 12 + (period === 'PM' ? 12 : 0)).padStart(2,'0') + ':' + minute;
  }
  const classLabel = c => [c.values[0],c.values[1],window.CrewSchedule.repeating(c)?'Weekly '+window.CrewSchedule.repeatLabel(c):c.values[2],[formatTime(c.values[3]),formatTime(c.values[4])].filter(Boolean).join(' – ')].filter(Boolean).join(' · ');
  function weeks(text) {
    const clean = String(text || '').trim();
    if (!clean) return [];
    const lines = clean.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    if (!lines.some(l=>/^week\s+\d+\b/i.test(l))) return lines;
    const groups = [];
    for (const line of lines) {
      if (/^week\s+\d+\b/i.test(line) || !groups.length) groups.push(line);
      else groups[groups.length-1] += '\n'+line;
    }
    return groups;
  }
  function addDays(date,days) {
    const d = new Date(date+'T12:00:00Z');
    d.setUTCDate(d.getUTCDate()+days);
    return d.toISOString().slice(0,10);
  }
  function assign(kind, itemId, classId, date, replace = false) {
    const item = (kind==='curriculum'?curricula():lessons()).find(x=>x.id===itemId);
    if (!item || !classes().some(x=>x.id===classId)) throw Error('Choose an existing class and saved plan.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || addDays(date,0)!==date) throw Error('Choose a valid date.');
    if(kind==='lesson'&&!window.CrewSchedule.onDate(classes().find(x=>x.id===classId),date))throw Error('Choose a scheduled date for this class.');
    let rows = links();
    const active = rows.filter(x=>!x.archived && x.classId===classId && x.kind===kind);
    if (active.some(x=>x.itemId===itemId && x.date===date)) throw Error('Already assigned to this class and date.');
    const clashes = active.filter(x=>kind==='curriculum'||x.date===date);
    if (clashes.length && !replace) return false;
    rows = rows.map(x=>clashes.some(c=>c.id===x.id)?{...x,archived:true}:x);
    const snapshot = clone(item);
    if(kind==='lesson' && window.CrewLessonVideos) snapshot.plan=window.CrewLessonVideos.prepare(snapshot.plan);
    const units = kind==='curriculum'?weeks(item.values[2]).map((topic,i)=>({topic,date:addDays(date,i*7),done:false,notes:''})):[];
    rows.push({id:crypto.randomUUID(),kind,itemId,classId,date,snapshot,units,done:false,notes:'',archived:false});
    save(rows);
    return true;
  }
  function update(id, changes) {
    const rows = links();
    if(!rows.some(x=>x.id===id)) throw Error('Assignment no longer exists.');
    save(rows.map(x=>x.id===id?{...x,...changes}:x));
  }
  function el(tag,text,parent) {
    const n=document.createElement(tag);
    if(text!==undefined) n.textContent=text;
    if(parent) parent.append(n);
    return n;
  }
  function button(parent,text,action) {
    const b=el('button',text,parent); b.type='button'; b.onclick=action; return b;
  }
  function label(parent,text,tag,type) {
    const l=el('label',text,parent), n=el(tag,undefined,l);
    if(type)n.type=type;
    return n;
  }
  function option(select,value,text) {
    const o=el('option',text,select);o.value=value; return o;
  }
  function assignDialog({kind,itemId='',classId='',dateHint='',onSaved=()=>{}}) {
    const previous=document.querySelector('#class-assignment-dialog');
    if(previous)previous.remove();
    const dialog=el('dialog',undefined,document.body);
    dialog.id='class-assignment-dialog';
    el('h2',kind==='curriculum'?'Assign curriculum to class':'Assign lesson plan to class',dialog);
    const message=el('p','',dialog);message.setAttribute('role','status');
    const form=el('form',undefined,dialog);
    const classSelect=label(form,'Class','select');
    const itemSelect=label(form,kind==='curriculum'?'Saved curriculum':'Saved lesson plan','select');
    const date=label(form,kind==='curriculum'?'Curriculum start date':'Teaching date','input','date');
    classSelect.required=itemSelect.required=date.required=true;
    const submit=el('button','Assign to Class',form);submit.type='submit';
    button(dialog,'Cancel',()=>dialog.close());
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    try {
      const cs=classes().sort(window.CrewSchedule.compare), items=kind==='curriculum'?curricula():lessons();
      option(classSelect,'','Choose a class'); cs.forEach(c=>option(classSelect,c.id,classLabel(c)));
      option(itemSelect,'','Choose a saved '+(kind==='curriculum'?'curriculum':'lesson plan'));
      items.forEach(x=>option(itemSelect,x.id,title(kind,x)));
      classSelect.value=classId;itemSelect.value=itemId;
      function changeClass(){const c=cs.find(c=>c.id===classSelect.value);date.value=c?(classSelect.value===classId&&dateHint?dateHint:window.CrewSchedule.nextDate(c)):'';}
      classSelect.onchange=changeClass;changeClass();
      if(!cs.length||!items.length){
        message.textContent=!cs.length?'Create a class in My Classes first.':'Save a '+(kind==='curriculum'?'curriculum':'lesson plan')+' first.';
        submit.disabled=true;
      }
      form.onsubmit=e=>{
        e.preventDefault();
        try{
          if(!assign(kind,itemSelect.value,classSelect.value,date.value)){
            if(!confirm('Replace the active assignment? The previous assignment and progress will stay in class history.'))return;
            assign(kind,itemSelect.value,classSelect.value,date.value,true);
          }
          dialog.close();onSaved();
        }catch(err){message.textContent=err.message;}
      };
    }catch(err){message.textContent='Could not open saved records: '+err.message;submit.disabled=true;}
    dialog.showModal();
  }
  function renderClass(card,c,refresh,report) {
    const region=el('section',undefined,card);region.className='class-links';el('h3','Class assignments',region);
    const action=el('div',undefined,region);action.className='move-actions';
    const done=()=>{report('Assignment saved on this device.');refresh();};
    button(action,'Assign Curriculum',()=>assignDialog({kind:'curriculum',classId:c.id,dateHint:c.values[2],onSaved:done}));
    button(action,'Assign Lesson Plan',()=>assignDialog({kind:'lesson',classId:c.id,dateHint:c.values[2],onSaved:done}));
    let rows;
    try{rows=links().filter(x=>x.classId===c.id&&(!c.recurring||x.kind==='curriculum'||x.date===c.occurrenceDate));}catch{el('p','Could not open assignments.',region);return;}
    const active=rows.filter(x=>!x.archived);
    if(!active.length)el('p','No curriculum or lesson plan assigned.',region);
    function mutate(r,changes){try{update(r.id,changes);report('Saved on this device.');refresh();}catch{report('Unable to save changes.');}}
    function renderRow(parent,r,readOnly) {
      const part=el('section',undefined,parent);part.className='class-assignment';
      el('h4',(r.kind==='curriculum'?'Curriculum: ':'Lesson plan: ')+title(r.kind,r.snapshot),part);
      el('p',(r.kind==='curriculum'?'Starts ':'Teaching date: ')+r.date,part);
      if(r.kind==='curriculum'){
        el('p',r.units.filter(u=>u.done).length+' / '+r.units.length+' weeks complete',part);
        const next=r.units.findIndex(u=>!u.done);
        if(next>=0&&!readOnly)el('p','Next: '+r.units[next].topic.split('\n')[0],part);
        r.units.forEach((u,i)=>{
          const row=el('details',undefined,part);
          el('summary','Week '+(i+1)+' · '+u.date+(u.done?' · Complete':''),row);
          el('p',u.topic,row);
          const checked=label(row,'Completed','input','checkbox'); checked.checked=u.done;checked.disabled=readOnly;
          const dt=label(row,'Scheduled date','input','date');dt.value=u.date;dt.disabled=readOnly;
          const notes=label(row,'Teacher notes','textarea');notes.value=u.notes;notes.disabled=readOnly;
          if(!readOnly)button(row,'Save week',()=>{
            if(!dt.value){report('Choose a scheduled date.');return;}
            mutate(r,{units:r.units.map((v,j)=>j===i?{...v,done:checked.checked,date:dt.value,notes:notes.value}:v)});
          });
        });
      }else{
        const details=el('details',undefined,part);el('summary','Open lesson plan',details);
        const lesson=window.CrewLessonVideos?window.CrewLessonVideos.prepare(r.snapshot.plan):r.snapshot.plan;
        for(const [i,step] of (lesson.steps||[]).entries()){
          const part=el('section',undefined,details);
          part.className='assigned-lesson-step';
          el('h4',step[0]+' min · '+step[1],part);el('p',step[2],part);
          window.CrewLessonVideos?.renderStep(part,lesson,i);
        }
        const check=label(part,'Lesson taught','input','checkbox');check.checked=r.done;check.disabled=readOnly;
        const notes=label(part,'Post-class notes','textarea');notes.value=r.notes;notes.disabled=readOnly;
        if(!readOnly)button(part,'Save class check-in',()=>mutate(r,{done:check.checked,notes:notes.value}));
      }
      if(!readOnly)button(part,'Unlink (keep in history)',()=>{if(confirm('Unlink this assignment? Its progress will remain in class history.'))mutate(r,{archived:true});});
    }
    active.forEach(r=>renderRow(region,r,false));
    const history=rows.filter(x=>x.archived);
    if(history.length){const h=el('details',undefined,region);el('summary','Assignment history ('+history.length+')',h);history.forEach(r=>renderRow(h,r,true));}
  }
  window.CrewClassLinks={assignDialog,renderClass,assign,update,links,weeks,addDays,formatTime,to24Hour};
})();
