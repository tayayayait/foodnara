-- Create execution_logs table
CREATE TABLE IF NOT EXISTS public.execution_logs (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    config_name TEXT NOT NULL, -- e.g., 'Daily Fetch', 'Manual Trigger'
    start_time TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    status TEXT NOT NULL, -- 'running', 'success', 'failed', 'partial'
    inserted_records INTEGER DEFAULT 0,
    updated_records INTEGER DEFAULT 0,
    error_message TEXT,
    log_details JSONB -- Detailed steps or partial errors
);

-- Enable RLS
ALTER TABLE public.execution_logs ENABLE ROW LEVEL SECURITY;

-- Policy: Allow read access to everyone (for dashboard)
CREATE POLICY "Allow public read access" ON public.execution_logs
    FOR SELECT USING (true);

-- Policy: Allow service role to insert/update
CREATE POLICY "Allow service role full access" ON public.execution_logs
    USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');

-- Create storage bucket for food-safety-reports if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('food-safety-reports', 'food-safety-reports', true)
ON CONFLICT (id) DO NOTHING;

-- Storage Policy: Allow public read access to files
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'food-safety-reports' );

-- Storage Policy: Allow service role to upload files
CREATE POLICY "Service Role Upload"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'food-safety-reports' AND auth.role() = 'service_role' );
