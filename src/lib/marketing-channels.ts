export const MARKETING_CHANNELS = [
  { id: "ga4", name: "Google Analytics 4", description: "Website visitors and engagement", metrics: [
    { key: "active_users", label: "Active users" },
    { key: "sessions", label: "Sessions" },
    { key: "page_views", label: "Page views" },
    { key: "key_events", label: "Key events" },
    { key: "engagement_rate", label: "Engagement rate", percent: true },
  ] },
  { id: "gbp", name: "Google Business Profile", description: "Local discovery and customer actions", metrics: [
    { key: "search_impressions", label: "Search impressions" },
    { key: "maps_impressions", label: "Maps impressions" },
    { key: "website_clicks", label: "Website clicks" },
    { key: "call_clicks", label: "Call clicks" },
    { key: "direction_requests", label: "Direction requests" },
  ] },
  { id: "instagram", name: "Instagram", description: "@visriva.co account performance", metrics: [
    { key: "followers", label: "Followers" },
    { key: "following", label: "Following" },
    { key: "media_count", label: "Published media" },
    { key: "reach", label: "Reach" },
    { key: "views", label: "Views" },
    { key: "interactions", label: "Interactions" },
  ] },
  { id: "facebook", name: "Facebook", description: "Visriva Page performance", metrics: [
    { key: "followers", label: "Followers" },
    { key: "page_likes", label: "Page likes" },
    { key: "views", label: "Views" },
    { key: "interactions", label: "Interactions" },
  ] },
  { id: "whatsapp", name: "WhatsApp Business", description: "Bot activity (daily message events)", metrics: [
    { key: "incoming_messages", label: "Incoming messages" },
    { key: "bot_replies", label: "Bot replies" },
    { key: "booking_enquiries", label: "Booking messages" },
    { key: "photo_requests", label: "Photo requests" },
    { key: "review_requests", label: "Review requests" },
    { key: "general_enquiries", label: "General messages" },
  ] },
] as const;

export type ChannelId = (typeof MARKETING_CHANNELS)[number]["id"];
export type ChannelSnapshot = { report_date: string; period_start: string | null; period_end: string | null; account_label: string; metrics: Record<string, number>; collected_at: string };
export type ChannelReport = { source: ChannelId; snapshots: ChannelSnapshot[]; unavailable?: boolean };
