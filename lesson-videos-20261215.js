(() => {
  'use strict';
  const catalog=()=>window.ProjectTeachingCatalog?.()||window.TEACH_MOVEMENTS||[];
  const normalize=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const snap=move=>{
    if(!move)return null;
    const out={id:move.id,name:move.name,style:move.style};
    if(move.tutorial?.url&&move.tutorial?.publisher)out.tutorial={url:move.tutorial.url,publisher:move.tutorial.publisher};
    return out;
  };
  const byId=id=>catalog().find(m=>m.id===id);
  function resolve(selection){
    const name=typeof selection==='string'?selection:selection?.name;
    const found=typeof selection==='string'?catalog().find(m=>normalize(m.name)===normalize(name)):byId(selection?.id)||catalog().find(m=>normalize(m.name)===normalize(name));
    return found?snap(found):name?{id:selection?.id||normalize(name),name,style:selection?.style||'Movement',tutorial:selection?.tutorial}:null;
  }
  function unique(moves){const seen=new Set();return moves.filter(m=>m?.name&&!seen.has(m.id)&&(seen.add(m.id),true));}
  function matches(text) {
    const norm=' '+normalize(text)+' ';
    const used=[];const result=[];
    const candidates=catalog().map(m=>({m,name:normalize(m.name)})).filter(x=>x.name).sort((a,b)=>b.name.length-a.name.length);
    for(const {m,name} of candidates){
      const phrase=' '+name+' ';let pos=norm.indexOf(phrase);
      if(pos<0)continue;
      const end=pos+phrase.length;
      if(used.some(([a,b])=>pos+1<b-1&&end-1>a+1))continue;
      used.push([pos,end]);result.push({pos,move:snap(m)});
    }
    return result.sort((a,b)=>a.pos-b.pos).map(x=>x.move);
  }
  function prepare(plan,{generated=false}={}){
    if(!plan||!Array.isArray(plan.steps))return plan;
    if(Array.isArray(plan.stepMovements)&&plan.stepMovements.length===plan.steps.length)return plan;
    const next={...plan,steps:plan.steps.map(s=>s.slice())};
    const foundation=Math.max(0,next.steps.findIndex(s=>/foundation|footwork|technique|review/i.test(s[1])));
    const selections=unique((next.selectedMovements||[]).map(resolve));
    next.stepMovements=next.steps.map((step,index)=>{
      // Only attach references to steps naming a specific movement. Old lesson snapshots are also supported.
      const direct=/kihon|kata|review/i.test(step[1])?matches(step[2]):[];
      return unique([...direct,...(index===foundation?selections:[])]);
    });
    if(generated&&selections.length&&next.steps[foundation]){
      next.steps[foundation][2]+=' Selected moves to teach: '+selections.map(m=>m.name).join(', ')+'.';
    }
    return next;
  }
  function tutorialUrl(move){
    try{const url=new URL(move.tutorial?.url);return url.protocol==='https:'&&!url.username&&!url.password&&move.tutorial.publisher?url:null;}catch{return null;}
  }
  function embedUrl(url){
    if(!url||url.hostname!=='www.youtube.com'||url.pathname!=='/watch')return null;
    const id=url.searchParams.get('v');if(!/^[A-Za-z0-9_-]{11}$/.test(id||''))return null;
    const out=new URL('https://www.youtube-nocookie.com/embed/'+id);
    out.searchParams.set('playsinline','1');
    const start=url.searchParams.get('t');if(/^\d+$/.test(start||''))out.searchParams.set('start',start);
    return out.href;
  }
  function el(tag,text,parent){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(parent)parent.append(n);return n;}
  function renderStep(parent,plan,index){
    const prepared=prepare(plan);
    const refs=prepared?.stepMovements?.[index]||[];
    if(!refs.length)return;
    const region=el('section',undefined,parent);region.className='lesson-videos';
    el('h4','Movement demonstrations',region);
    for(const move of refs){
      const row=el('details',undefined,region);row.className='lesson-video';
      el('summary',(move.tutorial?.publisher?.startsWith('General reference')?'Learning reference: ':move.tutorial?'Watch demo: ':'Demo needed: ')+move.name,row);
      const source=tutorialUrl(move),embed=embedUrl(source);
      let player;
      if(embed){
        player=el('iframe',undefined,row);player.title='Video demonstration for '+move.name;player.hidden=true;
        player.allow='encrypted-media; fullscreen; picture-in-picture';player.setAttribute('allowfullscreen','');player.referrerPolicy='strict-origin-when-cross-origin';
        row.addEventListener('toggle',()=>{if(row.open){player.src=embed;player.hidden=false;}else{player.hidden=true;player.removeAttribute('src');}});
      }
      const link=el('a',source?'Open tutorial on '+move.tutorial.publisher:'Find a video tutorial for '+move.name,row);
      if(source)link.href=source.href;
      else {link.remove();}
      link.target='_blank';link.rel='noopener noreferrer';link.className='welcome-link';
      if(typeof window.crewMoveActions==='function'){
        const controls=window.crewMoveActions(move,{fromLesson:true});
        const action=controls.querySelector('button');
        if(action){action.textContent='Practice & record';action.setAttribute('aria-label','Practice and record: '+move.name);}
        row.append(controls);
      }
      if(!source)el('p','No exact demonstration is saved. Ask your instructor for an approved reference.',row);
      else if(!embed)el('p','This tutorial opens on its source website.',row);
      else el('p','If the embedded player is unavailable, use the source link above.',row);
    }
    el('small','Movement Library references · preview demonstrations before class.',region);
  }
  window.CrewLessonVideos={prepare,renderStep,matches,embedUrl,tutorialUrl};
})();
