export type InstagramPost = {
  permalink: string;
  imageUrl: string;
  alt: string;
};

const GRAPH = 'https://graph.facebook.com/v21.0';

function env(name: string) {
  return (typeof process !== 'undefined' ? process.env[name] : '')?.trim() || '';
}

export function metaInstagramConfigured() {
  return Boolean(env('META_IG_ACCESS_TOKEN') && env('META_IG_USER_ID'));
}

export function metaOAuthRedirectUri() {
  return (
    env('META_OAUTH_REDIRECT_URI') || 'https://zin-and-gin.netlify.app/api/meta/instagram/callback'
  );
}

export async function exchangeCodeForToken(code: string) {
  const clientId = env('META_APP_ID');
  const clientSecret = env('META_APP_SECRET');
  const redirectUri = metaOAuthRedirectUri();
  if (!clientId || !clientSecret) {
    throw new Error('Set META_APP_ID and META_APP_SECRET on the server (Netlify env), then try again.');
  }

  const url = new URL(`${GRAPH}/oauth/access_token`);
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('client_secret', clientSecret);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('code', code);

  const response = await fetch(url);
  const payload = (await response.json()) as { access_token?: string; error?: { message: string } };
  if (!response.ok || !payload.access_token) {
    throw new Error(payload.error?.message || `Token exchange failed (${response.status}).`);
  }
  return payload.access_token;
}

export async function extendUserAccessToken(shortToken: string) {
  const clientId = env('META_APP_ID');
  const clientSecret = env('META_APP_SECRET');
  if (!clientId || !clientSecret) return shortToken;

  const url = new URL(`${GRAPH}/oauth/access_token`);
  url.searchParams.set('grant_type', 'fb_exchange_token');
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('client_secret', clientSecret);
  url.searchParams.set('fb_exchange_token', shortToken);

  const response = await fetch(url);
  const payload = (await response.json()) as { access_token?: string };
  return payload.access_token || shortToken;
}

/** Best effort: find Instagram business account ID for the token. */
export async function discoverInstagramUserId(accessToken: string) {
  const preset = env('META_IG_USER_ID');
  if (preset) return preset;

  const accountsUrl = new URL(`${GRAPH}/me/accounts`);
  accountsUrl.searchParams.set('fields', 'name,instagram_business_account');
  accountsUrl.searchParams.set('access_token', accessToken);

  const accountsRes = await fetch(accountsUrl);
  const accountsJson = (await accountsRes.json()) as {
    data?: { name?: string; instagram_business_account?: { id: string } }[];
    error?: { message: string };
  };
  if (!accountsRes.ok) {
    throw new Error(accountsJson.error?.message || 'Could not list Facebook Pages for this token.');
  }

  for (const page of accountsJson.data || []) {
    const id = page.instagram_business_account?.id;
    if (id) return id;
  }
  throw new Error(
    'No Instagram business account found on your Pages. Link @zinandgin to a Facebook Page, then run Login again.',
  );
}

function pickImageUrl(item: Record<string, unknown>): string | null {
  const type = String(item.media_type || '');
  const direct = String(item.media_url || item.thumbnail_url || '');
  if (direct && (type === 'IMAGE' || type === 'VIDEO')) return direct;
  if (type === 'CAROUSEL_ALBUM') {
    const children = item.children as { data?: Record<string, unknown>[] } | undefined;
    for (const child of children?.data || []) {
      const url = pickImageUrl(child);
      if (url) return url;
    }
  }
  return direct || null;
}

export async function fetchInstagramPosts(limit = 6): Promise<InstagramPost[]> {
  const token = env('META_IG_ACCESS_TOKEN');
  const userId = env('META_IG_USER_ID');
  if (!token || !userId) return [];

  const mediaUrl = new URL(`${GRAPH}/${userId}/media`);
  mediaUrl.searchParams.set(
    'fields',
    'caption,media_type,media_url,permalink,thumbnail_url,children{media_type,media_url,thumbnail_url}',
  );
  mediaUrl.searchParams.set('limit', String(Math.min(limit, 12)));
  mediaUrl.searchParams.set('access_token', token);

  const response = await fetch(mediaUrl);
  const payload = (await response.json()) as {
    data?: Record<string, unknown>[];
    error?: { message: string };
  };
  if (!response.ok) {
    console.error('[instagram]', payload.error?.message || response.status);
    return [];
  }

  const posts: InstagramPost[] = [];
  for (const item of payload.data || []) {
    const imageUrl = pickImageUrl(item);
    const permalink = String(item.permalink || '');
    if (!imageUrl || !permalink) continue;
    const caption = String(item.caption || '').trim();
    posts.push({
      permalink,
      imageUrl,
      alt: caption ? caption.slice(0, 120) : 'Instagram post from Zin & Gin',
    });
    if (posts.length >= limit) break;
  }
  return posts;
}