import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { SavedPlace } from './data';

interface Atlas { id: string; name: string }
interface Config { url: string; key: string }
const configKey = 'vmeste-supabase';
const bundled = {
  url: import.meta.env.VITE_SUPABASE_URL ?? 'https://zxvbabfqkdlpfqcnxvxp.supabase.co',
  key: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_5BbGDYlyxd0DVxZwxfl7FQ_BY7evVif',
};
function validConfig(url: string, key: string) {
  return /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) && /^sb_publishable_[\w-]+$/.test(key);
}
let config: Config | undefined;
try {
  const saved = JSON.parse(localStorage.getItem(configKey) ?? 'null') as Config | null;
  if (saved && validConfig(saved.url, saved.key)) config = saved;
  else if (validConfig(bundled.url ?? '', bundled.key ?? '')) config = bundled;
} catch {}
let client: SupabaseClient | undefined;
let selected = sessionStorage.getItem('vmeste-active-atlas') ?? '';

function api() {
  if (!config) throw new Error('Сначала подключите проект Supabase.');
  return client ??= createClient(config.url, config.key, {
    auth: { detectSessionInUrl: false, persistSession: true, autoRefreshToken: true },
  });
}

export const shared = {
  get configured() { return Boolean(config); },
  get selected() { return selected; },
  select(id: string) {
    selected = id;
    sessionStorage.setItem('vmeste-active-atlas', id);
  },
  configure(url: string, key: string) {
    url = url.trim().replace(/\/$/, '');
    key = key.trim();
    if (!validConfig(url, key)) throw new Error('Нужны адрес *.supabase.co и ключ sb_publishable_…');
    localStorage.setItem(configKey, JSON.stringify({ url, key }));
    config = { url, key };
  },
  async email() {
    const { data } = await api().auth.getSession();
    return data.session?.user.email ?? '';
  },
  async requestCode(email: string) {
    const { error } = await api().auth.signInWithOtp({ email });
    if (error) throw error;
  },
  async verify(email: string, token: string) {
    const { error } = await api().auth.verifyOtp({ email, token, type: 'email' });
    if (error) throw error;
  },
  async logout() {
    const { error } = await api().auth.signOut({ scope: 'local' });
    if (error) throw error;
    shared.select('');
  },
  async atlases() {
    const { data, error } = await api().from('atlases').select('id,name').order('name');
    if (error) throw error;
    return data as Atlas[];
  },
  async create(name: string) {
    const { data, error } = await api().rpc('create_atlas', { atlas_name: name });
    if (error) throw error;
    shared.select(data);
  },
  async invite(atlas: string, email: string) {
    const { data, error } = await api().rpc('invite_to_atlas', { target_atlas: atlas, invite_email: email });
    if (error) throw error;
    return String(data);
  },
  async join(token: string) {
    const { data, error } = await api().rpc('join_atlas', { invite_token: token });
    if (error) throw error;
    shared.select(data);
  },
  async places(atlas: string) {
    const places: SavedPlace[] = [];
    const size = 20;
    for (let offset = 0; ; offset += size) {
      const { data, error } = await api().from('atlas_places').select('id,title,location,note,photo')
        .eq('atlas_id', atlas).order('id').range(offset, offset + size - 1);
      if (error) throw error;
      places.push(...data);
      if (data.length < size) return places.reverse();
    }
  },
  async save(atlas: string, place: SavedPlace, edit = false) {
    const table = api().from('atlas_places');
    const values = { ...place, updated_at: new Date().toISOString() };
    const { data, error } = edit
      ? await table.update(values).eq('atlas_id', atlas).eq('id', place.id).select('id')
      : await table.upsert({ ...values, atlas_id: atlas }, { onConflict: 'atlas_id,id' }).select('id');
    if (error) throw error;
    if (!data.length) throw new Error('Место было удалено или доступ к атласу закрыт.');
  },
  async remove(atlas: string, id: string) {
    const { error } = await api().from('atlas_places').delete().eq('atlas_id', atlas).eq('id', id);
    if (error) throw error;
  },
};
