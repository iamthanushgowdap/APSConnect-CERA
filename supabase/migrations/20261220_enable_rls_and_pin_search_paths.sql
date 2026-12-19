-- Migration: Enable RLS on all remaining public tables, fix admin RLS policies,
-- and pin search_path on flagged public functions.

ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fundraising_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timetables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- drafts (owner-only)
DROP POLICY IF EXISTS "drafts_owner_select" ON public.drafts;
DROP POLICY IF EXISTS "drafts_owner_insert" ON public.drafts;
DROP POLICY IF EXISTS "drafts_owner_update" ON public.drafts;
DROP POLICY IF EXISTS "drafts_owner_delete" ON public.drafts;

CREATE POLICY "drafts_owner_select" ON public.drafts
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "drafts_owner_insert" ON public.drafts
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "drafts_owner_update" ON public.drafts
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "drafts_owner_delete" ON public.drafts
  FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

-- group_members (self read, admin full access)
DROP POLICY IF EXISTS "group_members_self_select" ON public.group_members;
DROP POLICY IF EXISTS "group_members_admin_all" ON public.group_members;

CREATE POLICY "group_members_self_select" ON public.group_members
  FOR SELECT TO authenticated
  USING (user_id = (select auth.uid())::text);

CREATE POLICY "group_members_admin_all" ON public.group_members
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = (select auth.uid())::text AND up.role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = (select auth.uid())::text AND up.role = 'admin'
  ));

-- site_settings (public read, admin write)
DROP POLICY IF EXISTS "site_settings_public_read" ON public.site_settings;
DROP POLICY IF EXISTS "site_settings_admin_all" ON public.site_settings;

CREATE POLICY "site_settings_public_read" ON public.site_settings
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "site_settings_admin_all" ON public.site_settings
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = (select auth.uid())::text AND up.role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = (select auth.uid())::text AND up.role = 'admin'
  ));

-- Fix admin/staff policies using user_profiles.role instead of auth.jwt() ->> 'role'
DROP POLICY IF EXISTS "Allow admin branch management" ON public.branches;
CREATE POLICY "branches_admin_manage" ON public.branches
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = (select auth.uid())::text AND up.role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = (select auth.uid())::text AND up.role = 'admin'
  ));

DROP POLICY IF EXISTS "Admin full access to groups" ON public.groups;
CREATE POLICY "groups_admin_manage" ON public.groups
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = (select auth.uid())::text AND up.role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = (select auth.uid())::text AND up.role = 'admin'
  ));

DROP POLICY IF EXISTS "subjects_admin_manage" ON public.subjects;
CREATE POLICY "subjects_admin_manage" ON public.subjects
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = (select auth.uid())::text AND up.role IN ('admin', 'faculty')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = (select auth.uid())::text AND up.role IN ('admin', 'faculty')
  ));

DROP POLICY IF EXISTS "timetables_staff_manage" ON public.timetables;
CREATE POLICY "timetables_staff_manage" ON public.timetables
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = (select auth.uid())::text AND up.role IN ('admin', 'faculty')
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = (select auth.uid())::text AND up.role IN ('admin', 'faculty')
  ));

-- Pin search_path on flagged functions
DO $$
DECLARE
  fn RECORD;
BEGIN
  FOR fn IN
    SELECT n.nspname, p.proname, pg_get_function_identity_arguments(p.oid) AS args
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname IN (
        'update_attendance_records_updated_at',
        'update_fundraising_campaigns_updated_at',
        'update_user_profiles_updated_at',
        'set_updated_at',
        'get_prefix',
        'get_prefixes',
        'get_size_by_bucket',
        'update_campaign_amount',
        'update_updated_at_column'
      )
  LOOP
    EXECUTE format('ALTER FUNCTION %I.%I(%s) SET search_path = public, pg_temp', fn.nspname, fn.proname, fn.args);
  END LOOP;
END
$$;
