# Local AHS data

From the repository root, run `npm run db:start`. The native Supabase stack is scoped to this checkout and branch. Run `npm run db:migrate` after pulling migrations and `npm run db:types` after changing the schema. The server reads loopback connection settings from the CLI. Keep this stack limited to fictional projects.

## Verify the intake

With `npm run dev` running on port 4318, run `npm run test:intake`. The check submits one designer referral twice at the same time. It verifies that the saved row keeps the original answers, that both staff alerts exist once and that a signed photo upload can be retrieved privately. It removes its own generated fixture and file.

## Data flow

- The inquiry RPC stores normalized answers, the source, a server-generated upload grant and the initial simulated alerts in one transaction. A replay with different answers returns a conflict and leaves the original inquiry intact.
- File reservations go through the server and expire for new upload requests two hours after inquiry creation. Attachments use a private bucket and opaque object paths. A signed file transfer goes directly to Storage. Retrying a video in the same tab resumes from the last confirmed offset. Reloading clears the file selection.
- Storage metadata must match the reserved size and type before a file is shown. Authenticated staff can open a ten-minute link. A signed link grants access to its holder until it expires.
- Staff updates check `updated_at` to prevent a stale screen from overwriting another update. The database advances this timestamp on every change.
- Stopping the stack retains data. There is no automatic deletion schedule in development. Confirm retention, production authentication, file inspection, access policies and permitted file types before enabling uploads for real customers.
