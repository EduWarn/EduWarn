-- Remove legacy content and feature tables that are not referenced by active routes,
-- components, hooks, views, or database functions.
-- Their associated unused UI modules are removed in the same code change.

DROP TABLE IF EXISTS public.hero_content CASCADE;
DROP TABLE IF EXISTS public.about_values_content CASCADE;
DROP TABLE IF EXISTS public.about_partner_content CASCADE;
DROP TABLE IF EXISTS public.social_links_content CASCADE;
DROP TABLE IF EXISTS public.cta_content CASCADE;
DROP TABLE IF EXISTS public.features_content CASCADE;
DROP TABLE IF EXISTS public.partner_section_content CASCADE;
DROP TABLE IF EXISTS public.team_member_contacts CASCADE;
DROP TABLE IF EXISTS public.testimonials CASCADE;
DROP TABLE IF EXISTS public.registrations CASCADE;
