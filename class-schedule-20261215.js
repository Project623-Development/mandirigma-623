(() => {
  'use strict';
  const weekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const validDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'') && Number.isFinite(Date.parse(d)) && new Date(d+'T12:00:00Z').toISOString().slice(0,10)===d;
  const day=d=>new Date(d+'T12:00:00Z').getUTCDay();
  function plus(d,n){const dt=new Date(d+'T12:00:00Z');dt.setUTCDate(dt.getUTCDate()+n);return dt.toISOString().slice(0,10);}
  function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
  const repeating=e=>Array.isArray(e.repeat?.days)&&e.repeat.days.length>0;
  const repeatLabel=e=>repeating(e)?e.repeat.days.slice().sort((a,b)=>a-b).map(d=>weekdays[d]).join(', '):'';
  function onDate(e,d){
    if(!validDate(d)||!validDate(e.values?.[2]))return null;
    if(!repeating(e))return e.values[2]===d?{...e,occurrenceDate:d}:null;
    if(d<e.values[2]||(e.repeat.until&&d>e.repeat.until)||!e.repeat.days.includes(day(d)))return null;
    const override=e.exceptions?.[d];
    if(override===null)return null;
    const values=Array.isArray(override)?override.slice():e.values.slice();
    values[2]=d;
    return {...e,values,occurrenceDate:d,recurring:true};
  }
  const compare=(a,b)=>[a.values[2],a.values[3],a.values[4],a.values[0],a.id].join('|').localeCompare([b.values[2],b.values[3],b.values[4],b.values[0],b.id].join('|'));
  function sessions(entries,date='',from=today(),days=28){
    const out=[];
    for(const e of entries){
      if(date){const x=onDate(e,date);if(x)out.push(x);continue;}
      if(!repeating(e)){out.push({...e,occurrenceDate:e.values[2]});continue;}
      const first=e.values[2]>from?e.values[2]:from;
      if(!validDate(first))continue;
      const end=plus(from,days-1);
      // Always expose the next occurrence even when a series starts beyond the preview period.
      const limit=first>end?plus(first,6):end;
      for(let d=first;d<=limit;d=plus(d,1)){const x=onDate(e,d);if(x)out.push(x);}
    }
    return out.sort(compare);
  }
  function nextDate(e,from=today()){
    if(!repeating(e))return e.values[2];
    let start=e.values[2]>from?e.values[2]:from;
    if(!validDate(start))return e.values[2];
    // Exceptions are finite; skip them without generating persisted copies.
    for(let n=0;n<Math.max(14,(Object.keys(e.exceptions||{}).length+1)*7);n++){
      const d=plus(start,n);if(e.repeat.until&&d>e.repeat.until)break;if(onDate(e,d))return d;
    }
    return e.values[2];
  }
  window.CrewSchedule={weekdays,validDate,day,plus,today,repeating,repeatLabel,onDate,sessions,nextDate,compare};
})();
