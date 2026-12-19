-- Migration: Remove plaintext password column from public.user_profiles
-- Passwords should be managed exclusively by Supabase Auth (auth.users).

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'user_profiles'
      AND column_name = 'password'
  ) THEN
    -- Null out existing plaintext values before dropping the column
    UPDATE public.user_profiles SET password = NULL WHERE password IS NOT NULL;
    ALTER TABLE public.user_profiles DROP COLUMN password;
  END IF;
END
$$;
