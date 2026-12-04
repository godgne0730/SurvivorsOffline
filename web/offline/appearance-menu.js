// The desktop client shares many views between items. Overlapping headgear
// can use the same drawing while hiding different slots. Keep those choices
// distinct and prefer a saved item's ID when several items share a view.
export function appearanceChoices(catalog, slots, equipped, saved, part, originalHandArt, aliases) {
  const bySlot = new Map(slots.map(slot => [slot, new Map()]));
  const original = {};
  for (const slot of ['weapon', 'shield']) {
    if (equipped[slot]) original[slot] = originalHandArt(slot, equipped[slot]);
  }
  for (const item of Object.values(catalog)) {
    const { slot, id } = item;
    const choices = bySlot.get(slot);
    if (!choices) continue;
    const art = part(slot, id);
    if (!art || art === original[slot]) continue;
    const key = item.covers?.length ? JSON.stringify([art, [...item.covers].sort()]) : art;
    let group = choices.get(key);
    if (!group) {
      group = {id, ids:[]};
      choices.set(key, group);
    }
    group.ids.push(id);
    if (saved[slot] === id) group.id = id;
  }
  const groups = {};
  for (const [slot, choices] of bySlot) {
    const emptyHand = (slot === 'shield' && !equipped.shield) ||
      (slot === 'weapon' && (!equipped.weapon || equipped.offhand));
    if (!emptyHand || choices.size || saved[slot] != null) {
      const rows = [...choices.values()];
      groups[slot] = rows.map(row => row.id);
      for (const row of rows) if (row.ids.length > 1) aliases?.set(row.id,row.ids);
    }
  }
  return groups;
}

const PAGE_SIZE = 36;
const field = { head_top: 'headTop', head_mid: 'headMid', head_low: 'headLow',
  weapon: 'weapon', shield: 'shield', garment: 'garment', outfit: 'outfit' };

export function selectionForSlot(ids, saved, draft, hideable) {
  const allowed = value => value === null || (hideable && value === 0) || ids.includes(value);
  const applied = saved ?? null;
  const visible = allowed(applied) ? applied : null;
  return { applied, visible, selected: draft !== undefined && allowed(draft) ? draft : visible };
}

const matchesLabel = (id,text,name) =>
  String(id) === text || String(name ?? '').toLocaleLowerCase().includes(text);

export function matchesHandAlias(index,body,id,text) {
  const group = index?.byBody[body]?.[id];
  return group !== undefined && index.groups[group].some(other => matchesLabel(other,text,index.names[other]));
}

export function appearancePage(ids, query, number, name, pageSize = PAGE_SIZE, alias) {
  const text = query.trim().toLocaleLowerCase();
  const matches = text ? ids.filter(id => matchesLabel(id,text,name(id)) || alias?.(id,text)) : ids;
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  const page = Math.max(0, Math.min(number, pages - 1));
  return { page, pages, ids: matches.slice(page * pageSize, (page + 1) * pageSize) };
}

