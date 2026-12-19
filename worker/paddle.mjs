import {bodyText, fail, id, objectFields, validWebhook} from './security.mjs';

const liveCatalog = {
  report: {priceId:'pri_01m9x0c201yxd7gmsq38eshz35', cents:'100', interval:null},
  monthly: {priceId:'pri_01m9x0amqw4znw3b730ys9rsnm', cents:'200', interval:'month'},
  yearly: {priceId:'pri_01m9x0b4xg2yvm9w90aq9ae60w', cents:'1900', interval:'year'},
};

const production = 'https://knowyourmind.ai';

function settings(env) {
  const mode = env.PADDLE_ENVIRONMENT ?? 'live';
  if (mode === 'live' && env.APP_ORIGIN === production && env.PADDLE_WEBHOOK_SECRET) {
    return {mode, catalog:liveCatalog, secret:env.PADDLE_WEBHOOK_SECRET};
  }
  // Test credentials belong to a separate Worker with a test Clerk instance and D1.
  if (mode !== 'sandbox' || !/^https:\/\/[a-z0-9.-]+$/.test(env.APP_ORIGIN) ||
      [production,'https://www.knowyourmind.ai'].includes(env.APP_ORIGIN) ||
      !env.CLERK_PUBLISHABLE_KEY?.startsWith('pk_test_') || env.PADDLE_WEBHOOK_SECRET ||
      !env.PADDLE_SANDBOX_WEBHOOK_SECRET || !/^test_[a-zA-Z0-9_-]+$/.test(env.PADDLE_SANDBOX_CLIENT_TOKEN)) return null;
  const used = new Set(Object.values(liveCatalog).map(p=>p.priceId));
  const catalog = {};
  for (const [key,plan] of Object.entries(liveCatalog)) {
    const priceId = env['PADDLE_SANDBOX_PRICE_'+key.toUpperCase()];
    if (!/^pri_[a-z0-9]{26}$/.test(priceId) || used.has(priceId)) return null;
    used.add(priceId);
    catalog[key] = {...plan,priceId};
  }
  return {mode,catalog,secret:env.PADDLE_SANDBOX_WEBHOOK_SECRET};
}

export function paddleConfig(env) {
  const config = settings(env);
  if (!config || env.PADDLE_CHECKOUT_ENABLED !== 'true') return {enabled:false};
  if (config.mode==='live' && env.PADDLE_LAUNCH_TEST_ONLY==='true') {
    return {enabled:false,launchTest:true,environment:'live',origin:production};
  }
  return {enabled:true,environment:config.mode,origin:env.APP_ORIGIN,
    ...(config.mode==='sandbox' ? {clientToken:env.PADDLE_SANDBOX_CLIENT_TOKEN} : {})};
}

// One receipt query per bounded page. List badges are hints only. Opening and
// exporting a report always run this same check again for the signed-in owner.
async function grants(env, userId, ids, now) {
  const config = settings(env);
  if (!config) return null;
  const prices = Object.values(config.catalog).map(p=>p.priceId);
  const matches = ids.length ? ids.map(()=>'?').join(',') : 'NULL';
  const {results} = await env.DB.prepare(`SELECT c.plan, c.report_id AS reportId, r.period_end AS validUntil
    FROM paddle_checkouts c JOIN paddle_receipts r ON r.checkout_id=c.id
    LEFT JOIN paddle_subscription_state s ON s.subscription_id=r.subscription_id
    LEFT JOIN paddle_reversals a ON a.transaction_id=r.transaction_id
    WHERE c.user_id=? AND r.price_id IN (?,?,?) AND a.transaction_id IS NULL AND
      ((c.plan='report' AND c.report_id IN (${matches})) OR
       (c.plan IN ('monthly','yearly') AND s.status='active' AND r.period_start<=? AND r.period_end>?))
    ORDER BY r.period_end DESC`).bind(userId,...prices,...ids,now,now).all();
  return results;
}

export async function paddleAccess(env, userId, reportId, now) {
  const rows = await grants(env,userId,reportId?[reportId]:[],now) || [];
  const row = rows.find(r=>r.plan==='report') || rows[0];
  return row ? {active:true,plan:row.plan,validUntil:row.validUntil} : {active:false};
}

export async function reportAccessPage(env,userId,rows,now) {
  const receipts=await grants(env,userId,rows.map(row=>row.id),now);
  if(!receipts)return {reports:rows};
  const subscription=receipts.some(r=>r.plan!=='report');
  const owned=new Set(receipts.filter(r=>r.plan==='report').map(r=>r.reportId));
  return {subscription,reports:rows.map(row=>({...row,
    access:owned.has(row.id)?'purchased':subscription?'subscription':'locked'
  }))};
}

