/**
 * CapCut Pro Unlock — all-in-one v1.1.1
 * Sua so voi 1.1.0:
 *  - Pattern hep: chi effect metadata + account, khong dung asset/detail/config
 *  - SAFE_MODE: chi lat co boolean, khong dung toi enum vip_type/pay_type/unlock_type
 *  - Giu nguyen kieu du lieu, khong ep so thanh chuoi
 *  - Chi patch khi payload thuc su la danh sach effect hop le
 */
const VERSION = '1.1.1';
const DEBUG = true;          // dat false khi da chay on
const SAFE_MODE = true;      // true: chi dung co boolean + extra
const EXPIRE = 4092599349;

const RE_ACCOUNT = /\/(luckycat\/)?(commerce|user|privilege|subscription|vip|member|account|payment|order)\//;
const RE_EFFECT  = /\/effect\/api\/v\d+\//;

const ACC_TRUE  = ['is_vip','isVip','is_vip_user','is_pro','isPro','is_premium','isPremium','is_business','isBusiness','has_purchased','hasPurchased','is_subscribed','isSubscribed','vip_status','vipStatus','subscribed','is_paid','isPaid'];
const ACC_FALSE = ['is_expired','isExpired','expired','vip_expired','is_trial','isTrial','need_pay','needPay','pay_required','payRequired'];
const ACC_TIME  = ['end_time','endTime','expire_time','expireTime','expired_at','expiredAt','vip_end_time','sub_end_time','valid_until','validUntil'];
const ACC_TIER  = ['vip_type','vipType','vip_level','vipLevel','plan_id','planId','tier','level'];
const ACC_STAT  = ['status','subscription_status','subscriptionStatus','sub_status'];

const EFF_BOOL = ['is_vip','isVip','is_business','isBusiness','require_vip','requireVip','need_vip','needVip','vip_only','vipOnly','is_paid','isPaid','is_charge','isCharge','is_lock','isLock','locked','lock','pay_required','payRequired','need_purchase','needPurchase'];
const EFF_NUM  = ['vip_type','vipType','pay_type','payType','price','price_cent','coin','unlock_type','unlockType','charge_type'];

const log = (...a) => { if (DEBUG) console.log('[capcut ' + VERSION + ']', ...a); };

function accPatch(n, d) {
  if (!n || typeof n !== 'object' || d > 9) return;
  if (Array.isArray(n)) { for (let i = 0; i < n.length; i++) accPatch(n[i], d + 1); return; }
  for (const k of Object.keys(n)) {
    const v = n[k];
    if (ACC_TRUE.indexOf(k) !== -1) {
      if (typeof v === 'boolean') n[k] = true;
      else if (typeof v === 'number') n[k] = 1;
      else if (v === null) n[k] = true;
    } else if (ACC_FALSE.indexOf(k) !== -1) {
      if (typeof v === 'boolean') n[k] = false;
      else if (typeof v === 'number') n[k] = 0;
    } else if (ACC_TIME.indexOf(k) !== -1) {
      if (typeof v === 'number') n[k] = EXPIRE;
      else if (typeof v === 'string') n[k] = String(EXPIRE);
    } else if (ACC_TIER.indexOf(k) !== -1) {
      if (typeof v === 'number') n[k] = Math.max(v, 1);
    } else if (ACC_STAT.indexOf(k) !== -1) {
      if (typeof v === 'number') n[k] = Math.max(v, 1);
    }
    if (v && typeof v === 'object') accPatch(v, d + 1);
  }
}

function effPatch(n, d) {
  if (!n || typeof n !== 'object' || d > 11) return;
  if (Array.isArray(n)) { for (let i = 0; i < n.length; i++) effPatch(n[i], d + 1); return; }
  for (const k of Object.keys(n)) {
    const v = n[k];

    if (k === 'extra') {
      if (typeof v === 'string' && v.trim().charAt(0) === '{') {
        try { const e = JSON.parse(v); effPatch(e, d + 1); n[k] = JSON.stringify(e); } catch (_) {}
      } else if (v && typeof v === 'object') {
        effPatch(v, d + 1);
      }
      continue;
    }

    if (EFF_BOOL.indexOf(k) !== -1) {
      if (typeof v === 'boolean') n[k] = false;
      else if (typeof v === 'number') n[k] = 0;
      else if (v === null) n[k] = false;
    } else if (!SAFE_MODE && EFF_NUM.indexOf(k) !== -1) {
      if (typeof v === 'number') n[k] = 0;
    }

    if (v && typeof v === 'object') effPatch(v, d + 1);
  }
}

/** Tim mang item thuc su trong payload, tra ve null neu khong phai danh sach */
function findList(obj) {
  const d = obj && obj.data;
  if (Array.isArray(d)) return d;
  if (d && typeof d === 'object') {
    for (const k of ['list','effects','effect_list','items','resources','data','filters']) {
      if (Array.isArray(d[k])) return d[k];
    }
  }
  if (Array.isArray(obj && obj.result)) return obj.result;
  return null;
}

(function main() {
  const url = $request.url || '';
  const mode = RE_ACCOUNT.test(url) ? 'account' : (RE_EFFECT.test(url) ? 'effect' : null);
  if (!mode) return $done({});

  const raw = $response.body;
  if (!raw) { log('empty', $response.status, url); return $done({}); }

  const h = raw.trim().charAt(0);
  if (h !== '{' && h !== '[') { log('non-JSON', url); return $done({ body: raw }); }

  let obj;
  try { obj = JSON.parse(raw); } catch (e) { log('parse fail', url); return $done({ body: raw }); }

  if (mode === 'account') {
    accPatch(obj, 0);
    const root = obj && (obj.data || obj.result || obj.user || obj);
    if (root && typeof root === 'object' && !Array.isArray(root)) {
      root.is_vip = true; root.is_pro = true; root.vip_type = 1;
      root.has_purchased = true; root.end_time = EXPIRE; root.expire_time = EXPIRE;
    }
    log('OK account', url);
    return $done({ body: JSON.stringify(obj) });
  }

  const list = findList(obj);
  if (!list) { log('effect: khong phai danh sach, bo qua', url); return $done({ body: raw }); }

  effPatch(obj, 0);
  log('OK effect, ' + list.length + ' item', url);
  $done({ body: JSON.stringify(obj) });
})();
