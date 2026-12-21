# BCA TRASH 🗑️

A premium dark BCA resource library built with Next.js, TypeScript, Tailwind CSS and Supabase.

## Included

- Public subject and resource browsing
- Exactly 20 editable subject slots
- Notes, Question Papers, Assignments and Other Materials per subject
- Global landing page and subject-level search
- PDF/browser preview via short-lived signed URLs
- Admin sign-in and dashboard
- Multiple-file uploads, rename subjects, delete resources
- Supabase Postgres metadata and private object storage
- Row Level Security (RLS) policies restricting mutations to `paulpristo2@gmail.com`

## Important access note

The app is designed for visitors to browse/search/preview, not to offer a download button. However, **no web app can guarantee that a visitor who can view a document cannot save, screenshot, print, or otherwise capture it**. For highly confidential documents, do not publish them in this public library.

The SQL allows visitors to read objects in the library bucket so that previews work. Mutations are restricted to the administrator. For stronger content protection, use a server-side document rendering/proxy service and accept that determined users can still capture displayed content.

## 1. Create Supabase project

1. Create a project at https://supabase.com.
2. In Authentication → Providers, enable Email.
3. Create/invite the administrator account with `paulpristo2@gmail.com`.
4. Use a strong password and verify the email.
5. In Authentication → URL Configuration, set your local and production site URLs.
6. Open SQL Editor and run all of `supabase/schema.sql`.

The database policy checks the authenticated JWT email against the exact administrator address. Do not create any other administrator role or share the admin login.

## 2. Configure local environment

Copy `.env.example` to `.env.local` and fill in your Supabase Project URL and anon/public key from Project Settings → API.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Never put a Supabase service-role key in browser code or commit secrets to Git.

## 3. Upload limits and storage

The starter SQL sets a 50 MiB per-file bucket limit. Adjust this in Supabase Storage settings and the bucket definition to a limit supported by your plan. Supabase plan quotas, maximum object sizes, bandwidth/egress and billing apply. No provider offers literally infinite storage.

For large uploads, implement Supabase TUS/resumable uploads and multipart/chunked transfer according to the current limits of your selected plan. The included basic uploader is intended for files within the configured limit.

## 4. Deploy

Recommended: deploy to Vercel.

1. Push this folder to a private GitHub repository.
2. Import the repository into Vercel.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as environment variables.
4. Set `NEXT_PUBLIC_SITE_URL` to your production URL.
5. Deploy.
6. Add the production URL to Supabase Auth → URL Configuration.

## 5. Before production use

- Run `npm run build`.
- Test visitor browsing in a signed-out/incognito browser.
- Test that a non-admin authenticated account cannot insert/update/delete database rows or upload storage objects.
- Test admin uploads, subject renames and deletes.
- Configure Supabase backups and usage alerts.
- Review allowed MIME types and file scanning. ZIP and office documents may contain unsafe content; download/open them cautiously.
- Configure custom domain and HTTPS through your hosting provider.

## Current scope / known limitations

- Public visitor search is implemented at the subject level; global search indexing/filter UI can be extended.
- PDF and browser-supported files preview through signed URLs. DOCX/PPTX/XLSX may download or display differently depending on the visitor's browser; production-grade previews require a document conversion/preview service.
- Admin dashboard storage figure is the sum of metadata file sizes, not a live provider billing/usage meter.
- The initial upload form supports multiple files, but each file is uploaded individually. Resumable upload is recommended for large files.
- The public site intentionally has no download button. Previewing is not DRM and cannot prevent copying.
