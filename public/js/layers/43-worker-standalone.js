/* Worker app on its own: open the site with ?app (e.g. /?app) and only the Lumber mobile app shows — no web header, no role switching.
   On a real phone the device frame, fake status bar and on-screen keyboard are dropped so the app fills the screen. */
function waStandalone(){return new URLSearchParams(location.search).has("app")}
if(waStandalone()){
 document.body.classList.add("appmode");
 if(S.role!=="worker"){S.role="worker";S.view="checkin"}
 const _renderApp=render;render=function(...a){const r=_renderApp(...a);document.body.classList.add("appmode");return r};
 render();
}
