(() => {
  let dialog, entry, position;
  function show() {
    if (dialog) return;
    entry = document.querySelector('.resume-entry');
    position = [scrollX, scrollY];
    dialog = document.createElement('dialog');
    dialog.setAttribute('aria-label', '简历');
    dialog.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:none;background:#e7e7ec;overflow:hidden';
    const frame = document.createElement('iframe');
    frame.title = '曾文军 · 资深 UX 设计师';
    frame.style.cssText = 'display:block;border:0;width:100%;height:100%';
    frame.src = entry.href;
    dialog.append(frame);
    document.body.append(dialog);
    dialog.addEventListener('cancel', e => { e.preventDefault(); history.back(); });
    dialog.showModal();
    frame.focus();
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('.resume-entry');
    if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    show();
    History.prototype.pushState.call(history, {resumeView:true}, '', link.href);
  });
  window.addEventListener('popstate', e => {
    if (e.state?.resumeView) return show();
    if (!dialog) return;
    dialog.close();
    dialog.remove();
    dialog = null;
    entry.focus({preventScroll:true});
    window.scrollTo({left:position[0],top:position[1],behavior:'instant'});
  });
})();
