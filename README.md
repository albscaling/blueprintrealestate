# BlueprintRealEstate

Modern SvelteKit real estate app skeleton.

## Admin area

The admin dashboard lives at `/admin` (client-rendered: `ssr = false`).

Access control:

- Only authenticated users with role `admin` in `app_metadata.role` (or `user_metadata.role`) may use it.
- Non-admin or unauthenticated users are redirected to `/login`.
- Successful login sends admins to `/admin`; others go to `/`.

Property creation:

- Form posts to an action that includes a hidden `access_token` from the active Supabase session.
- Server validates token via `supabase.auth.getUser(access_token)` and checks role before inserting.
- Expects a `properties` table with columns: `title`, `description`, `price` (numeric), `location`, `image_url` (text), `created_by` (uuid referencing `auth.users.id`).

Recommended RLS policy (conceptual): allow `insert` on `properties` if `auth.jwt().app_metadata.role = 'admin'`.

## Setting up environment variables

Create a `.env` file (copy from `.env.example`):

```bash
PUBLIC_SUPABASE_URL=https://your-project.supabase.co
PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Get these values from your Supabase project settings → API.

**IMPORTANT**: Never commit `.env` or expose `SUPABASE_SERVICE_ROLE_KEY` to the browser.

## Assigning admin role to users

The app requires users to have `role: 'admin'` in their `app_metadata` to access `/admin`.

### Option 1: Using the API endpoint (easiest for development)

After a user signs up, call the `/api/admin/set-role` endpoint:

```bash
# Using curl
curl -X POST http://localhost:5173/api/admin/set-role \
  -H "Content-Type: application/json" \
  -d '{"userId": "user-uuid-here", "role": "admin"}'

# Using PowerShell
$body = @{
    userId = "user-uuid-here"
    role = "admin"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5173/api/admin/set-role" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body
```

**Get the user ID**: After signup/login, check the browser console or Supabase Dashboard → Authentication → Users.

**PRODUCTION WARNING**: This endpoint should be protected! Add authentication middleware to ensure only authorized users can assign roles. Consider removing this endpoint in production and using Supabase Dashboard or Edge Functions instead.

### Option 2: Supabase Dashboard

1. Go to your Supabase project → Authentication → Users
2. Click on the user you want to make admin
3. Scroll to "User Metadata" or "App Metadata"
4. Add: `{"role": "admin"}`
5. Save

### Option 3: Supabase Edge Function (production recommended)

Create a secure Edge Function that validates the requester's identity before assigning roles.

## Next steps (optional)

- Protect the `/api/admin/set-role` endpoint with authentication
- Add edit/delete actions for properties
- Implement image upload to Supabase Storage
- Add pagination & optimistic UI updates
- Set up RLS policies on the `properties` table

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.