// New private tests must never switch off normal checkout for other accounts.
// Only an operator-verified Clerk subject belongs in the private Worker binding.
export function privateReportTester(env,userId) {
  return env.PADDLE_REPORT_TEST_ENABLED==='true' && env.PADDLE_LAUNCH_TEST_ONLY!=='true' &&
    settings(env)?.mode==='live' && env.PADDLE_CHECKOUT_ENABLED==='true' &&
    /^user_[a-zA-Z0-9]+$/.test(userId) && userId===env.PADDLE_REPORT_TEST_USER_ID;
}

export function reportTestDiscount(env,userId) {
  if(settings(env)?.mode!=='live'||env.PADDLE_CHECKOUT_ENABLED!=='true')return null;
  const launch=env.PADDLE_LAUNCH_TEST_ONLY==='true';
  if(!launch && !privateReportTester(env,userId))return null;
  const owner=launch?env.PADDLE_LAUNCH_USER_ID:env.PADDLE_REPORT_TEST_USER_ID;
  const discount=launch?env.PADDLE_LAUNCH_DISCOUNT_ID:env.PADDLE_REPORT_TEST_DISCOUNT_ID;
  return /^user_[a-zA-Z0-9]+$/.test(owner)&&userId===owner&&/^dsc_[a-z0-9]{26}$/.test(discount)?discount:null;
}

export async function paddleCheckout(env, userId, input, now) {
  const config = settings(env);
  if (env.PADDLE_CHECKOUT_ENABLED !== 'true' || !config) fail(503,'checkout_not_enabled');
  const {catalog} = config;
  objectFields(input,['plan','reportId','testReport']);
  const {plan, reportId} = input;
  if (typeof plan !== 'string' || !Object.hasOwn(catalog,plan)) fail(400,'invalid_plan');
  const privateTest = config.mode==='live' && env.PADDLE_LAUNCH_TEST_ONLY==='true';
  const testDiscount=plan==='report'?reportTestDiscount(env,userId):null;
  if (privateTest&&!testDiscount) fail(403,'launch_test_only');
  // A stale tester page must never fall back to creating a paid checkout.
  if (plan==='report' && privateReportTester(env,userId) && !testDiscount) fail(503,'report_test_unavailable');
  if (input.testReport!==undefined && (input.testReport!==true||!testDiscount)) fail(403,'report_test_unavailable');
  if (!privateTest&&testDiscount&&!input.testReport) fail(409,'confirm_report_test');
  if (plan === 'report') {
    if (!id(reportId) || !await env.DB.prepare('SELECT id FROM assessments WHERE user_id=? AND id=?')
      .bind(userId,reportId).first()) fail(404,'report_not_found');
  } else if (reportId !== undefined) fail(400,'unexpected_report');
  if ((await paddleAccess(env,userId,reportId,now)).active) fail(409,'already_purchased');
  const checkoutId = crypto.randomUUID();
  await env.DB.prepare('INSERT INTO paddle_checkouts(id,user_id,report_id,plan,created_at,test_discount_id) VALUES (?,?,?,?,?,?)')
    .bind(checkoutId,userId,reportId||null,plan,now,testDiscount).run();
  return {items:[{priceId:catalog[plan].priceId,quantity:1}],customData:{checkout_id:checkoutId},
    ...(testDiscount ? {discountId:testDiscount} : {})};
}

async function signedEvent(request, secret, now) {
  if (!secret) fail(503,'paddle_webhook_not_configured');
  const fields = (request.headers.get('Paddle-Signature') || '').split(';').map(s=>s.trim());
  const stamps = fields.filter(s=>s.startsWith('ts='));
  const ts = stamps[0]?.slice(3);
  const signatures = fields.filter(s=>s.startsWith('h1='));
  if (stamps.length!==1 || !/^\d{10}$/.test(ts) || Math.abs(now-Number(ts))>5 ||
      !signatures.length || signatures.length>4) fail(401,'invalid_signature');
  const raw = await bodyText(request,262144);
  for (const signature of signatures) {
    if (await validWebhook(ts+':'+raw,signature.slice(3),secret)) {
      try { return JSON.parse(raw); } catch { fail(400,'invalid_json'); }
    }
  }
  fail(401,'invalid_signature');
}

const transactionId = value => /^txn_[a-z0-9]{26}$/.test(value);
const subscriptionId = value => /^sub_[a-z0-9]{26}$/.test(value);
const seconds = value => Math.floor(Date.parse(value)/1000);

// Paddle keeps the catalog price in USD and calculates the local amount on
// the signed transaction. Compare paise with the full INR line, never USD cents.
function isFullInrPayment(data, plan) {
  const {totals,line_items:lines}=data.details ?? {};
  const line=Array.isArray(lines) && lines.length===1 && lines[0];
  return totals?.currency_code==='INR' && /^[1-9]\d*$/.test(totals.grand_total) &&
    totals.total===totals.grand_total && totals.discount==='0' && totals.credit==='0' &&
    line?.price_id===plan.priceId && line.quantity===1 && !line.proration &&
    line.totals?.total===totals.total && line.totals.discount==='0';
}

