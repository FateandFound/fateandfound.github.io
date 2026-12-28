-- Public visitors should only need to satisfy the published-content predicate.
-- Admin access to unpublished content remains covered by the separate admin policy.
DROP POLICY IF EXISTS "Public can read published founder story" ON public.founder_story;
CREATE POLICY "Public can read published founder story"
  ON public.founder_story
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

-- Email reporting was moved to the EmailJS workflow. This old hourly job
-- calls a function that is no longer deployed and produces a NULL URL error.
SELECT cron.unschedule(jobid)
FROM cron.job
WHERE jobname = 'fate-found-daily-email-report';
