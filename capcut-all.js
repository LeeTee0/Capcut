/**
 * CapCut v1.3.0
 * - Xoa content-encoding/content-length khi body bi da sua (chong giai nen sai)
 * - Tra nguyen ban byte-exact khi khong co thay doi
 * - Bo qua body qua lon
 */
const VERSION = '1.3.0';
const DEBUG = true;
const MAXLEN = 2500000;
const EXPIRE = 4092599349;

const RE_ACC = /\/(luckycat\/)?(commerce|user|privilege|subscription|vip|account)\//;
const RE_EFF = /\/(effect|template|filter|sticker)\/api\/v\d+\//;

const ACC_TRUE = ['is_vip','isVip','is_pro','isPro','is_premium','is_business','isBusiness','has_purchased','hasPurchased','is_subscribed','isSubscribed','vip_status','subscribed','is_paid'];
const ACC_TIME = ['end_time','endTime','expire_time','expireTime','expired_at','expiredAt','vip_end_time','valid_until'];
const EFF_BOOL = ['is_vip','isVip','is_business','isBusiness','require_vip','need_vip','vip_only','is_paid','is_charge','is_lock','locked','pay_required','need_purchase'];

let changed = 0;
const log = (...a) => { if (DEBUG) console.log('[capcut ' + VERSION + ']', ...a); };

function acc(n, d) {
  if (!n || typeof n !== 'object' || d > 9) return;
  if (Array.isArray(n)) { for (const i of n) acc(i, d + 1); return; }
  for (const k of Object.keys(n)) {
    const v = n[k];
    if (ACC_TRUE.includes(k)) {
      if (typeof v === 'boolean') { n[k] = true; changed++; }
      else if (typeof v === 'number') { n[k] = 1; changed++; }
    } else if (ACC_TIME.includes(k)) {
      if (typeof v === 'number') { n[k] = EXPIRE; changed++; }
      else if (typeof v === 'string') { n[k] = String(EXPIRE); changed++; }
    }
    if (v && typeof v === 'object') acc(v, d + 1);
  }
}

function eff(n, d) {
  if (!n || typeof n !== 'object' || d > 11) return;
  if (Array.isArray(n)) { for (const i of n) eff(i, d + 1); return; }
  for (const k of Object.keys(n)) {
    const v = n[k];
    if (k === 'extra') {
      if (typeof v === 'string' && v.trim().charAt(0) === '{') {
        try { const e = JSON.parse(v); eff(e, d + 1); n[k] = JSON.stringify(e); changed++; } catch (_) {}
      } else if (v && typeof v === 'object') eff(v, d + 1);
      continue;
    }
    if (EFF_BOOL.includes(k)) {
      if (v === true) { n[k] = false; changed++; }
      else if (typeof v === 'number' && v !== 0) { n[k] = 0; changed++; }
    }
    if (v && typeof v === 'object') eff(v, d + 1);
  }
}

function cleanHeaders(h) {
  const o = Object.assign({}, h || {});
  for (const k of Object.keys(o)) if (/^(content-encoding|content-length)$/i.test(k)) delete o[k];
  return o;
}

(function main() {
  const url = $request.url || '';
  const mode = RE_ACC.test(url) ? 'acc' : (RE_EFF.test(url) ? 'eff' : null);
  if (!mode) return $done({});

  const raw = $response.body;
  if (!raw) { log('empty', $response.status); return $done({}); }
  if (raw.length > MAXLEN) { log('too big, skip', raw.length); return $done({}); }

  const c = raw.trim().charAt(0);
  if (c !== '{' && c !== '[') { log('non-JSON'); return $done({}); }

  let obj;
  try { obj = JSON.parse(raw); } catch (e) { log('parse fail'); return $done({}); }

  changed = 0;
  if (mode === 'acc') {
    acc(obj, 0);
    const r = obj && (obj.data || obj.result || obj);
    if (r && typeof r === 'object' && !Array.isArray(r)) {
      r.is_vip = true; r.is_pro = true; r.vip_type = 1; r.end_time = EXPIRE; changed++;
    }
  } else {
    eff(obj, 0);
  }

  if (!changed) { log('no change', mode); return $done({}); }

  log('rewrote', mode, changed, url.slice(0, 80));
  $done({ body: JSON.stringify(obj), headers: cleanHeaders($response.headers) });
})();
