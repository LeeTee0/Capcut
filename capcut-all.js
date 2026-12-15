/**
 * CapCut DIAGNOSTIC v1.2.0-diag — KHONG sua body, chi bao cao.
 * Dung de tim endpoint that va xac dinh loai payload.
 */
const VERSION = '1.2.0-diag';
const MODE = 'diag';   // 'diag' | 'patch'

const RE_ACC = /\/(luckycat\/)?(commerce|user|privilege|subscription|vip|member|account|payment|order)\//;
const RE_EFF = /\/effect\/api\/v\d+\//;

function notify(sub, body) { $notify('capcut ' + VERSION, sub, body); }

(function main() {
  const url = $request.url || '';
  const raw = $response.body || '';
  const ct = ($response.headers && ($response.headers['Content-Type'] || $response.headers['content-type'])) || '-';
  const st = $response.status;

  const isJsonish = /json/i.test(ct) || /^\s*[\[{]/.test(raw);
  if (!isJsonish) return $done({});

  const head = raw.replace(/\s+/g, ' ').slice(0, 100);
  const kind = RE_ACC.test(url) ? 'ACC' : (RE_EFF.test(url) ? 'EFF' : 'OTHER');

  notify('[' + kind + '] HTTP ' + st + ' ' + ct, url.slice(0, 110) + '\n---\n' + head);

  if (MODE === 'diag') return $done({});

  let obj;
  try { obj = JSON.parse(raw); } catch (e) { return $done({ body: raw }); }

  const strip = (h) => {
    const o = Object.assign({}, h || {});
    for (const k of Object.keys(o)) if (/^(content-encoding|content-length)$/i.test(k)) delete o[k];
    return o;
  };

  if (kind === 'ACC') {
    const root = obj && (obj.data || obj.result || obj.user || obj);
    if (root && typeof root === 'object' && !Array.isArray(root)) {
      root.is_vip = true; root.is_pro = true; root.vip_type = 1;
      root.has_purchased = true; root.end_time = 4092599349;
    }
  }
  return $done({ body: JSON.stringify(obj), headers: strip($response.headers) });
})();
