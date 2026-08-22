-- Migration: Move to native Supabase Auth

-- 1. Drop the clerk_user_id column as it is no longer the source of truth
ALTER TABLE public.profiles DROP COLUMN IF EXISTS clerk_user_id;

-- 2. Create the function that automatically provisions a profile and role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- Insert into profiles
  INSERT INTO public.profiles (id, display_name, locale)
  VALUES (
    new.id, 
    -- Fallback to the first part of the email if first_name isn't provided
    COALESCE(new.raw_user_meta_data->>'first_name', split_part(new.email, '@', 1)), 
    'fr'
  )
  ON CONFLICT (id) DO NOTHING;

  -- Insert default student role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (new.id, 'student')
  ON CONFLICT DO NOTHING;
  
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Attach the trigger to the auth.users table
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
