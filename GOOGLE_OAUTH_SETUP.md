# Google OAuth Setup Guide

Follow these steps to enable Google authentication in your Chef's Table app.

## Step 1: Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select or create a project
3. Navigate to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth client ID**
5. If prompted, configure the OAuth consent screen:
   - Choose **External** user type
   - Fill in app name, support email, developer contact
   - Add scopes: `email`, `profile`, `openid`
   - Add test users if needed (for testing)
6. Create OAuth client ID:
   - Application type: **Web application**
   - Name: `Chef's Table`
   - **Authorized JavaScript origins**:
     - `http://localhost:3000`
     - `https://ywpscxjbxuqwmowgmkls.supabase.co` (your Supabase project)
   - **Authorized redirect URIs**:
     - `https://ywpscxjbxuqwmowgmkls.supabase.co/auth/v1/callback`
7. Click **Create**
8. **Copy the Client ID and Client Secret** (you'll need these for Step 2)

## Step 2: Configure Google Provider in Supabase

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard/project/ywpscxjbxuqwmowgmkls)
2. Navigate to **Authentication** → **Providers**
3. Find **Google** in the list and click to configure
4. Enable Google provider
5. Enter your **Client ID** (from Step 1)
6. Enter your **Client Secret** (from Step 1)
7. Click **Save**

## Step 3: Configure Redirect URLs in Supabase

1. Still in Supabase Dashboard, go to **Authentication** → **URL Configuration**
2. Add to **Redirect URLs**:
   - `http://localhost:3000/api/auth/callback`
   - `http://localhost:3000/**` (for development)
   - Your production domain callback URL (when deployed)
3. Set **Site URL** to: `http://localhost:3000` (or your production URL)
4. Click **Save**

## Step 4: Test the Integration

1. Make sure your dev server is running: `npm run dev`
2. Navigate to `http://localhost:3000/login`
3. Click "Continue with Google"
4. You should be redirected to Google sign-in
5. After signing in, you should be redirected back to `/dashboard`

## Troubleshooting

- **"redirect_uri_mismatch"**: Make sure the redirect URI in Google Console matches exactly: `https://ywpscxjbxuqwmowgmkls.supabase.co/auth/v1/callback`
- **"Invalid client"**: Double-check your Client ID and Client Secret in Supabase
- **Callback not working**: Verify the redirect URL in Supabase matches: `http://localhost:3000/api/auth/callback`

## Production Deployment

When deploying to production:
1. Add your production domain to Google Console authorized origins
2. Add production callback URL to Supabase redirect URLs
3. Update Site URL in Supabase to your production domain

