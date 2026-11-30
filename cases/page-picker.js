/* 页面目录的自定义下拉；原生 select 保留为跳页与备注功能的数据来源。 */
function enhanceCasePagePicker(select) {
  const picker = document.createElement('div');
  picker.className = 'case-page-picker';

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'case-page-trigger';
  trigger.setAttribute('role', 'combobox');
  trigger.setAttribute('aria-label', '跳转到案例页面');
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', 'case-page-options');
  trigger.innerHTML = '<svg class="case-page-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="m12 4 9 5-9 5-9-5 9-5Z"/><path d="m3 14 9 5 9-5"/></svg><span class="case-page-value"></span><svg class="case-page-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

  const value = trigger.querySelector('.case-page-value');
  const menu = document.createElement('ul');
  menu.id = 'case-page-options';
  menu.className = 'case-page-options';
  menu.setAttribute('role', 'listbox');
  menu.setAttribute('aria-label', '案例页面目录');
  menu.hidden = true;

  const options = Array.from(select.options);
  let activeIndex = Math.max(0, select.selectedIndex);
  let searchText = '';
  let searchTimer;

  const items = options.map((option, index) => {
    const item = document.createElement('li');
    item.id = 'case-page-option-' + index;
    item.className = 'case-page-option';
    item.setAttribute('role', 'option');
    item.textContent = option.textContent;
    item.addEventListener('click', () => choose(index));
    menu.append(item);
    return item;
  });

  picker.append(trigger, menu);
  select.insertAdjacentElement('afterend', picker);
  select.hidden = true;

  function syncSelection() {
    const selected = Math.max(0, select.selectedIndex);
    value.textContent = options[selected].textContent;
    trigger.title = options[selected].textContent;
    items.forEach((item, index) => {
      item.setAttribute('aria-selected', String(index === selected));
    });
    activeIndex = selected;
  }

  function positionMenu() {
    if (menu.hidden) return;
    const rect = trigger.getBoundingClientRect();
    const viewportHeight = window.visualViewport?.height || window.innerHeight;
    const below = viewportHeight - rect.bottom - 16;
    const above = rect.top - 16;
    const opensUp = below < 260 && above > below;
    picker.classList.toggle('opens-up', opensUp);
    menu.style.maxHeight = Math.max(0, Math.min(400, opensUp ? above : below)) + 'px';
  }

  function activate(index) {
    activeIndex = Math.max(0, Math.min(items.length - 1, index));
    items.forEach((item, itemIndex) => item.classList.toggle('is-active', itemIndex === activeIndex));
    trigger.setAttribute('aria-activedescendant', items[activeIndex].id);
    const item = items[activeIndex];
    const top = item.offsetTop;
    const bottom = top + item.offsetHeight;
    if (top < menu.scrollTop) menu.scrollTop = top;
    else if (bottom > menu.scrollTop + menu.clientHeight) menu.scrollTop = bottom - menu.clientHeight;
  }

  function open() {
    menu.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    positionMenu();
    activate(select.selectedIndex);
  }

  function close() {
    menu.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.removeAttribute('aria-activedescendant');
    searchText = '';
    window.clearTimeout(searchTimer);
  }

  function choose(index) {
    select.selectedIndex = index;
    close();
    trigger.focus({ preventScroll: true });
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }

  trigger.addEventListener('click', () => menu.hidden ? open() : close());
  trigger.addEventListener('keydown', event => {
    const { key } = event;
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      if (menu.hidden) open();
      else activate(activeIndex + (key === 'ArrowDown' ? 1 : -1));
    } else if (key === 'Home' || key === 'End') {
      event.preventDefault();
      if (menu.hidden) open();
      activate(key === 'Home' ? 0 : items.length - 1);
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (menu.hidden) open();
      else choose(activeIndex);
    } else if (key === 'Escape') {
      event.preventDefault();
      close();
    } else if (key === 'Tab') {
      close();
    } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      if (menu.hidden) open();
      searchText += key.toLocaleLowerCase();
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(() => { searchText = ''; }, 700);
      const index = options.findIndex(option => option.textContent.toLocaleLowerCase().startsWith(searchText));
      if (index !== -1) activate(index);
    }
  });
  document.addEventListener('pointerdown', event => {
    if (!picker.contains(event.target)) close();
  });
  picker.addEventListener('focusout', event => {
    if (event.relatedTarget && !picker.contains(event.relatedTarget)) close();
  });
  window.addEventListener('resize', positionMenu);
  window.addEventListener('scroll', positionMenu, { passive: true });
  select.addEventListener('change', syncSelection);
  syncSelection();
}