async function recordReceipt(env, data, eventId, occurred, catalog) {
  const db=env.DB;
  const checkoutId = data.custom_data?.checkout_id;
  if (!id(checkoutId)) return;
  const order = await db.prepare('SELECT plan,user_id,report_id,test_discount_id FROM paddle_checkouts WHERE id=?').bind(checkoutId).first();
  if (!order) return;
  const plan = catalog[order.plan];
  const item = Array.isArray(data.items) && data.items.length===1 && data.items[0];
  const price = item?.price;
  const totals = data.details?.totals;
  const total = totals?.grand_total;
  // Paddle may remove included tax before applying the percentage discount.
  // Require the exact owner-only discount and no amount due before or after credits.

  const discount=order.test_discount_id;
  const zeroReceipt=catalog===liveCatalog && order.plan==='report' && order.report_id &&
    discount && discount===reportTestDiscount(env,order.user_id) && data.discount_id===discount &&
    data.currency_code==='USD' && (totals?.credit??'0')==='0' &&
    Array.isArray(data.payments) && !data.payments.some(p=>p.status==='captured' && p.amount!=='0') &&
    total==='0' && totals.total==='0' && /^[1-9][0-9]*$/.test(totals.discount) &&
    Number(totals.discount)<=Number(plan.cents) && totals.discount===totals.subtotal;
  const fullPrice=data.currency_code==='USD'
    ? /^\d+$/.test(total) && Number(total)>=Number(plan.cents)
    : data.currency_code==='INR' && isFullInrPayment(data,plan);
  const captured=fullPrice &&
    Array.isArray(data.payments) && data.payments.some(p=>p.status==='captured' && p.amount===total);
  if (!transactionId(data.id) || data.status!=='completed' ||
      price?.id!==plan.priceId || item.quantity!==1 || price.unit_price?.amount!==plan.cents ||
      price.unit_price.currency_code!=='USD' || !(captured || zeroReceipt)) return;
  let start=null, end=null;
  if (plan.interval) {
    if (!subscriptionId(data.subscription_id) || price.billing_cycle?.interval!==plan.interval ||
        price.billing_cycle.frequency!==1) return;
    start=seconds(data.billing_period?.starts_at);
    end=seconds(data.billing_period?.ends_at);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end<=start) return;
  } else if (data.subscription_id || price.billing_cycle) return;
  await db.prepare(`INSERT INTO paddle_receipts
    (transaction_id,event_id,checkout_id,subscription_id,price_id,paid_at,period_start,period_end)
    VALUES (?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING`)
    .bind(data.id,eventId,checkoutId,data.subscription_id||null,price.id,occurred,start,end).run();
}

export async function paddleWebhook(request, env, now) {
  const config = settings(env);
  const event = await signedEvent(request,config?.secret,now);
  const {event_id:eventId,event_type:type,occurred_at,data} = event || {};
  const occurred=Date.parse(occurred_at);
  if (!/^evt_[a-z0-9]{26}$/.test(eventId) || !data || !Number.isFinite(occurred)) fail(400,'invalid_event');
  const db=env.DB;
  if (type==='transaction.completed') {
    await recordReceipt(env,data,eventId,occurred,config.catalog);
  } else if (['subscription.created','subscription.updated','subscription.canceled','subscription.paused',
    'subscription.resumed','subscription.past_due','subscription.activated'].includes(type) && subscriptionId(data.id)) {
    // A scheduled cancellation remains active until Paddle reports cancellation.
    const status=type==='subscription.canceled' ? 'canceled' : data.status;
    if (!['active','canceled','paused','past_due','trialing'].includes(status)) fail(400,'invalid_subscription');
    await db.prepare(`INSERT INTO paddle_subscription_state(subscription_id,event_id,status,changed_at)
      VALUES (?,?,?,?) ON CONFLICT(subscription_id) DO UPDATE SET
      event_id=excluded.event_id,status=excluded.status,changed_at=excluded.changed_at
      WHERE excluded.changed_at>changed_at OR (excluded.changed_at=changed_at AND excluded.status='canceled')`)
      .bind(data.id,eventId,status,occurred).run();
  } else if (['adjustment.created','adjustment.updated'].includes(type) && transactionId(data.transaction_id) &&
      data.status==='approved' && (data.action==='chargeback' || (data.action==='refund' && data.type==='full'))) {
    // A reversal can arrive before the original payment. Never re-grant on replay.
    await db.prepare(`INSERT INTO paddle_reversals(transaction_id,event_id,reason,reversed_at)
      VALUES (?,?,?,?) ON CONFLICT DO NOTHING`).bind(data.transaction_id,eventId,data.action,occurred).run();
  }
  return {received:true};
}
