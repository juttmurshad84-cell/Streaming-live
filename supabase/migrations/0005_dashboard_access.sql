-- ArenaLive dashboard and streamer onboarding access repair.
-- Safe to run more than once. Uses existing Row Level Security policies.
-- This intentionally does not enable general anonymous access to private user data.
-- Apply AFTER the existing schema migrations (0001-0003).

GRANT USAGE ON SCHEMA public TO authenticated;

-- Pages and dashboard statistics read these tables as the signed-in user.
-- RLS still restricts each user's private data and their own recordings.
GRANT SELECT ON TABLE
  public.profiles,
  public.profile_private,
  public.sports_categories,
  public.competitions,
  public.teams,
  public.matches,
  public.streams,
  public.videos,
  public.stream_recordings,
  public.follows,
  public.favorites,
  public.match_reminders,
  public.user_blocks,
  public.notifications
TO authenticated;

-- Viewer -> streamer is a SECURITY DEFINER function with server-side rights checking.
REVOKE EXECUTE ON FUNCTION public.become_streamer() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.become_streamer() TO authenticated;

-- Dashboard settings and channel profile: only these non-privileged columns.
GRANT UPDATE (display_name, bio, avatar_url, banner_url, favorite_sports)
  ON public.profiles TO authenticated;
GRANT UPDATE (notification_prefs) ON public.profile_private TO authenticated;

-- Stream management is limited by stream ownership RLS and the
-- existing protect_stream_columns trigger for system-managed fields.
GRANT INSERT, DELETE ON public.streams TO authenticated;
GRANT UPDATE (
  sport_id, match_id, title, description, thumbnail_url, thumbnail_alt,
  thumbnail_focus_x, thumbnail_focus_y, source_type, playback_ref, language,
  visibility, is_published, chat_enabled, chat_slow_mode_seconds, scheduled_start
) ON public.streams TO authenticated;

-- Recordings and video assets remain service-role-managed for insertion/deletion.
-- Follows and notifications: owner-only RLS stays in effect.
GRANT INSERT, DELETE ON public.follows, public.favorites, public.match_reminders TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.user_blocks TO authenticated;
GRANT UPDATE (read_at) ON public.notifications TO authenticated;
GRANT DELETE ON public.notifications TO authenticated;

-- Do not expose private profile data to unauthenticated visitors.
REVOKE ALL ON public.profile_private FROM anon;
REVOKE ALL ON public.stream_recordings FROM anon;
REVOKE ALL ON public.notifications FROM anon;

-- Verify permissions without returning any private user information.
SELECT
  has_table_privilege('authenticated', 'public.stream_recordings', 'SELECT') AS recordings_read,
  has_table_privilege('authenticated', 'public.notifications', 'SELECT') AS notifications_read,
  has_table_privilege('authenticated', 'public.follows', 'SELECT') AS followers_read,
  has_function_privilege('authenticated', 'public.become_streamer()', 'EXECUTE') AS streamer_activation;
