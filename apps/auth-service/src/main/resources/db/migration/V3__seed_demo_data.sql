-- Seed demo tenant and users
DO $$
DECLARE
    t_id uuid;
BEGIN
    INSERT INTO public.tenants(name) VALUES ('Acme Corp') RETURNING id INTO t_id;

    -- Provision tenant schema
    PERFORM public.provision_tenant(t_id);

    -- Users
    INSERT INTO public.users(email, password_hash) VALUES
      ('owner@acme.test', '$2a$10$y2GDzqv7F1xw8m7fKx8UeO0bVowL6XJtUoPZbP3QF0ZrD64b6v8U.'), -- bcrypt of Passw0rd!
      ('admin@acme.test', '$2a$10$y2GDzqv7F1xw8m7fKx8UeO0bVowL6XJtUoPZbP3QF0ZrD64b6v8U.'),
      ('member@acme.test', '$2a$10$y2GDzqv7F1xw8m7fKx8UeO0bVowL6XJtUoPZbP3QF0ZrD64b6v8U.');

    -- Memberships
    INSERT INTO public.memberships(user_id, tenant_id, role)
    SELECT u.id, t_id, role
    FROM (SELECT email, role FROM (VALUES
            ('owner@acme.test','OWNER'),
            ('admin@acme.test','ADMIN'),
            ('member@acme.test','MEMBER')
         ) v(email, role)) r
    JOIN public.users u ON u.email = r.email;

    -- Tenant channels and messages
    EXECUTE format('INSERT INTO %I.channels(name, is_private) VALUES ($1,false), ($2,false), ($3,false)', 'tenant_'||t_id::text)
    USING '#general', '#eng', '#announcements';

    -- Pick any user for messages
    PERFORM 1;
END$$;


