-- Robustly fix the admin user and roles

DO $$
DECLARE
  new_user_id UUID := gen_random_uuid();
BEGIN
  -- 1. Clean up existing admin data for this email
  DELETE FROM public.user_roles WHERE user_id IN (SELECT id FROM auth.users WHERE email = 'admin@tezolin.com');
  DELETE FROM auth.users WHERE email = 'admin@tezolin.com';

  -- 2. Insert the user with a more complete field set to satisfy GoTrue/PostgREST scan
  INSERT INTO auth.users (
    id,
    instance_id,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    aud,
    role,
    created_at,
    updated_at,
    is_sso_user,
    is_anonymous,
    last_sign_in_at,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change,
    email_change_token_current,
    email_change_confirm_status,
    reauthentication_token,
    is_super_admin
  ) VALUES (
    new_user_id,
    '00000000-0000-0000-0000-000000000000',
    'admin@tezolin.com',
    extensions.crypt('20tezolin10', extensions.gen_salt('bf')),
    now(),
    '{"provider": "email", "providers": ["email"]}',
    '{}',
    'authenticated',
    'authenticated',
    now(),
    now(),
    false,
    false,
    now(),
    '',
    '',
    '',
    '',
    '',
    0,
    '',
    false
  );

  -- 3. The trigger 'on_auth_user_created' might have already inserted into user_roles.
  -- We ensure the role is 'admin' for this user.
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = new_user_id) THEN
    UPDATE public.user_roles SET role = 'admin' WHERE user_id = new_user_id;
  ELSE
    INSERT INTO public.user_roles (user_id, role) VALUES (new_user_id, 'admin');
  END IF;

END $$;
