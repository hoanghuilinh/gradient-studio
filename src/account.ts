// Plan stub. Replace getPlan/setPlan with your real auth and billing.
// For now the plan lives in localStorage, and ?plan=free or ?plan=pro in the
// URL switches it, which is handy for testing both experiences.

export type Plan = 'free' | 'pro';
const KEY = 'gs-plan';

export function getPlan(): Plan {
  const q = new URLSearchParams(location.search).get('plan');
  if (q === 'free' || q === 'pro') {
    localStorage.setItem(KEY, q);
    return q;
  }
  return localStorage.getItem(KEY) === 'pro' ? 'pro' : 'free';
}

export function setPlan(p: Plan) {
  localStorage.setItem(KEY, p);
}
