/**
 * CapCut Pro Unlock v1.6.0
 * Sua loi 1.5.0: chot chan findList chan luon response detail (payload object),
 * khien detail khong duoc sua -> sheet "Mo khoa 5.000d" van hien.
 * Nay nhan dien node item theo cap (id + field gia) thay vi doi hoi mang.
 * Bo sung map enum chuoi ("paid"/"vip" -> "free").
 */
const VERSION = '1.6.0';
const DIAG = false;
const MAXLEN = 4000000;
const EXPIRE = 4092599349;

const RE_ACC = /\/(luckycat\/)?(commerce|user|privilege|subscription|vip|member|account|payment|order|pay|price|product|sku)\//;
const RE_EFF = /\/(effect|template|filter|sticker|font|text|music)\/api\/v\d+\//;

const ACC_TRUE = ['is_vip','isVip','is_vip_user','is_pro','isPro','is_premium','isPremium','is_business','isBusiness','has_purchased','hasPurchased','is_subscribed','isSubscribed','vip_status','vipStatus','subscribed','is_paid','isPaid','is_free','isFree','is_limited_free','free'];
const ACC_FALSE = ['is_expired','isExpired','expired','vip_expired','is_trial','isTrial','need_pay','needPay','is_need_pay','pay_required','payRequired'];
const ACC_TIME = ['end_time','endTime','expire_time','expireTime','expired_at','expiredAt','vip_end_time','vipEndTime','sub_end_time','valid_until','validUntil'];
const ACC_TIER = ['vip_type','vipType','vip_level','vipLevel','plan_id','planId','tier','level'];
const ACC_STAT = ['status','subscription_status','subscriptionStatus','sub_status'];

const EFF_BOOL = ['is_vip','isVip','is_business','isBusiness','require_vip','requireVip','need_vip','needVip','vip_only','vipOnly','is_paid','isPaid','is_charge','isCharge','is_lock','isLock','locked','lock','pay_required','payRequired','need_purchase','needPurchase','need_pay','is_need_pay','is_free','free'];

const FREE_NUM = ['unlock_type','unlockType','pay_type','payType','charge_type','chargeType','purchase_type','purchaseType','price','price_cent','priceCent','price_cents','origin_price','originPrice','sale_price','discount_price','promo_price','coin','coin_count','coinCount','need_coin','needCoin','amount','amount_cent','sku_id','goods_id','iap_id'];

const STR_PAID = /^(paid|charge|charged|vip|vip_only|business|coin|purchase|buy|need_pay|pay|lock|locked)$/i;

let changed = 0;
const log = (...a) => { if (DIAG) console.log('[capcut ' + VERSION + ']', ...a); };

function zero(k, v, n) {
  if (typeof v === 'number' && v !== 0) { n[k] = 0; changed++; return; }
  if (typeof v === 'string') {
    if (/^\d+(\.\d+)?$/.test(v)) { if (parseFloat(v) !== 0) { n[k] = '0'; changed++; } return; }
    if (STR_PAID.test(v)) { n[k] = 'free'; changed++; }
  }
}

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
    } else if (FREE_NUM.includes(k)) {
      zero(k, v, n);
    }
    if (v && typeof v === 'object') acc(v, d + 1);
  }
}

function eff(n, d) {
  if (!n || typeof n !== 'object' || d > 12) return;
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
      else if (typeof v === 'string' && STR_PAID.test(v)) { n[k] = 'free'; changed++; }
    } else if (FREE_NUM.includes(k)) {
      zero(k, v, n);
    }

    if (v && typeof v === 'object') eff(v, d + 1);
  }
}

function findList(obj) {
  const d = obj && obj.data;
  if (Array.isArray(d)) return d;
  if (d && typeof d === 'object') {
    for (const k of ['list','effects','effect_list','items','resources','filters','templates','data','products','skus']) {
      if (Array.isArray(d[k])) return d[k];
    }
  }
  if (Array.isArray(obj && obj.result)) return obj.result;
  return null;
}

/** Nhan dien node item o bat ky do sau nao: co id VA co field gia/quyen */
function hasItemNode(n, d) {
  if (!n || typeof n !== 'object' || d > 5) return false;
  const ks = Object.keys(n);
  const idish = ks.some(k => /^(id|effect_id|effectId|template_id|templateId|resource_id|material_id|sticker_id|filter_id)$/.test(k));
  const payish = ks.some(k => /^(unlock_type|unlockType|price|price_cent|extra|need_purchase|is_paid|is_vip)$/.test(k));
  if (idish && payish) return true;
  for (const k of ks) {
    const v = n[k];
    if (v && typeof v === 'object' && hasItemNode(v, d + 1)) return true;
  }
  return false;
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
    const hd = $response.headers || {};
    $notify('capcut ' + VERSION, mode.toUpperCase() + ' ' + st + ' ' + (hd['Content-Type'] || hd['content-type'] || '-'),
      url.slice(0, 100) + '\n---\n' + String(raw || '').replace(/\s+/g, ' ').slice(0, 80));
  }

  if (st !== 200) return $done({});
  if (!raw) return $done({});
  if (raw.length > MAXLEN) { log('too big'); return $done({}); }

  const c = raw.trim().charAt(0);
  if (c !== '{' && c !== '[') return $done({});

  let obj;
  try { obj = JSON.parse(raw); } catch (e) { return $done({}); }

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
    const isList = !!findList(obj);
    if (!isList && !hasItemNode(obj, 0)) { log('khong phai item/list'); return $done({}); }
    eff(obj, 0);
  }

  if (!changed) { log('no change', mode); return $done({}); }

  log('rewrote', mode, changed, url.slice(0, 70));
  $done({ body: JSON.stringify(obj), headers: cleanHeaders($response.headers) });
})();
