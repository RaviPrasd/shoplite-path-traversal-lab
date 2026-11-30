# Deployment checklist

- [ ] Push repository to GitHub (public or private as appropriate).
- [ ] Create Railway service from repository; Root Directory `/backend`.
- [ ] Set Railway `SESSION_COOKIE_SECURE=true`.
- [ ] Set Railway `ALLOWED_ORIGINS` to the final Vercel origin.
- [ ] Generate Railway HTTPS domain.
- [ ] Verify `GET /health` returns 200.
- [ ] Create Vercel project; Root Directory `frontend`.
- [ ] Set Vercel `VITE_API_URL` to Railway HTTPS domain.
- [ ] Deploy Vercel.
- [ ] Update Railway `ALLOWED_ORIGINS` to exact Vercel origin and redeploy.
- [ ] Test B1 traversal returns 200 and dummy Bob invoice body.
- [ ] Test Alice B2 traversal returns 403.
- [ ] Test Alice's owned invoice returns 200; Bob's invoice as Alice returns 403.
- [ ] Do not remove the sandbox-root boundary or add real files/secrets.
