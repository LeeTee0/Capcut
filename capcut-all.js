/**
 * CapCut Pro Unlock — all-in-one v1.1.0
 * Mot file, mot dong rewrite. Tu phan nhanh theo URL:
 *   - account / commerce / user / privilege / subscription / vip  -> entitlement spoofing
 *   - effect / template / material / sticker / filter / font / music -> de-gate
 * Payload khong phai JSON (anh, asset) duoc bo qua ngay.
 *
 * Tuong thich: Shadowrocket / Surge / Stash / Loon / Quantumult X
 */
const VERSION = '1.1.0';
const DEBUG = false;
const EXPIRE = 4092599349; // 2099-12-31T23:49:09Z

const RE_ACCOUNT = /\/(luckycat\/)?(commerce|user|privilege|subscription|vip|member|account|payment|order)\//;
const RE_EFFECT = /\/(?:[a-z0-9-]+\/)*(effect|template|material|sticker|filter|font|music|text)\//;

const ACC_TRUE = [
  'is_vip', 'isVip', 'is_vip_user', 'isVipUser', 'is_pro', 'isPro', 'is_premium',
  'isPremium', 'is_business', 'isBusiness', 'has_purchased', 'hasPurchased',
  'is_subscribed', 'isSubscribed', 'vip_status', 'vipStatus', 'subscribed',
  'is_paid', 'isPaid', 'vip', 'pro', 'premium'
];
const ACC_FALSE = [
  'is_expired', 'isExpired', 'expired', 'vip_expired', 'is_trial', 'isTrial',
  'is_grace_period', 'need_pay', 'needPay', 'pay_required', 'payRequired'
];
const ACC_TIME = [
  'end_time', 'endTime', 'expire_time', 'expireTime', 'expired_at', 'expiredAt',
  'vip_end_time', 'vipEndTime', 'sub_end_time', 'subEndTime', 'valid_until',
  'validUntil', 'next_billing_time', 'start_time', 'startTime'
];
const ACC_TIER = [
  'vip_type', 'vipType', 'vip_level', 'vipLevel', 'plan_id', 'planId',
  'subscription_type', 'subscriptionType', 'product_id', 'productId', 'tier', 'level'
];
const ACC_STATUS = ['status', 'subscription_status', 'subscriptionStatus', 'sub_status'];

const EFF_BOOL = [
  'is_vip', 'isVip', 'is_business', 'isBusiness', 'require_vip', 'requireVip',
  'need_vip', 'needVip', 'vip_only', 'vipOnly', 'is_paid', 'isPaid', 'is_charge',
  'isCharge', 'is_lock', 'isLock', 'locked', 'lock', 'pay_required',
  'payRequired', 'is_pro', 'isPro', 'vip', 'pro', 'need_purchase', 'needPurchase'
];
const EFF_ZERO = [
  'vip_type', 'vipType', 'pay_type', 'payType', 'price', 'price_cent', 'priceCent',
  'origin_price', 'coin', 'coin_count', 'unlock_type', 'unlockType', 'charge_type',
  'chargeType', 'min_vip_type', 'require_level', 'purchase_type'
];

const log = (...a) => { if (DEBUG) console.log('[capcut ' + VERSION + ']', ...a); };

function patchAccount(node, depth) {
  if (!node || typeof node !== 'object' || depth > 9) return;
  if (Array.isArray(node)) { for (let i = 0; i < node.length; i++) patchAccount(node[i], depth + 1); return; }

  const keys = Object.keys(node);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i], v = node[k];

    if (ACC_TRUE.indexOf(k) !== -1) {
      if (typeof v === 'boolean') node[k] = true;
      else if (typeof v === 'number') node[k] = 1;
      else if (v === null) node[k] = true;
      else if (typeof v === 'string' && /^(0|1|true|false|free|none)$/i.test(v)) node[k] = '1';
    } else if (ACC_FALSE.indexOf(k) !== -1) {
      if (typeof v === 'boolean') node[k] = false;
      else if (typeof v === 'number') node[k] = 0;
    } else if (ACC_TIME.indexOf(k) !== -1) {
      if (typeof v === 'number') node[k] = EXPIRE;
      else if (typeof v === 'string') node[k] = String(EXPIRE);
    } else if (ACC_TIER.indexOf(k) !== -1) {
      if (typeof v === 'number') node[k] = Math.max(v, 1);
      else if (typeof v === 'string' && /^\d+$/.test(v)) node[k] = '1';
    } else if (ACC_STATUS.indexOf(k) !== -1) {
      if (typeof v === 'number') node[k] = Math.max(v, 1);
      else if (typeof v === 'string' && /^\d+$/.test(v)) node[k] = '1';
    }

    if (v && typeof v === 'object') patchAccount(v, depth + 1);
  }
}

function patchEffect(node, depth) {
  if (!node || typeof node !== 'object' || depth > 11) return;
  if (Array.isArray(node)) { for (let i = 0; i < node.length; i++) patchEffect(node[i], depth + 1); return; }

  const keys = Object.keys(node);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i], v = node[k];

    if (k === 'extra') {
      if (typeof v === 'string' && v.trim().charAt(0) === '{') {
        try { const e = JSON.parse(v); patchEffect(e, depth + 1); node[k] = JSON.stringify(e); } catch (_) {}
      } else if (v && typeof v === 'object') {
        patchEffect(v, depth + 1);
      }
      continue;
    }

    if (EFF_BOOL.indexOf(k) !== -1) {
      if (typeof v === 'boolean') node[k] = false;
      else if (typeof v === 'number') node[k] = 0;
      else if (v === null) node[k] = false;
    } else if (EFF_ZERO.indexOf(k) !== -1) {
      if (typeof v === 'number') node[k] = 0;
      else if (typeof v === 'string' && /^\d+(\.\d+)?$/.test(v)) node[k] = '0';
    }

    if (v && typeof v === 'object') patchEffect(v, depth + 1);
  }
}

function injectCanon(root) {
  if (!root || typeof root !== 'object' || Array.isArray(root)) return;
  const canon = {
    is_vip: true, is_pro: true, is_business: true, vip_type: 1, vip_level: 1,
    has_purchased: true, subscription_status: 1, status: 1,
    end_time: EXPIRE, expire_time: EXPIRE
  };
  for (const k in canon) if (!(k in root)) root[k] = canon[k];
}

(function main() {
  const url = $request.url || '';
  const mode = RE_ACCOUNT.test(url) ? 'account' : (RE_EFFECT.test(url) ? 'effect' : null);
  if (!mode) return $done({});

  const raw = $response.body;
  if (!raw) { log('empty body', $response.status, url); return $done({}); }

  const head = raw.trim().charAt(0);
  if (head !== '{' && head !== '[') { log('non-JSON', url); return $done({ body: raw }); }

  try {
    const obj = JSON.parse(raw);
    if (mode === 'account') {
      patchAccount(obj, 0);
      injectCanon(obj && (obj.data || obj.result || obj.user || obj));
    } else {
      patchEffect(obj, 0);
    }
    log('rewrote', mode, url);
    $done({ body: JSON.stringify(obj) });
  } catch (e) {
    log('parse fail', e && e.message);
    $done({ body: raw });
  }
})();
