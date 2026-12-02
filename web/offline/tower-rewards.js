export function towerRewardBalance(character, account) {
  const earned = character?.endless?.earned ?? 0;
  const ledger = account.towerRewardSpent;
  if (!character || !Number.isSafeInteger(earned) || earned < 0 ||
      (ledger !== undefined && (!ledger || typeof ledger !== 'object' || Array.isArray(ledger)))) return 0;
  const spent = Object.hasOwn(ledger ?? {}, character.id) ? ledger[character.id] : 0;
  return Number.isSafeInteger(spent) && spent >= 0 && spent <= earned ? earned - spent : 0;
}

// The debit and the equipment instance share one account save, including on retries after quota errors.
export function redeemTowerGear(character, account, item, makeGear, save, name) {
  if (!character || !Number.isSafeInteger(item?.towerPrice) || item.towerPrice <= 0)
    return { ok: false, message: '找不到角色或可兌換的神裝。' };
  if (towerRewardBalance(character, account) < item.towerPrice)
    return { ok: false, message: '這個角色的兌換點數不足。' };

  const spent = account.towerRewardSpent ?? {};
  const next = { ...account,
    inventory: [...account.inventory, makeGear(item.id)],
    towerRewardSpent: { ...spent, [character.id]: (spent[character.id] ?? 0) + item.towerPrice }
  };
  if (!save(next)) return { ok: false, message: '無法儲存，點數及裝備未變動。請釋放儲存空間後重試。' };

  let message = `已兌換${name(item.id)}，裝備已放入共用背包。`;
  try { globalThis.__RO_OFFLINE__?.flushStorage(); }
  catch { message += '裝備已存入本機，備份尚未完成。'; }
  return { ok: true, message };
}

export function showTowerRewardMerchant({ read, catalog, canEquip, describe, buy, dialog, sound, escape }) {
  const filters = [["all","全部"],["weapon","本職武器"],["armor","共用防具"]];
  let filter = "all", busy = false, open = true;
  function render(focusId, message = '', scroll = 0) {
    const { character, account } = read();
    if (!character) return;
    const points = towerRewardBalance(character, account);
    const tabs = filters.map(([key,label]) => `<button type="button" class="inv-chip${filter === key ? ' active' : ''}" data-tower-filter="${key}" aria-pressed="${filter === key}">${label}</button>`).join('');
    const items = catalog.filter(item => filter === 'all' || (filter === 'weapon'
      ? item.slot === 'weapon' && canEquip(character, item) : item.slot !== 'weapon'));
    const rows = items.map(item => {
      const count = account.inventory.filter(gear => gear.itemId === item.id && gear.tier === 5 && gear.towerReward === true).length;
      return `<article class="inv-box tower-reward-item"><div class="item-tip">${describe(item.id)}</div>
        <div class="tower-redeem"><span class="muted"><b class="tower-reward-type">${item.towerGod ? '城戰神器' : '經典裝備・塔版'}</b> 背包持有 ${count} 件</span><button type="button" class="ro-btn small"
        data-redeem="${item.id}" aria-label="兌換${escape(item.name)}，${item.towerPrice}點"${points < item.towerPrice ? ' disabled' : ''}>兌換 · ${item.towerPrice} 點</button></div>
        ${focusId === item.id ? `<div role="status" aria-live="polite">${escape(message)}</div>` : ''}</article>`;
    }).join('');
    dialog('無盡之塔獎勵商人', `<p>每獲得 1 塔點，同時累積 1 兌換點數。此角色的點數可兌換階級 5 的紅色神裝，每件有兩個寶石孔。</p>
      <p class="kafra">持有 ${points.toLocaleString('zh-TW')} 兌換點數</p><div class="inv-filters tower-reward-filters" role="group" aria-label="神裝分類">${tabs}</div><div class="ore-list">${rows || '<p class="muted">此分類目前沒有可兌換的裝備。</p>'}</div>`,
      [{ label: '關閉', primary: true, run: () => { open = false; } }]);
    const content = document.getElementById('npc-text'), body = content.closest('.ro-body');
    const buttons = [...content.querySelectorAll('[data-redeem]')];
    body.scrollTop = scroll;
    for (const tab of content.querySelectorAll('[data-tower-filter]')) {
      tab.onclick = () => {
        if (busy || filter === tab.dataset.towerFilter) return;
        filter = tab.dataset.towerFilter;
        render();
      };
    }
    for (const button of buttons) {
      button.onclick = async () => {
        if (busy || button.disabled) return;
        const position = body.scrollTop, id = Number(button.dataset.redeem);
        busy = true;
        for (const other of buttons) other.disabled = true;
        const result = await buy(id);
        busy = false;
        if (result.ok) sound();
        if (open && button.isConnected) render(id, result.message, position);
      };
    }
  }
  render();
}
