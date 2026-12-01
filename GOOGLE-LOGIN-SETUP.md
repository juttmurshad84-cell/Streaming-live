# ArenaLive — Continue with Google (free)

This patch adds a **Continue with Google** button to `/login` and `/register`, while preserving the existing styling and email/password forms.

## 1. Upload to GitHub

Extract `ArenaLive-Google-Login-PATCH.zip` and drag the included `src` folder onto **GitHub → repository → Add file → Upload files**. Commit to `main`. The patch includes exactly these files:

- `src/components/GoogleAuthButton.tsx` (new)
- `src/app/login/page.tsx` (updated)
- `src/app/register/page.tsx` (updated)

Render should auto-deploy the new commit. No change to SQL migrations, SUPABASE_SERVICE_ROLE_KEY, or Node settings is required.

## 2. Enable Google in Supabase

1. Open **Supabase → ArenaLive project → Authentication → Sign In / Providers → Google**.
2. Configure a Google OAuth **Web application** in the [Google Auth Platform](https://console.cloud.google.com/auth/clients): set up the branding/consent screen (External for general public sign-ins) and create a web OAuth client.
3. In Google Cloud **Authorized JavaScript origins**, add your website origin, for example `https://YOUR-APP.onrender.com` (without a trailing slash). Under **Authorized redirect URIs**, paste the **Supabase callback URL shown under the Google provider configuration**, in the form `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`. This is **not** the Render `/auth/callback` URL.
4. Copy the Google Cloud **Client ID** and **Client Secret** into Supabase Google provider settings. Save and enable the provider. Never paste the secret into your GitHub repository or chat.
5. Under **Supabase → Authentication → URL Configuration**, set **Site URL** to your actual Render site, e.g. `https://YOUR-APP.onrender.com`. Under **Redirect URLs**, add `https://YOUR-APP.onrender.com/auth/callback**`. This allows the `?next=...` query parameter while keeping the redirect origin scoped to your site.
6. In Render → Environment, make sure `NEXT_PUBLIC_SITE_URL` equals your actual Render site URL and the two public Supabase variables remain configured. Changing any NEXT_PUBLIC_ variable requires **Save, rebuild, and deploy**.
7. If Google Cloud OAuth is still in **Testing** status, add the Gmail accounts that should test under **Audience → Test users**. For public use complete the Google app's publishing/verification requirements (if requested).

## 3. Test

- Open `/register` and click **Continue with Google**.
- Choose a Google account; Supabase returns through `/auth/callback`, then redirects to `/dashboard`.
- Verify the account appears under Supabase → Authentication → Users, and a corresponding record appears in `public.profiles`.
- Log out, then test **Continue with Google** on `/login`.

Google sign-in does not require the app's email confirmation message. The Google provider verifies the Google identity and Supabase creates a user/session. It does **not** automatically add Google-based broadcasting, Google Drive integration, or streaming services.

If the provider is disabled, Google sign-in shows an error (e.g. `Unsupported provider`) until enabled. The GitHub patch alone cannot configure your Google Cloud or Supabase accounts.

Docs: https://supabase.com/docs/guides/auth/social-sign-in/auth-google
