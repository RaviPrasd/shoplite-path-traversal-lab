# ShopLite SAST Path Traversal Lab

A two-service training demo for the Checkmarx findings B1 and B2. It reproduces the important distinction from the supplied triage notes:

- **B1 — CONFIRMED:** unauthenticated `/public/invoice?file=` can traverse from the public fixture directory into the sibling private fixture directory.
- **B2 — NOT_EXPLOITABLE:** `/account/invoice?file=` is intercepted before controller dispatch and accepts only one exact filename present in an immutable per-user allowlist.

## Safety design for a public deployment

This is an intentionally vulnerable training application, but it is not allowed to read arbitrary Railway host files. The backend seeds dummy fixtures under `DEMO_DOCUMENT_ROOT` (default `/tmp/shoplite-demo-data`). `DocumentStore.open()` still uses the vulnerable `new File(baseDir + fileName)` construction and allows B1 to cross from `invoices/public` to `invoices/private`. A separate **lab-only sandbox-root boundary** prevents the resolved path from escaping the fixture root. Do not remove that boundary on a public deployment. The fixtures are fake text files, not real invoices or secrets.

The login is intentionally simple and uses fixed demo credentials. It is for this lab only, not production authentication. Do not add real customer data or secrets to the fixture directory.

## Local run

Requirements: Java 17+, Maven 3.9+, Node 20+.

Terminal 1:

```bash
cd backend
SESSION_COOKIE_SECURE=false SESSION_COOKIE_SAME_SITE=lax mvn spring-boot:run
```

Terminal 2:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend defaults to `http://localhost:8080`.

### Demo credentials

- `alice` / `alice-demo` — owns `INV-2024-001.pdf` and `INV-2024-003.pdf`
- `bob` / `bob-demo` — owns `INV-2024-002.pdf`

These credentials are public by design. Never reuse them anywhere else.

## Demonstration steps

1. Open **Interactive lab**.
2. Under B1, select `../private/INV-2024-002.pdf` and execute. Expected: **200**, with the seeded Bob invoice fixture in the response body. No login is required.
3. Under B2, sign in as Alice and select `../../etc/passwd`. Execute. Expected: **403**, `file not permitted`. The interceptor rejects it before `myInvoice()` and `DocumentStore.open()` run.
4. Under B2, try `INV-2024-001.pdf`. Expected: **200** because it is in Alice's allowlist.
5. Under B2, try `INV-2024-002.pdf`. Expected: **403** because it belongs to Bob.
6. Use the **Why the verdicts differ** and **Source code** tabs to explain the control flow.

## Deploy backend to Railway

1. Push this repository to a GitHub repository.
2. In Railway, create a new project → **Deploy from GitHub repo** and select this repository.
3. In the service settings, set **Root Directory** to `/backend`. Railway will build with `backend/Dockerfile`.
4. Add these variables:
   - `SESSION_COOKIE_SECURE=true`
   - `SESSION_COOKIE_SAME_SITE=none`
   - `ALLOWED_ORIGINS=https://YOUR-VERCEL-PROJECT.vercel.app`
   - Optional: `DEMO_DOCUMENT_ROOT=/tmp/shoplite-demo-data`
5. In Networking, generate a public domain.
6. Wait for deployment. Check `https://YOUR-RAILWAY-DOMAIN/health`; it should return JSON with `status: ok`.

If you use Vercel preview deployments, add the exact preview origin(s) to `ALLOWED_ORIGINS` as comma-separated values. Avoid broad CORS origins on a public deployment.

## Deploy frontend to Vercel

1. In Vercel, **Add New → Project**, import the same GitHub repository.
2. Set **Root Directory** to `frontend`.
3. Framework preset: **Vite**.
4. Add environment variable:
   - `VITE_API_URL=https://YOUR-RAILWAY-DOMAIN`
5. Deploy. Open the Vercel URL and run the B1 and B2 demonstrations.
6. Copy the final Vercel origin (scheme + hostname) into Railway's `ALLOWED_ORIGINS`, redeploy Railway, then reload the Vercel site.

The backend must be HTTPS so the browser can send its secure session cookie cross-origin. The frontend calls the backend with `credentials: include`.

## Troubleshooting

- **CORS error:** `ALLOWED_ORIGINS` must exactly match the Vercel origin, including `https://` and no trailing slash. Redeploy Railway after changing it.
- **B2 login seems to work but request is anonymous:** verify HTTPS on both services, `SESSION_COOKIE_SECURE=true`, and that the browser accepts third-party cookies. Some browser privacy settings block cross-site cookies. For a live session, test in a browser profile that permits cross-site cookies.
- **B1 returns 404:** verify the exact payload `../private/INV-2024-002.pdf` and inspect backend logs. The fixture is seeded at startup.
- **Railway build fails:** confirm Root Directory is `/backend` and the service detects `Dockerfile`.
- **Vercel build fails:** confirm Root Directory is `frontend`.

## Important interpretation note

The sandbox boundary is an extra deployment safety control that is not part of the original Checkmarx code excerpt. It confines the lab to fake fixture files while preserving the precise B1 demonstration: traversal outside the public invoice folder and into the private invoice folder. B2's exact-match immutable allowlist and pre-handler rejection are reproduced. This is a controlled training reproduction, not a claim that the public service exposes arbitrary host files.
