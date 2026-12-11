# App return notifications

Both static builds share the same signup flow. The browser sends the email and
page language from the visit’s modal to `POST /api/app-return-notification` on its own domain. The
Cloudflare Worker and Yandex Function forward the request to Google Apps Script.
A visitor sees confirmation after Apps Script acknowledges the write or finds
the address already in the sheet.

## Connect the private Google Sheet

1. Set up a private Google spreadsheet with a tab named `Notifications`.
   Put `Created at`, `Email` and `Language` in cells A1:C1. Give access only
   to the people handling the notification.
2. Open **Extensions → Apps Script** from that spreadsheet and copy in
   [Code.gs](../serverless/app-return-google-sheets/Code.gs).
3. In the Apps Script project settings, add `SPREADSHEET_ID` (the value between
   `/d/` and `/edit` in the sheet URL) and `INGEST_TOKEN` (generate a random
   token, for example with `openssl rand -hex 32`).
4. Deploy the script as a web app. Use **Execute as me**, access **Anyone**, and
   authorize Sheets access. Copy the deployed URL ending in `/exec`.
   The spreadsheet stays private. The script accepts writes with the server token.
5. The host runtimes each need the same secret `APP_RETURN_SHEETS_CONFIG`.
   Its JSON value has this shape.

   ```json
   {"url":"https://script.google.com/macros/s/DEPLOYMENT_ID/exec","token":"INGEST_TOKEN"}
   ```

   On Cloudflare, use `npx wrangler secret put APP_RETURN_SHEETS_CONFIG` for the
   `zero-balance-site` Worker. On Yandex, store the JSON in a Lockbox secret
   under the key `config`. Grant the existing `zerobalance-ru-agent-router`
   service account `lockbox.payloadViewer` on that secret. Give the existing
   Yandex deployment lane `APP_RETURN_LOCKBOX_SECRET_ID` and
   `APP_RETURN_LOCKBOX_VERSION_ID` with the IDs of that secret and its version.

After deploying through the existing lanes, submit a test address from each
domain and confirm that it appears in the sheet. Resubmit one of the addresses
and confirm that it still has only one row. Delete the test rows.

When the app returns, change `APP_RETURN_ACTIVE` to `false` in
[app-return.cjs](../serverless/yandex-agent-router/function/app-return.cjs) and redeploy both sites.
This restores install links and closes the signup route. Remove the Cloudflare
`secrets.required` entry if retiring the Cloudflare secret, and disable the Apps
Script deployment. Use the sheet for the requested one-time announcement, then
clear the addresses after sending.
