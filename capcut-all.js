/**
 * CapCut Pro Unlock v1.4.0
 * MITM Response Tampering + Client-side Entitlement Spoofing
 *
 * Nguyen tac an toan:
 *  - Chi sua co boolean; khong dong toi enum vip_type/pay_type/unlock_type
 *  - Xoa Content-Encoding/Content-Length khi body bi sua (chong giai nen sai)
 *  - Tra nguyen ban byte-exact khi khong sua duoc gi
 *  - Bo qua response khong phai 200, khong phai JSON, hoac qua lon
 *  - Nhanh effect chi chay khi payload thuc su la danh sach
 *
 * Cờ: DIAG=true de bao URL/status/content-type qua notification.
 */
const VERSION = '1.4.0';
const DIAG = false;
const MAXLEN = 4000000;
const EXPIRE = 4092599349;

const RE_ACC = /\/(luckycat\/)?(commerce|user|privilege|subscription|vip|member|account|payment|order)\//;
const RE_EFF = /\/(effect|template|filter|sticker|font|text|music)\/api\/v\d+\//;

const ACC_TRUE = ['is_vip','isVip','is_vip_user','is_pro','isPro','is_premium','isPremium','is_business','isBusiness','has_purchased','hasPurchased','is_subscribed','isSubscribed','vip_status','vipStatus','subscribed','is_paid','isPaid'];
const ACC_FALSE = ['is_expired','isExpired','expired','vip_expired','is_trial','isTrial','need_pay','needPay','pay_required','payRequired'];
const ACC_TIME = ['end_time','endTime','expire_time','expireTime','expired_at','expiredAt','vip_end_time','vipEndTime','sub_end_time','valid_until','validUntil'];
const ACC_TIER = ['vip_type','vipType','vip_level','vipLevel','plan_id','planId','tier','level'];
const ACC_STAT = ['status','subscription_status','subscriptionStatus','sub_status'];

const EFF_BOOL = ['is_vip','isVip','is_business','isBusiness','require_vip','requireVip','need_vip','needVip','vip_only','vipOnly','is_paid','isPaid','is_charge','isCharge','is_lock','isLock','locked','lock','pay_required','payRequired','need_purchase','needPurchase'];

let changed = 0;
const log = (...a) => { if (DIAG) console.log('[capcut ' + VERSION + ']', ...a); };

function acc(n, d) {
  if (!n || typeof n !== 'object' || d > 9) return;
  if (Array.isArray(n)) { for (let i = 0; i < n.length; i++) acc(n[i], d + 1); return; }
  for (const k of Object.keys(n)) {
    const v = n[k];
    if (ACC_TRUE.includes(k)) {
      if (typeof v === 'boolean' && v !== true) { n[k] = true; changed++; }
      else if (typeof v === 'number' && v !== 1) { n[k] = 1; changed++; }
    } else if (ACC_FALSE.includes(k)) {
      if (typeof v === 'boolean' && v !== false) { n[k] = false; changed++; }
      else if (typeof v === 'number' && v !== 0) { n[k] = 0; changed++; }
    } else if (ACC_TIME.includes(k)) {
      if (typeof v === 'number' && v !== EXPIRE) { n[k] = EXPIRE; changed++; }
      else if (typeof v === 'string') { n[k] = String(EXPIRE); changed++; }
    } else if (ACC_TIER.includes(k)) {
      if (typeof v === 'number' && v < 1) { n[k] = 1; changed++; }
    } else if (ACC_STAT.includes(k)) {
      if (typeof v === 'number' && v < 1) { n[k] = 1; changed++; }
    }
    if (v && typeof v === 'object') acc(v, d + 1);
  }
}

function eff(n, d) {
  if (!n || typeof n !== 'object' || d > 11) return;
  if (Array.isArray(n)) { for (let i = 0; i < n.length; i++) eff(n[i], d + 1); return; }
  for (const k of Object.keys(n)) {
    const v = n[k];

    if (k === 'extra') {
      if (typeof v === 'string' && v.trim().charAt(0) === '{') {
        try {
          const e = JSON.parse(v);
          const before = changed;
          eff(e, d + 1);
          if (changed > before) n[k] = JSON.stringify(e);
        } catch (_) {}
      } else if (v && typeof v === 'object') {
        eff(v, d + 1);
      }
      continue;
    }

    if (EFF_BOOL.includes(k)) {
      if (v === true) { n[k] = false; changed++; }
      else if (typeof v === 'number' && v !== 0) { n[k] = 0; changed++; }
    }

    if (v && typeof v === 'object') eff(v, d + 1);
  }
}

function findList(obj) {
  const d = obj && obj.data;
  if (Array.isArray(d)) return d;
  if (d && typeof d === 'object') {
    for (const k of ['list','effects','effect_list','items','resources','filters','templates','data']) {
      if (Array.isArray(d[k])) return d[k];
    }
  }
  if (Array.isArray(obj && obj.result)) return obj.result;
  return null;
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
  const st = $response.status;

  if (DIAG) {
    const hdrs = $response.headers || {};
    const ct = hdrs['Content-Type'] || hdrs['content-type'] || '-';
    $notify('capcut ' + VERSION, mode.toUpperCase() + ' HTTP ' + st + ' ' + ct,
      url.slice(0, 100) + '\n---\n' + String(raw || '').replace(/\s+/g, ' ').slice(0, 80));
  }

  if (st !== 200) { log('status', st); return $done({}); }
  if (!raw) { log('empty'); return $done({}); }
  if (raw.length > MAXLEN) { log('too big', raw.length); return $done({}); }

  const c = raw.trim().charAt(0);
  if (c !== '{' && c !== '[') { log('non-JSON'); return $done({}); }

  let obj;
  try { obj = JSON.parse(raw); } catch (e) { log('parse fail'); return $done({}); }

  changed = 0;

  if (mode === 'acc') {
    acc(obj, 0);
    const r = obj && (obj.data || obj.result || obj);
    if (r && typeof r === 'object' && !Array.isArray(r)) {
      if (r.is_vip !== true) { r.is_vip = true; changed++; }
      if (r.is_pro !== true) { r.is_pro = true; changed++; }
      if (r.end_time !== EXPIRE) { r.end_time = EXPIRE; changed++; }
    }
  } else {
    if (!findList(obj)) { log('khong phai danh sach'); return $done({}); }
    eff(obj, 0);
  }

  if (!changed) { log('no change', mode); return $done({}); }

  log('rewrote', mode, changed, url.slice(0, 70));
  $done({ body: JSON.stringify(obj), headers: cleanHeaders($response.headers) });
})();
