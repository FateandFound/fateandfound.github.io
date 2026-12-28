-- Evaluate the caller identity once per statement rather than once per row.
DROP POLICY IF EXISTS "Workspace owners can manage shares" ON public.workspace_document_shares;
CREATE POLICY "Workspace owners can manage shares"
  ON public.workspace_document_shares
  FOR ALL
  TO authenticated
  USING (public.workspace_document_is_owned_by(document_id, (SELECT auth.uid())))
  WITH CHECK (
    created_by = (SELECT auth.uid())
    AND public.workspace_document_is_owned_by(document_id, (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Workspace shares visible to owner or recipient" ON public.workspace_document_shares;
CREATE POLICY "Workspace shares visible to owner or recipient"
  ON public.workspace_document_shares
  FOR SELECT
  TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR created_by = (SELECT auth.uid())
    OR public.workspace_document_is_owned_by(document_id, (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "Workspace documents can be created by owner" ON public.workspace_documents;
CREATE POLICY "Workspace documents can be created by owner"
  ON public.workspace_documents
  FOR INSERT
  TO authenticated
  WITH CHECK (
    owner_id = (SELECT auth.uid())
    AND (SELECT public.is_fate_found_admin())
  );

DROP POLICY IF EXISTS "Workspace documents can be deleted by owner" ON public.workspace_documents;
CREATE POLICY "Workspace documents can be deleted by owner"
  ON public.workspace_documents
  FOR DELETE
  TO authenticated
  USING (owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Workspace documents can be edited by owner or editors" ON public.workspace_documents;
CREATE POLICY "Workspace documents can be edited by owner or editors"
  ON public.workspace_documents
  FOR UPDATE
  TO authenticated
  USING (
    owner_id = (SELECT auth.uid())
    OR public.workspace_document_is_shared_with(id, (SELECT auth.uid()), 'edit')
  )
  WITH CHECK (
    owner_id = (SELECT auth.uid())
    OR public.workspace_document_is_shared_with(id, (SELECT auth.uid()), 'edit')
  );

DROP POLICY IF EXISTS "Workspace documents can be viewed by owner or shared users" ON public.workspace_documents;
CREATE POLICY "Workspace documents can be viewed by owner or shared users"
  ON public.workspace_documents
  FOR SELECT
  TO authenticated
  USING (
    owner_id = (SELECT auth.uid())
    OR public.workspace_document_is_shared_with(id, (SELECT auth.uid()), NULL)
  );
