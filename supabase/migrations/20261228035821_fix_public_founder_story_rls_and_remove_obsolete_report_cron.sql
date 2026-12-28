-- Public visitors should only need to satisfy the published-content predicate.
-- Admin access to unpublished content remains covered by the separate admin policy.
DROP POLICY IF EXISTS "Public can read published founder story" ON public.founder_story;
CREATE POLICY "Public can read published founder story"
  ON public.founder_story
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

-- Pause the hourly EmailJS report job until its missing Vault and Edge Function
-- secrets are configured and the daily-store-report function is deployed.
-- Leaving it active currently produces repeated NULL URL errors.
SELECT cron.unschedule(jobid)
FROM cron.job
WHERE jobname = 'fate-found-daily-email-report';
