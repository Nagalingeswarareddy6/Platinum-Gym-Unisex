CREATE TABLE public.legacy_profile_imports (
  original_user_id uuid PRIMARY KEY,
  email text NOT NULL,
  normalized_email text GENERATED ALWAYS AS (lower(email)) STORED,
  full_name text,
  mobile text UNIQUE,
  email_verified boolean NOT NULL DEFAULT false,
  phone_verified boolean NOT NULL DEFAULT false,
  goal text,
  experience_level text,
  preferred_time text,
  selected_plan text,
  source_created_at timestamptz,
  source_updated_at timestamptz,
  target_user_id uuid UNIQUE,
  linked_at timestamptz
);
CREATE UNIQUE INDEX legacy_profile_imports_normalized_email_key ON public.legacy_profile_imports (normalized_email);
GRANT ALL ON public.legacy_profile_imports TO service_role;
ALTER TABLE public.legacy_profile_imports ENABLE ROW LEVEL SECURITY;