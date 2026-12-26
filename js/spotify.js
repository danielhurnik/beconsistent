// Spotify přes Authorization Code + PKCE – funguje čistě v prohlížeči, bez serveru.
// Potřebuješ jen Client ID z https://developer.spotify.com/dashboard
// a do aplikace přidat Redirect URI = adresa této appky (zobrazí se v Nastavení).

const TOKEN_KEY = 'bc_spotify';
const VERIFIER_KEY = 'bc_spotify_verifier';
const SCOPES = [
  'user-read-recently-played',
  'user-read-currently-playing',
  'user-read-playback-state',
  'playlist-modify-private',
  'playlist-modify-public',
].join(' ');

export function redirectUri() {
  return location.origin + location.pathname;
}

function tokens() {
  try { return JSON.parse(localStorage.getItem(TOKEN_KEY)) || null; } catch { return null; }
}
function saveTokens(t) { localStorage.setItem(TOKEN_KEY, JSON.stringify(t)); }

export function isConnected() { return !!tokens()?.refresh_token; }
export function disconnect() { localStorage.removeItem(TOKEN_KEY); }

function b64url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function login(clientId) {
  const rnd = crypto.getRandomValues(new Uint8Array(48));
  const verifier = b64url(rnd);
  const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  localStorage.setItem(VERIFIER_KEY, verifier);
  const p = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    scope: SCOPES,
    redirect_uri: redirectUri(),
    code_challenge_method: 'S256',
    code_challenge: challenge,
    state: 'bc',
  });
  location.href = `https://accounts.spotify.com/authorize?${p}`;
}

// Zavolej při startu appky – zpracuje návrat z přihlášení.
export async function handleCallback(clientId) {
  const q = new URLSearchParams(location.search);
  if (q.get('state') !== 'bc') return null;
  const code = q.get('code');
  const err = q.get('error');
  history.replaceState(null, '', redirectUri() + location.hash);
  if (err) return { error: err };
  if (!code) return null;
  const verifier = localStorage.getItem(VERIFIER_KEY);
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri(),
      client_id: clientId,
      code_verifier: verifier,
    }),
  });
  const data = await res.json();
  if (!res.ok) return { error: data.error_description || data.error || 'token error' };
  saveTokens({ ...data, expires_at: Date.now() + data.expires_in * 1000 - 60000 });
  localStorage.removeItem(VERIFIER_KEY);
  return { ok: true };
}

async function accessToken(clientId) {
  const t = tokens();
  if (!t) throw new Error('Spotify není připojené');
  if (Date.now() < t.expires_at) return t.access_token;
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: t.refresh_token, client_id: clientId }),
  });
  const data = await res.json();
  if (!res.ok) {
    if (data.error === 'invalid_grant') disconnect();
    throw new Error(data.error_description || data.error || 'refresh error');
  }
  saveTokens({
    ...t,
    ...data,
    refresh_token: data.refresh_token || t.refresh_token,
    expires_at: Date.now() + data.expires_in * 1000 - 60000,
  });
  return data.access_token;
}

async function api(clientId, path, opts = {}) {
  const tok = await accessToken(clientId);
  const res = await fetch(`https://api.spotify.com/v1${path}`, {
    ...opts,
    headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json', ...(opts.headers || {}) },
  });
  if (res.status === 204) return null;
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const e = new Error(data?.error?.message || `HTTP ${res.status}`);
    e.status = res.status;
    throw e;
  }
  return data;
}

function slimTrack(t) {
  if (!t) return null;
  return {
    id: t.id,
    uri: t.uri,
    name: t.name,
    artists: (t.artists || []).map((a) => a.name).join(', '),
    image: t.album?.images?.slice(-1)[0]?.url || '',
    url: t.external_urls?.spotify || '',
  };
}

export async function me(clientId) {
  return api(clientId, '/me');
}

export async function nowPlaying(clientId) {
  const d = await api(clientId, '/me/player/currently-playing');
  if (!d || !d.item || d.currently_playing_type !== 'track') return null;
  return { ...slimTrack(d.item), isPlaying: d.is_playing };
}

// Skladby přehrané mezi `fromMs` a `toMs` (Spotify vrací max 50 posledních).
export async function playedBetween(clientId, fromMs, toMs) {
  const d = await api(clientId, `/me/player/recently-played?limit=50&after=${Math.floor(fromMs)}`);
  return (d?.items || [])
    .filter((it) => {
      const t = Date.parse(it.played_at);
      return t >= fromMs && t <= toMs + 10 * 60000;
    })
    .map((it) => ({ ...slimTrack(it.track), playedAt: it.played_at }))
    .reverse();
}

export async function createPlaylist(clientId, name, description, uris) {
  let pl;
  const body = JSON.stringify({ name, description, public: false });
  try {
    pl = await api(clientId, '/me/playlists', { method: 'POST', body });
  } catch (e) {
    const user = await me(clientId);
    pl = await api(clientId, `/users/${encodeURIComponent(user.id)}/playlists`, { method: 'POST', body });
  }
  for (let i = 0; i < uris.length; i += 100) {
    const chunk = JSON.stringify({ uris: uris.slice(i, i + 100) });
    try {
      await api(clientId, `/playlists/${pl.id}/items`, { method: 'POST', body: chunk });
    } catch (e) {
      await api(clientId, `/playlists/${pl.id}/tracks`, { method: 'POST', body: chunk });
    }
  }
  return pl;
}
