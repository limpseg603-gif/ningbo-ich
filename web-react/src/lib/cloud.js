import { createWorkBuddyCloud } from '@tencent-ai/workbuddy-cloud-sdk';

const config = {
  endpoint: 'https://ningbo-feiyi.app.workbuddy.host',
  oauthRelayBaseUrl: 'https://www.workbuddy.cn/v2/as/genie-baas/oauth',
  publishableKey: 'wbpk_wHJNhsD794Lg30rI1qZ8OK_KsDG9YAnYqQfL97YZ792suw7z5MYeYPE'
};

let client = null;

function getCloud() {
  if (!client) {
    client = createWorkBuddyCloud({
      endpoint: config.endpoint,
      oauthRelayBaseUrl: config.oauthRelayBaseUrl,
      publishableKey: config.publishableKey
    });
  }
  return client;
}

export async function fetchTreasures() {
  const { data, error } = await getCloud()
    .database
    .from('heritage_treasures')
    .select('craft, name, tag, era, place, note, description, grad, motif')
    .order('sort_order', { ascending: true });

  if (error) throw error;
  if (!Array.isArray(data) || data.length === 0) return [];

  return data.map((r) => ({
    craft: r.craft,
    name: r.name,
    tag: r.tag,
    era: r.era,
    place: r.place,
    note: r.note,
    desc: r.description,
    grad: r.grad,
    motif: r.motif
  }));
}

export async function fetchDistricts() {
  const { data, error } = await getCloud()
    .database
    .from('heritage_districts')
    .select('district_key, name, seal, description, items')
    .order('sort_order', { ascending: true });

  if (error) throw error;
  if (!Array.isArray(data) || data.length === 0) return [];

  return data.map((r) => ({
    key: r.district_key,
    name: r.name,
    seal: r.seal,
    desc: r.description,
    items: Array.isArray(r.items) ? r.items : []
  }));
}
