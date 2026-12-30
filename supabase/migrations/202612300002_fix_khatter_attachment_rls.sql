-- Correct the Khatter attachment membership check.
-- The previous predicate compared m.conversation_id to itself, so it did not
-- verify that the message and attachment belonged to the same conversation.
drop policy if exists "Members add own Khatter attachments" on public.team_message_attachments;
create policy "Members add own Khatter attachments"
on public.team_message_attachments
for insert to authenticated
with check (
  uploaded_by = (select auth.uid())
  and can_access_team_conversation(conversation_id)
  and exists (
    select 1
    from public.team_messages m
    where m.id = team_message_attachments.message_id
      and m.conversation_id = team_message_attachments.conversation_id
      and m.sender_id = (select auth.uid())
  )
);
