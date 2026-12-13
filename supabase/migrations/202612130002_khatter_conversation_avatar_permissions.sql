-- Allow authenticated dashboard members to change only the conversation avatar path.
grant update (avatar_path) on public.team_conversations to authenticated;
