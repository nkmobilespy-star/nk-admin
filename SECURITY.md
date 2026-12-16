# NK Admin security setup

## Environment

Copy `.env.example` to `.env.local` for local development. `.env.local` is excluded by Git. Configure the same `NEXT_PUBLIC_FIREBASE_*` variables in the Vercel project before deploying.

These `NEXT_PUBLIC_` Firebase web configuration values are included in the browser bundle by design. Do not put Firebase service account keys, private keys, or other server credentials in these variables. Protect Firebase data with restrictive Firestore and Storage rules and API key restrictions.

## Admin access

NK Admin accepts Firebase Authentication accounts whose ID token has the custom claim `role: "admin"`. Set that claim only from a trusted environment using the Firebase Admin SDK, for example:

```js
await admin.auth().setCustomUserClaims(userId, { role: 'admin' });
```

Never set admin claims from browser code. Confirm that Firestore rules also require the admin claim for Admin operations.

## Shared Firebase rules

The workspace-level `firebase/firestore.rules` currently contains unconditional `|| true` access clauses for shared collections. This allows unauthenticated reads and writes and must be replaced with role- and app-appropriate rules before treating the Firebase backend as secure. The rules are shared with StoreHub and NK Go, so tighten them as a coordinated change and verify those apps' authentication before deployment.
