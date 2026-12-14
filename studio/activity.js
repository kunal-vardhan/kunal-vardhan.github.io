// The counters contain no visitor IDs, query strings, referrers or form fields.
(() => {
  const host = 'https://kunal-vardhan.github.io';
  const endpoint = 'https://kunal-portfolio-contact.astuteopossum64.chatgpt.site/api/inbox';
  const live = location.origin === host;
  function emit(event, item='') {
    if (!live || window.self !== window.top || navigator.globalPrivacyControl || navigator.doNotTrack==='1') return;
    const page = location.pathname.replace(/\/index\.html$/, '/');
    if (!/^[a-z0-9/.-]+$/.test(page) || !/^[a-zA-Z0-9#._/-]*$/.test(item)) return;
    fetch(endpoint,{
      method:'POST',body:JSON.stringify({action:event,page,item}),
      keepalive:true,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'
    }).catch(()=>{});
  }
  window.portfolioActivity = {emit,endpoint,live};
  emit('page_view');
})();
