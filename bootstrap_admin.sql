-- ============================================================================
-- MadeRoot Trusted Administrator Bootstrap Script
-- ============================================================================
-- SECURITY RULE: Never grant administrator privileges through public signup.
-- Run this SQL directly in the Supabase SQL Editor (authenticated as project owner)
-- AFTER the designated administrator has registered a regular account.
--
-- Replace 'admin@yourdomain.com' with the exact email of the verified user.

UPDATE public.profiles p
SET role = 'admin'
FROM auth.users u
WHERE p.id = u.id
  AND lower(u.email) = lower('admin@yourdomain.com');

-- Optional audit log entry recording the manual bootstrap
INSERT INTO public.audit_logs (actor_id, action, target_type, target_id, reason)
SELECT
  p.id,
  'admin_bootstrap',
  'profile',
  p.id,
  'Initial administrator role assigned via trusted SQL editor script.'
FROM public.profiles p
JOIN auth.users u ON u.id = p.id
WHERE lower(u.email) = lower('admin@yourdomain.com');
