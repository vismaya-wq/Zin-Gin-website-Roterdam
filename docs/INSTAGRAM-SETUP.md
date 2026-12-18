# Instagram on the homepage (Meta)

The homepage **Behind the Zins** section loads live posts from Meta when configured. Until then it shows fallback photos.

## Netlify environment variables

| Key | When |
|-----|------|
| `META_APP_ID` | Before using Login URL (App settings → Basic) |
| `META_APP_SECRET` | Same |
| `META_OAUTH_REDIRECT_URI` | Optional; default `https://zin-and-gin.netlify.app/api/meta/instagram/callback` |
| `META_IG_USER_ID` | After successful Login URL flow |
| `META_IG_ACCESS_TOKEN` | After successful Login URL flow |

## Connect Instagram (one time)

1. In Meta app → **Use cases** → **Manage messaging & content on Instagram** → **API setup with Unified login**.
2. Register redirect URL (must match exactly):  
   `https://zin-and-gin.netlify.app/api/meta/instagram/callback`
3. Add `META_APP_ID` and `META_APP_SECRET` on Netlify → **deploy**.
4. Open Meta’s **Login URL** → sign in → choose Zin & Gin Page + Instagram.
5. You land on the callback page with **token** and **Instagram user ID** → copy into Netlify → **deploy again**.
6. Test: `https://zin-and-gin.netlify.app/api/instagram` should return `{ "configured": true, "posts": [...] }`.

Custom domain later: you can keep this Netlify callback URL; no need to change unless you want to.

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Callback 404 | Deploy latest code; path is `/api/meta/instagram/callback` |
| Redirect URI mismatch | Meta URL must match `META_OAUTH_REDIRECT_URI` character-for-character |
| Empty posts | Check token not expired; reconnect via Login URL |
| Fallback images only | `META_IG_*` not set or deploy after adding them |