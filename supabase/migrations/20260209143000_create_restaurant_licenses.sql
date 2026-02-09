-- Create restaurant_licenses table
CREATE TABLE IF NOT EXISTS public.restaurant_licenses (
    license_id TEXT PRIMARY KEY, -- LCNS_NO (인허가번호)
    business_name TEXT, -- BSSH_NM (업소명)
    address TEXT, -- SITE_ADDR (지번주소) or LOCP_ADDR (도로명주소)
    industry_type TEXT, -- INDUTY_NM (업종명 - e.g., 일반음식점, 휴게음식점)
    status_code TEXT, -- BSN_STATE_NM (영업상태명) or DTL_STATE_NM (상세영업상태명)
    permission_date TEXT, -- PRMS_DT (인허가일자) - keeping as TEXT to avoid format issues, can cast later
    closure_date TEXT, -- CLSBIZ_DT (폐업일자)
    phone_number TEXT, -- TELNO (전화번호)
    x_coord NUMERIC, -- X (경도 based on context, usually TM or WGS84 depending on API, API says SITE_X)
    y_coord NUMERIC, -- Y (위도 based on context, API says SITE_Y)
    raw_data JSONB, -- Full response for backup
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.restaurant_licenses ENABLE ROW LEVEL SECURITY;

-- Policy: Allow read access to everyone (public data)
CREATE POLICY "Allow public read access" ON public.restaurant_licenses
    FOR SELECT USING (true);

-- Policy: Allow service role to insert/update (Edge Functions)
CREATE POLICY "Allow service role full access" ON public.restaurant_licenses
    USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');

-- Index for common searches
CREATE INDEX IF NOT EXISTS idx_restaurant_licenses_bssh_nm ON public.restaurant_licenses (business_name);
CREATE INDEX IF NOT EXISTS idx_restaurant_licenses_address ON public.restaurant_licenses (address);
