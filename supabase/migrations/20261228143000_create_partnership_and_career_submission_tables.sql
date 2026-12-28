CREATE TABLE IF NOT EXISTS public.partnership_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_name TEXT NOT NULL CHECK (length(trim(organization_name)) BETWEEN 2 AND 180),
  contact_person TEXT NOT NULL CHECK (length(trim(contact_person)) BETWEEN 2 AND 120),
  email TEXT NOT NULL CHECK (length(trim(email)) BETWEEN 5 AND 254),
  phone TEXT NOT NULL CHECK (length(trim(phone)) BETWEEN 5 AND 30),
  location TEXT NOT NULL CHECK (length(trim(location)) BETWEEN 2 AND 160),
  partnership_type TEXT NOT NULL CHECK (partnership_type IN ('school','educational-institution','corporate','ngo','tech-platform','content-provider','other')),
  organization_description TEXT NOT NULL CHECK (length(trim(organization_description)) BETWEEN 10 AND 4000),
  website TEXT CHECK (website IS NULL OR length(website) <= 500),
  proposal TEXT CHECK (proposal IS NULL OR length(proposal) <= 5000),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','reviewing','contacted','accepted','declined','archived')),
  admin_notes TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS partnership_inquiries_created_at_idx ON public.partnership_inquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS partnership_inquiries_status_idx ON public.partnership_inquiries(status, created_at DESC);
ALTER TABLE public.partnership_inquiries ENABLE ROW LEVEL SECURITY;
GRANT INSERT ON public.partnership_inquiries TO anon, authenticated;
GRANT SELECT, UPDATE ON public.partnership_inquiries TO authenticated;
DROP POLICY IF EXISTS "Anyone can submit a partnership inquiry" ON public.partnership_inquiries;
CREATE POLICY "Anyone can submit a partnership inquiry" ON public.partnership_inquiries FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Admins can review partnership inquiries" ON public.partnership_inquiries;
CREATE POLICY "Admins can review partnership inquiries" ON public.partnership_inquiries FOR SELECT TO authenticated USING (public.is_admin((SELECT auth.uid())));
DROP POLICY IF EXISTS "Admins can update partnership inquiries" ON public.partnership_inquiries;
CREATE POLICY "Admins can update partnership inquiries" ON public.partnership_inquiries FOR UPDATE TO authenticated USING (public.is_admin((SELECT auth.uid()))) WITH CHECK (public.is_admin((SELECT auth.uid())));
CREATE TABLE IF NOT EXISTS public.career_planning_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name TEXT CHECK (full_name IS NULL OR length(trim(full_name)) <= 120),
  focus_area TEXT CHECK (focus_area IS NULL OR length(focus_area) <= 180),
  interests TEXT NOT NULL CHECK (length(trim(interests)) BETWEEN 2 AND 3000),
  strengths TEXT CHECK (strengths IS NULL OR length(strengths) <= 3000),
  financial_situation TEXT NOT NULL DEFAULT 'Balanced' CHECK (financial_situation IN ('Balanced','Budget-conscious','Needs strong scholarship support','Family support is available')),
  goal TEXT NOT NULL CHECK (length(trim(goal)) BETWEEN 2 AND 3000),
  generated_plan JSONB NOT NULL CHECK (jsonb_typeof(generated_plan) = 'object'),
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','reviewed','archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS career_planning_requests_created_at_idx ON public.career_planning_requests(created_at DESC);
CREATE INDEX IF NOT EXISTS career_planning_requests_user_id_idx ON public.career_planning_requests(user_id) WHERE user_id IS NOT NULL;
ALTER TABLE public.career_planning_requests ENABLE ROW LEVEL SECURITY;
GRANT INSERT ON public.career_planning_requests TO anon, authenticated;
GRANT SELECT ON public.career_planning_requests TO authenticated;
DROP POLICY IF EXISTS "Anyone can submit a career planning request" ON public.career_planning_requests;
CREATE POLICY "Anyone can submit a career planning request" ON public.career_planning_requests FOR INSERT TO anon, authenticated WITH CHECK (user_id IS NULL OR user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS "Admins can review career planning requests" ON public.career_planning_requests;
CREATE POLICY "Admins can review career planning requests" ON public.career_planning_requests FOR SELECT TO authenticated USING (public.is_admin((SELECT auth.uid())));
COMMENT ON TABLE public.partnership_inquiries IS 'Dedicated submissions from the public partnership enquiry form.';
COMMENT ON TABLE public.career_planning_requests IS 'Submitted learner career-planning worksheets and generated draft roadmaps.';