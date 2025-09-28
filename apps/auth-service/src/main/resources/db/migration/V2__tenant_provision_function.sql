-- Function to provision per-tenant schema and tables
CREATE OR REPLACE FUNCTION public.provision_tenant(p_tenant_id uuid)
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
    schema_name text := 'tenant_' || p_tenant_id::text;
BEGIN
    EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', schema_name);

    -- channels
    EXECUTE format($$CREATE TABLE IF NOT EXISTS %I.channels (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name text NOT NULL,
        is_private boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL DEFAULT now()
    )$$, schema_name);

    -- messages
    EXECUTE format($$CREATE TABLE IF NOT EXISTS %I.messages (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        channel_id uuid NOT NULL,
        user_id uuid NOT NULL,
        body text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT fk_channel FOREIGN KEY (channel_id) REFERENCES %I.channels(id) ON DELETE CASCADE
    )$$, schema_name, schema_name);

    -- files metadata
    EXECUTE format($$CREATE TABLE IF NOT EXISTS %I.files (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        name text NOT NULL,
        size bigint NOT NULL,
        content_type text NOT NULL,
        object_key text NOT NULL,
        uploader_id uuid NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
    )$$, schema_name);

    -- indexes
    EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%s_messages_channel ON %I.messages(channel_id)', p_tenant_id::text, schema_name);
END;
$$;


