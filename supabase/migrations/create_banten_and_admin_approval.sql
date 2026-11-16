-- 1. Tabel Profil & Approval Admin
CREATE TABLE IF NOT EXISTS public.admin_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    email TEXT,
    role TEXT DEFAULT 'admin',
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    approved_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger untuk on_auth_user_created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.admin_profiles (id, full_name, email)
    VALUES (new.id, new.raw_user_meta_data->>'full_name', new.email);
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Helper function is_approved_admin
CREATE OR REPLACE FUNCTION public.is_approved_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.admin_profiles
        WHERE id = auth.uid() AND status = 'approved'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Tabel Master & Relasi Banten
CREATE TYPE public.banten_entity_type AS ENUM ('bahan', 'komponen', 'banten');

CREATE TABLE IF NOT EXISTS public.banten_entities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    normalized_name TEXT GENERATED ALWAYS AS (LOWER(TRIM(name))) STORED,
    type public.banten_entity_type NOT NULL,
    description TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (normalized_name, type)
);

CREATE TABLE IF NOT EXISTS public.banten_relations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id UUID NOT NULL REFERENCES public.banten_entities(id) ON DELETE CASCADE,
    child_id UUID NOT NULL REFERENCES public.banten_entities(id) ON DELETE CASCADE,
    notes TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (parent_id, child_id),
    CONSTRAINT different_entities CHECK (parent_id <> child_id)
);

-- Recursive function
CREATE OR REPLACE FUNCTION public.get_banten_hierarchy(root_id UUID)
RETURNS TABLE (id UUID, name TEXT, type banten_entity_type, depth INT) AS $$
BEGIN
    RETURN QUERY
    WITH RECURSIVE hierarchy AS (
        SELECT e.id, e.name, e.type, 0 AS depth
        FROM public.banten_entities e
        WHERE e.id = root_id
        UNION ALL
        SELECT e.id, e.name, e.type, h.depth + 1
        FROM public.banten_entities e
        JOIN public.banten_relations r ON e.id = r.child_id
        JOIN hierarchy h ON h.id = r.parent_id
    )
    SELECT * FROM hierarchy;
END;
$$ LANGUAGE plpgsql;

-- 3. RLS
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banten_entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banten_relations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can select entities" ON public.banten_entities FOR SELECT USING (true);
CREATE POLICY "Approved admins can modify entities" ON public.banten_entities FOR ALL USING (public.is_approved_admin());

CREATE POLICY "Public can select relations" ON public.banten_relations FOR SELECT USING (true);
CREATE POLICY "Approved admins can modify relations" ON public.banten_relations FOR ALL USING (public.is_approved_admin());

CREATE POLICY "Users can select own profile" ON public.admin_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.admin_profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Approved admins can manage profiles" ON public.admin_profiles FOR ALL USING (public.is_approved_admin());
