(() => {
  let dialog, entry, position, active = false;
  function prepare() {
    if (dialog?.isConnected) return;
    entry = document.querySelector('.resume-entry');
    if (!entry) return;
    const panel = dialog = document.createElement('dialog');
    panel.setAttribute('aria-label', '简历');
    panel.className = 'resume-stage';
    panel.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:none;background:#e7e7ec;overflow:hidden';
    const frame = document.createElement('iframe');
    frame.title = '曾文军 · 资深 UX 设计师';
    frame.style.cssText = 'display:block;border:0;width:100%;height:100%';
    let ready = false;
    function reveal() {
      if (!ready || !active || dialog !== panel || panel.open) return;
      frame.contentWindow.scrollTo(0, 0);
      panel.showModal();
      frame.focus({preventScroll:true});
    }
    panel.addEventListener('resume-open', reveal);
    panel.addEventListener('cancel', e => { e.preventDefault(); back(); });
    frame.addEventListener('load', async () => {
      const doc = frame.contentDocument;
      if (!doc?.querySelector('.portfolio-back')) {
        if (active && dialog === panel) location.replace(entry.href);
        panel.remove();
        if (dialog === panel) dialog = null;
        return;
      }
      doc.addEventListener('click', e => {
        if (!e.target.closest('.portfolio-back,header>div>a') || modified(e)) return;
        e.preventDefault();
        e.stopPropagation();
        back();
      }, true);
      const photo = doc.querySelector('header img');
      await Promise.all([doc.fonts.ready, photo?.decode().catch(() => {})]);
      if (panel !== dialog) return;
      ready = true;
      reveal();
    }, {once:true});
    frame.src = entry.href;
    panel.append(frame);
    document.body.append(panel);
  }
  function modified(e) {
    return e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey;
  }
  function show() {
    if (active) return;
    prepare();
    entry = document.querySelector('.resume-entry');
    active = true;
    position = [scrollX, scrollY];
    dialog.dispatchEvent(new Event('resume-open'));
  }
  function close() {
    if (!active) return;
    active = false;
    dialog?.close();
    dialog?.querySelector("iframe").contentWindow.scrollTo(0, 0);
    entry.focus({preventScroll:true});
    window.scrollTo({left:position[0],top:position[1],behavior:'instant'});
  }
  function back() {
    if (!active) return;
    close();
    history.back();
  }
  // Keep the laid-out resume available across visits without blocking the homepage.
  document.addEventListener('resume-host-ready', prepare);
  if (document.documentElement.dataset.resumeHost) prepare();
  for (const type of ['pointerover','focusin']) {
    document.addEventListener(type, e => { if (e.target.closest('.resume-entry')) prepare(); });
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('.resume-entry');
    if (!link || e.defaultPrevented || modified(e)) return;
    e.preventDefault();
    if (active) return;
    show();
    History.prototype.pushState.call(history, {resumeView:true}, '', link.href);
  });
  window.addEventListener('popstate', e => e.state?.resumeView ? show() : close());
})();
