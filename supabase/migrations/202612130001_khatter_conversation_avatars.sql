-- Persistent profile photos for each Khatter conversation.
alter table public.team_conversations
  add column if not exists avatar_path text;

drop policy if exists "Conversation members can update conversation details" on public.team_conversations;
create policy "Conversation members can update conversation details"
on public.team_conversations
for update to authenticated
using (
  created_by = (select auth.uid())
  or public.can_access_team_conversation(id)
)
with check (
  created_by = (select auth.uid())
  or public.can_access_team_conversation(id)
);

-- Conversation photos reuse the private team-avatars bucket. Files are stored
-- under the uploader's own folder so the existing storage policies remain valid.
