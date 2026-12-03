/* Runs before render: a demo page can hand the visitor back to its own URL. */
(function(){
  var allowedDemoPaths={
    '/demos/calendario/':true,
    '/demos/expedientes/':true,
    '/demos/revision/':true,
    '/demos/qr/':true,
    '/demos/calendar/':true,
    '/demos/records/':true,
    '/demos/inspection/':true,
    '/demos/qr-en/':true
  };
  var url=new URL(window.location.href);
  var target=url.searchParams.get('demo-handoff');
  if(!Object.prototype.hasOwnProperty.call(allowedDemoPaths,target))return;
  url.searchParams.delete('demo-handoff');
  window.history.replaceState(null,'',url.pathname+url.search+url.hash);
  // Keep a clean homepage entry when this load-time navigation replaces the current entry.
  window.history.pushState(null,'',url.pathname+url.search+url.hash);
  window.setTimeout(function(){window.location.assign(target);},0);
})();
