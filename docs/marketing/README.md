# Marketing Intelligence collectors

The admin route is /admin/marketing. Search Console remains in seo_reports; other reports use marketing_channel_reports. The dashboard does not expose public database reads, and it displays missing metrics as unavailable.

Import the three workflow JSON templates into n8n via the editor's Import JSON or paste JSON onto a blank canvas. Select the existing **Postgres account** in each Save to Visriva Supabase node. Credentials are deliberately excluded. Run manually, check the database row, set workflow timezone Asia/Kolkata, then publish only successful workflows. The stored windows overlap; do not sum across saved snapshots.

- **GA4:** use your numeric Visriva property ID in the Fetch source report URL. Select a Google Analytics OAuth2 API credential with the custom scope https://www.googleapis.com/auth/analytics.readonly. Enable Google Analytics Data API in the existing Google Cloud project. The website sends manual page views only after opt-in; configure the stream not to automatically send duplicate history-change page views or form/search events. Reports are 28 days ending yesterday.
- **Business Profile:** replace REPLACE_WITH_LOCATION_ID with the actual Business Profile API location ID (not a Maps Place ID). Select the Google Business Profile OAuth2 API credential. Google requires an approved/usable Business Profile Performance API project and the business.manage scope, which is broader than read-only; the workflow itself makes only GET requests. The 28-day period ends three days ago to allow for reporting delay.
- **Meta:** use a Bearer Auth credential containing a Page access token for Visriva's Facebook Page with appropriate read permissions. The workflow reads Facebook follower/like counts and the linked @visriva.co Instagram follower/media counts when available. It verifies the account name/username. It does not publish, message, change ads, or send posts. Reach, views and interaction metrics need additional approved Insights API calls; they remain unavailable until configured.

Never put client secrets, access tokens, or database passwords in workflow JSON or GitHub.