export function createAppearanceMenu({ element, name, icon, escape, slotName, hideSlots, catalog, apply, preview, openStylist }) {
  let slot = 'head_top', draft, query = '', page = 0, context, wornKey, groups, controls, locateSaved = true;
  let catalogAliases, handIndex, loadingIndex, currentState;
  function reset() {
    draft = undefined;
    locateSaved = true;
    query = '';
    page = 0;
  }
  function render(state) {
    currentState = state;
    const { key, slots, equipped, saved, part, handArt } = state;
    if (context !== key) reset();
    const worn = JSON.stringify(saved);
    if (context !== key || wornKey !== worn) {
      context = key;
      wornKey = worn;
      catalogAliases = new Map();
      groups = appearanceChoices(catalog, slots, equipped, saved, part, handArt, catalogAliases);
    }
    if (!groups[slot]) slot = Object.keys(groups)[0];
    if (!slot) return;
    const ids = groups[slot], hideable = hideSlots.includes(slot);
    const { applied, visible, selected } = selectionForSlot(ids, saved[slot], draft, hideable);
    const current = equipped[field[slot]];
    const toggle = (condition, on) => condition ? ' ' + on : '';
    const title = id => id === null ? (slot === 'outfit' ? '職業原貌' : '裝備原貌') : id === 0 ? '隱藏' : name(id);
    const itemIcon = id => '<img loading="lazy" src="' + escape(icon(id)) + '" alt="">';
    const cell = id => {
      const visual = id === 0 ? '<span class="cos-mark">✕</span>'
        : id !== null || current ? itemIcon(id ?? current) : '<span class="cos-mark">—</span>';
      return '<button type="button" class="item-cell cos-cell' + toggle(id === selected, 'sel') +
        toggle(id === visible, 'equipped') + '" data-cos="' + id + '" title="' + escape(title(id)) +
        '" aria-label="' + escape(title(id)) + '" aria-pressed="' + (id === selected) + '">' + visual + '</button>';
    };
    const rerender = () => render(state);
    const filters = element('cp-cos-filters');
    element('cp-cos-count').textContent = Object.values(groups).reduce((sum, group) => sum + group.length, 0) + ' 款可選';
    filters.innerHTML = Object.entries(groups).map(([key, options]) => '<button type="button" class="inv-chip' +
      toggle(key === slot, 'active') + '" data-s="' + key + '">' + escape(slotName(key)) + ' <small>' +
      options.length + '</small></button>').join('') +
      '<button type="button" class="inv-chip" data-stylist>髮型與染色</button>';
    filters.onclick = event => {
      if (event.target.closest('[data-stylist]')) return openStylist();
      const button = event.target.closest('[data-s]');
      if (!button || button.dataset.s === slot) return;
      slot = button.dataset.s;
      reset();
      rerender();
    };

    // Keep the search field mounted while typing, including during IME composition.
    if (!controls) {
      controls = document.getElementById('cp-cos-browse') ?? document.createElement('div');
      controls.id = 'cp-cos-browse';
      controls.className = 'inv-filters';
      controls.innerHTML = '<input type="search" aria-label="搜尋外觀" placeholder="搜尋名稱或編號" style="flex:1 1 8em;min-width:0">' +
        '<button class="inv-chip" type="button" aria-label="上一頁">‹</button><small></small>' +
        '<button class="inv-chip" type="button" aria-label="下一頁">›</button>';
      filters.after(controls);
    }
    controls.style.display = ids.length ? '' : 'none';
    const [input, previous, count, next] = controls.children;
    if (input.value !== query) input.value = query;
    if (locateSaved) {
      page = Math.floor(Math.max(0, ids.indexOf(visible)) / PAGE_SIZE);
      locateSaved = false;
    }
    const hand = slot === 'weapon' || slot === 'shield';
    const matchAlias = (id,text) => catalogAliases.get(id)?.some(other => matchesLabel(other,text,name(other)))
      || (hand && matchesHandAlias(handIndex,state.bodyKey,id,text));
    const matches = appearancePage(ids, query, page, name, PAGE_SIZE, matchAlias);
    page = matches.page;
    input.oninput = () => {
      query = input.value;
      page = 0;
      if (hand && query.trim() && !handIndex && !loadingIndex) {
        loadingIndex = import('./hand-search-data.js').then(data => {
          handIndex = data;
          if (query && controls.isConnected) render(currentState);
        }).catch(() => { loadingIndex = undefined; });
      }
      rerender();
    };
    for (const child of [previous,count,next]) child.style.display = matches.pages > 1 ? '' : 'none';
    count.textContent = (page + 1) + ' / ' + matches.pages;
    previous.disabled = page === 0;
    next.disabled = page + 1 >= matches.pages;
    previous.onclick = () => { page--; rerender(); };
    next.onclick = () => { page++; rerender(); };

    const grid = element('cp-cos');
    const searchText = query.trim().toLocaleLowerCase();
    const matchesEquipped = hand && current && searchText &&
      (matchesLabel(current,searchText,name(current)) || matchAlias(current,searchText));
    const empty = matchesEquipped ? '符合搜尋的造型是目前的裝備原貌'
      : searchText ? '沒有符合的外觀' : '這個欄位目前沒有其他可替換的造型';
    grid.innerHTML = [cell(null), ...(hideable ? [cell(0)] : []), ...matches.ids.map(cell)].join('') +
      (matches.ids.length ? '' : '<div class="empty-note">' + empty + '</div>');
    grid.onclick = event => {
      const button = event.target.closest('[data-cos]');
      if (!button) return;
      draft = button.dataset.cos === 'null' ? null : Number(button.dataset.cos);
      rerender();
    };

    const detail = element('cp-cos-detail');
    const dormant = applied !== visible && selected === null;
    const covers = catalog[selected]?.covers ?? [];
    const info = dormant ? '已保留「' + name(applied) + '」。換回相容裝備或職業後可再顯示，也可在這裡清除。'
      : slot === 'outfit' ? (selected === null ? '顯示角色原本的職業服裝。' : '站立、移動與坐下使用節慶服裝。攻擊及施法時顯示職業原本的武器與動作。')
      : selected === null ? (current ? name(current) : '此欄位未穿戴裝備')
      : selected === 0 ? '隱藏這個部位的裝備外觀。'
      : covers.length ? '同時遮蓋' + covers.map(slotName).join('、') : '';
    const changed = applied !== selected;
    detail.innerHTML = '<div class="eq-name"><b>' + escape(title(selected)) + '</b></div>' +
      (info ? '<div class="muted">' + escape(info) + '</div>' : '') +
      '<div class="btn-row"><button type="button" class="ro-btn small' + toggle(changed, 'primary') +
      '" data-cos-use' + (changed ? '' : ' disabled') + '>' +
      (changed ? selected === null ? (slot === 'outfit' ? '恢復職業原貌' : '恢復裝備原貌') : '套用外觀' : '已套用') + '</button></div>' +
      '<div class="muted">外觀只改變造型，能力仍由裝備決定。全部免費，供本機角色共用。</div>';
    detail.querySelector('[data-cos-use]').onclick = () => apply(slot, selected);
    preview(slot, selected, saved);
  }
  return { reset, render };
}
