(() => {
 const form=document.querySelector('#priority-form'), list=document.querySelector('#priority-results'), status=document.querySelector('#priority-status'), clear=document.querySelector('#priority-clear');
 if(!form||!list||!status||!clear)return;
 let rows=[];
 const rank={high:3,medium:2,low:1};
 function classify(v){
   if(v.overlap==='yes')return ['Investigate overlap','Compare intent and Search Console queries for both URLs. Consider consolidating only if both pages genuinely answer the same question.'];
   if(v.overlap==='unknown')return ['Check for an existing answer','Look through your indexed pages and Search Console queries before adding another URL.'];
   if(v.relevance==='low')return ['Defer','Leave this off the near-term roadmap unless demand or business relevance changes.'];
   if(v.exists==='new')return ['Brief a new page','Validate query intent and business fit. Identify one or more existing pages that can link to it.'];
   const prior=v.before===''?null:Number(v.before), recent=v.after===''?null:Number(v.after);
   if(prior!==null&&recent!==null&&recent<prior)return ['Investigate a refresh','Clicks fell in the periods entered ('+prior.toLocaleString()+' to '+recent.toLocaleString()+'). Check impressions, queries, and the wider site trend before deciding what to change.'];
   if(prior===null||recent===null)return ['Collect a baseline','Compare equivalent periods and review query-level performance before committing to a rewrite.'];
   return ['Monitor','Clicks are stable or up in the periods entered. Refresh only if you find outdated content, a buyer gap, or a better opportunity.'];
 }
 form.addEventListener('submit',e=>{
   e.preventDefault(); const v=Object.fromEntries(new FormData(form));v.topic=v.topic.trim();
   if(!v.topic){status.textContent='Enter a page or topic.';return;}
   if(!rows.some(r=>r.topic.toLowerCase()===v.topic.toLowerCase())&&rows.length>=12){status.textContent='The shortlist holds up to 12 items. Clear it to start a new shortlist.';return;}
   rows=rows.filter(r=>r.topic.toLowerCase()!==v.topic.toLowerCase());
   const [action,reason]=classify(v);
   rows.push({topic:v.topic,relevance:v.relevance,action,reason});
   rows.sort((a,b)=>rank[b.relevance]-rank[a.relevance]);
   list.replaceChildren(...rows.map(row=>{
     const li=document.createElement('li'), h=document.createElement('strong'), p=document.createElement('p');
     h.textContent=row.topic+' · '+row.action;p.textContent=row.reason;li.append(h,p);return li;
   }));
   status.textContent='Added to the shortlist. '+action+'.';
   clear.hidden=false;form.elements.topic.value='';form.elements.before.value='';form.elements.after.value='';
 });
 clear.addEventListener('click',()=>{rows=[];list.replaceChildren();clear.hidden=true;status.textContent='Shortlist cleared.';form.elements.topic.focus();});
})();