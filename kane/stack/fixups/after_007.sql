-- Local-only fixup, applied after 007: production replaced the legacy match-based
-- messages table (001) by hand before 008 recreated it with conversation_id.
DROP TABLE IF EXISTS public.messages CASCADE;
