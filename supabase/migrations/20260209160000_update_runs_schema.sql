-- Rename table execution_logs to runs
ALTER TABLE IF EXISTS public.execution_logs RENAME TO runs;

-- Add new columns if they don't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'runs' AND column_name = 'file_path') THEN
        ALTER TABLE public.runs ADD COLUMN file_path TEXT;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'runs' AND column_name = 'trigger_type') THEN
        ALTER TABLE public.runs ADD COLUMN trigger_type TEXT DEFAULT 'manual';
    END IF;
END $$;

-- Update RLS policies for the renamed table
-- Drop old policies if they exist (they might be attached to the old name or need recreating)
DROP POLICY IF EXISTS "Allow public read access" ON public.runs;
DROP POLICY IF EXISTS "Allow service role full access" ON public.runs;

-- Re-create Policies
CREATE POLICY "Allow public read access" ON public.runs
    FOR SELECT USING (true);

CREATE POLICY "Allow service role full access" ON public.runs
    USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');
