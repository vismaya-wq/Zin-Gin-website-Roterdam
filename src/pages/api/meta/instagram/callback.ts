export const prerender = false;

import type { APIRoute } from 'astro';
import {
  discoverInstagramUserId,
  exchangeCodeForToken,
  extendUserAccessToken,
  metaOAuthRedirectUri,
} from '../../../../server/meta-instagram';

function html(body: string, status = 200) {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width"/><title>Zin & Gin — Instagram connected</title><style>
      body{font-family:system-ui,sans-serif;max-width:40rem;margin:2rem auto;padding:0 1rem;line-height:1.5;color:#064c4f}
      code,pre{background:#f4f1ea;padding:.2rem .4rem;border-radius:4px;font-size:.9rem}
      pre{overflow:auto;padding:1rem}
      .ok{color:#2d6a4f}.err{color:#9b2226}
    </style></head><body>${body}</body></html>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8' } },
  );
}

export const GET: APIRoute = async ({ url }) => {
  const oauthError = url.searchParams.get('error_description') || url.searchParams.get('error');
  if (oauthError) {
    return html(`<p class="err"><strong>Meta login cancelled or failed.</strong> ${oauthError}</p>`, 400);
  }

  const code = url.searchParams.get('code');
  if (!code) {
    return html(`
      <h1>Instagram setup</h1>
      <p>Open the <strong>Login URL</strong> from your Meta app (API setup with Unified login), not this page directly.</p>
      <p>Redirect registered: <code>${metaOAuthRedirectUri()}</code></p>
    `);
  }

  try {
    const shortToken = await exchangeCodeForToken(code);
    const accessToken = await extendUserAccessToken(shortToken);
    const igUserId = await discoverInstagramUserId(accessToken);

    return html(`
      <h1 class="ok">Instagram connected</h1>
      <p>Copy these into <strong>Netlify → Environment variables</strong>, then redeploy. Do not commit them to Git.</p>
      <p><strong>META_IG_USER_ID</strong></p>
      <pre>${igUserId}</pre>
      <p><strong>META_IG_ACCESS_TOKEN</strong></p>
      <pre>${accessToken}</pre>
      <p>Also ensure <code>META_APP_ID</code> and <code>META_APP_SECRET</code> are set (for future token refresh).</p>
      <p>After deploy, open <a href="/api/instagram">/api/instagram</a> to verify posts load.</p>
    `);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return html(`<p class="err"><strong>Setup failed.</strong> ${message}</p><p>Check redirect URL matches exactly: <code>${metaOAuthRedirectUri()}</code></p>`, 500);
  }
};