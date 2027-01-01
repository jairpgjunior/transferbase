# PostHog plan (issue #21, feedback #43)

Region EU. Host https://eu.i.posthog.com. Disabled until
NEXT_PUBLIC_POSTHOG_ENABLED=true and NEXT_PUBLIC_POSTHOG_KEY set in Vercel
(Production + Preview). Project API key is public by design. Personal API
key for MCP/daily report stays server side, never in chat or repo.

## Connect steps for Jair
1. Create PostHog Cloud EU account and project transferbase.
2. Project settings. Copy Project API Key into Vercel env
   NEXT_PUBLIC_POSTHOG_KEY, set NEXT_PUBLIC_POSTHOG_ENABLED=true,
   NEXT_PUBLIC_POSTHOG_HOST=https://eu.i.posthog.com. Redeploy.
3. MCP. PostHog MCP server https://mcp.posthog.com/mcp with OAuth login
   in the MCP client, or personal API key with MCP Server preset stored
   in secure vault. No token in chat.
4. Verify Live events pageview after deploy.

## Events
pageview, signup_started/completed, site_created/published, route_created,
booking_started/completed, payment_started/completed, checkin_completed,
tracking_opened, feedback_submitted, client_error. Identify opaque user id
plus role operator/driver/traveller. No PII properties, sanitizer strips
email/phone/name/password/token/document keys. Autocapture off, replay
inputs masked until consent flow LGPD/GDPR.

## Dashboards and daily insights
Funnel landing to signup to site to booking. Trending usage, retention,
power users by bookings, patterns hour/route/device, errors new/recurring,
rage/dead clicks after autocapture consent decision. Daily report cron
reads PostHog API/MCP, posts summary pain points prioritized improvements
to Transferbase chat and issue. Feedback #43 survey widget after identify,
submissions triaged to GitHub issues, included in daily report.
