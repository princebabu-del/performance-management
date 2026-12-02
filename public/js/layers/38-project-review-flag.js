/* ================= Scenarios › Features › Project Completion Review (off by default) =================
   Off: every Project Completion Review cycle is set aside, with its review packets and reopen requests, so it shows nowhere
   (Review Cycles table, My Tasks, dashboards, Review Forms "Used in", worker app …). On: they go back where they were.
   Runs before every render, so it also covers init, Reset demo, Cmd+R restore (D._proj is kept with D) and cycles created while on.
   The Review Type option itself is gated in 13-focused-cycle-editor.js (fcTypeOpts) and 31-listing-filters.js. */
function projFlagSync(){
 if(typeof D==="undefined"||!D||!Array.isArray(D.cycles))return;
 const on=!!(window.FEATURES&&FEATURES.project),st=D._proj||(D._proj={cycles:[],packets:[],reopen:[]});
 if(on){
  if(!st.cycles.length&&!st.packets.length&&!st.reopen.length)return;
  st.cycles.sort((a,b)=>a.i-b.i).forEach(({i,c})=>D.cycles.splice(Math.min(i,D.cycles.length),0,c));
  st.packets.sort((a,b)=>a.i-b.i).forEach(({i,p})=>D.packets.splice(Math.min(i,D.packets.length),0,p));
  st.reopen.sort((a,b)=>a.i-b.i).forEach(({i,r})=>D.reopenReqs.splice(Math.min(i,D.reopenReqs.length),0,r));
  D._proj={cycles:[],packets:[],reopen:[]};return;
 }
 const isProj=c=>(typeof clType==="function"?clType(c):c.ctype)==="Project Completion Review";
 /* an open New Review Cycle editor on this type: a new cycle falls back to General Review; editing a saved one leaves the page (below) */
 const wz=S&&S.wz;if(wz&&wz.ctype==="Project Completion Review"&&!(wz.id&&st.cycles.concat(D.cycles.map(c=>({c}))).some(x=>x.c.id===wz.id&&isProj(x.c)))){wz.ctype="General Review";wz.recur=""}
 if(!D.cycles.some(isProj)){if(wz&&wz.ctype==="Project Completion Review"&&S.view==="wizard"){S.wz=null;S.view="cycles"}return}
 const ids=new Set();
 D.cycles=D.cycles.filter((c,i)=>{if(!isProj(c))return true;ids.add(c.id);st.cycles.push({i,c});return false});
 const pids=new Set();
 D.packets=(D.packets||[]).filter((p,i)=>{if(!ids.has(p.cid))return true;pids.add(p.id);st.packets.push({i,p});return false});
 D.reopenReqs=(D.reopenReqs||[]).filter((r,i)=>{if(!pids.has(r.pid))return true;st.reopen.push({i,r});return false});
 /* leave a hidden cycle's pages and drop it from selections */
 if(S&&S.cid&&ids.has(S.cid)){S.cid=null;if(S.view==="cycle")S.view="cycles"}
 if(wz&&wz.id&&ids.has(wz.id)){S.wz=null;if(S.view==="wizard")S.view="cycles"}
 if(S&&S.sel instanceof Set)ids.forEach(id=>S.sel.delete(id));
}
const _renderProjFlag=render;render=function(...a){projFlagSync();return _renderProjFlag(...a)};
projFlagSync();
