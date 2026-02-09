
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import * as XLSX from "https://esm.sh/xlsx@0.18.5";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// API Configuration
const API_BASE_URL = Deno.env.get('FOOD_SAFETY_API_URL') || 'http://openapi.foodsafetykorea.go.kr/api';
const API_KEY = Deno.env.get('FOOD_SAFETY_API_KEY');

interface FoodSafetyResponse {
  [key: string]: {
    total_count: string;
    row: any[];
    RESULT: {
      MSG: string;
      CODE: string;
    };
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { type } = await req.json(); // type: 'daily' | 'full'
    
    // Create Supabase Client (Service Role for Admin Access)
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    if (!API_KEY) {
      throw new Error('Missing FOOD_SAFETY_API_KEY');
    }

    const configName = type === 'daily' ? 'Daily Update (I2861)' : 'Full Sync (I1200)';
    const triggerType = 'manual'; // For now, assumed manual. Can be passed in body.
    
    // 1. Start Logging (Create Run)
    const { data: runEntry, error: runError } = await supabaseAdmin
        .from('runs')
        .insert({
            config_name: configName,
            trigger_type: triggerType,
            status: 'running',
            log_details: { step: 'Starting', type }
        })
        .select()
        .single();
        
    if (runError) console.error('Failed to create run entry:', runError);
    const runId = runEntry?.id;

    let resultMsg = '';
    let totalInserted = 0;
    let collectedData: any[] = [];
    let fileUrl: string | null = null;
    let filePath: string | null = null;

    try {
        if (type === 'daily') {
          // I2861: Daily changes
          const { count, data } = await fetchAndProcess(supabaseAdmin, 'I2861'); 
          totalInserted = count;
          collectedData = data;
        } else if (type === 'full') {
          // I1200: Master list
          const { count, data } = await fetchAndProcess(supabaseAdmin, 'I1200'); 
          totalInserted = count;
          collectedData = data;
        } else {
          throw new Error('Invalid type parameter. Use "daily" or "full".');
        }

        // 2. Generate Excel with Korean Headers
        if (collectedData.length > 0) {
            console.log('Generating Excel file...');
            
            // 한국어 컬럼 매핑
            const koreanHeaders: Record<string, string> = {
              'BSSH_NM': '업소명',
              'LCNS_NO': '인허가번호',
              'BSN_STATE_NM': '영업상태',
              'SITE_ADDR': '소재지주소',
              'LOCP_ADDR': '지번주소',
              'PRMS_DT': '인허가일자',
              'INDUTY_CD_NM': '업종코드명',
              'INDUTY_NM': '업종명',
              'TELNO': '전화번호',
              'CLSBIZ_DT': '폐업일자',
              'SITE_X': 'X좌표',
              'SITE_Y': 'Y좌표',
              'GBN': '구분',
              'UNITY_ADDR': '통합주소',
              'ZIP_CD': '우편번호',
              'BSN_STATE_CD': '영업상태코드',
              'REG_DT': '등록일자',
              'UPD_DT': '수정일자',
            };

            // 원본 데이터를 한국어 헤더로 변환
            const koreanData = collectedData.map((row: any) => {
              const koreanRow: Record<string, any> = {};
              for (const [key, value] of Object.entries(row)) {
                const koreanKey = koreanHeaders[key] || key; // 매핑 없으면 원본 사용
                koreanRow[koreanKey] = value;
              }
              return koreanRow;
            });

            const worksheet = XLSX.utils.json_to_sheet(koreanData);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "식품안전데이터");
            
            // Generate buffer
            const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
            
            // 3. Upload to Storage
            const fileName = `${type}_${new Date().toISOString().split('T')[0]}_${Date.now()}.xlsx`;
            filePath = fileName; // Store just the filename as path

            const { error: uploadError } = await supabaseAdmin
                .storage
                .from('food-safety-reports')
                .upload(fileName, excelBuffer, {
                    contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                    upsert: true
                });

            if (uploadError) throw new Error(`Upload Failed: ${uploadError.message}`);
            
            const { data: publicUrlData } = supabaseAdmin
                .storage
                .from('food-safety-reports')
                .getPublicUrl(fileName);
                
            fileUrl = publicUrlData.publicUrl;
            console.log(`Excel uploaded: ${fileUrl}`);
            
            // 6. Send Email with Resend
            const resendApiKey = Deno.env.get('RESEND_API_KEY');
            const emailRecipients = Deno.env.get('EMAIL_RECIPIENTS')?.split(',').map(e => e.trim()).filter(Boolean);
            const emailFrom = Deno.env.get('EMAIL_FROM') || 'noreply@resend.dev';
            
            if (resendApiKey && emailRecipients && emailRecipients.length > 0) {
              console.log(`Sending email to ${emailRecipients.length} recipients...`);
              
              const today = new Date().toLocaleDateString('ko-KR', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                timeZone: 'Asia/Seoul'
              });
              
              const emailSubject = `[식품안전나라] ${type === 'daily' ? '일일 변경분' : '전체 데이터'} 리포트 - ${today}`;
              const emailHtml = `
                <div style="font-family: 'Pretendard', 'Noto Sans KR', sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                  <h2 style="color: #0B6B59; margin-bottom: 16px;">🍽️ 식품안전나라 데이터 수집 완료</h2>
                  
                  <div style="background: #F7FAF8; padding: 16px; border-radius: 8px; margin-bottom: 16px;">
                    <p style="margin: 0 0 8px 0;"><strong>수집 유형:</strong> ${type === 'daily' ? '일일 변경분 (I2861)' : '전체 데이터 (I1200)'}</p>
                    <p style="margin: 0 0 8px 0;"><strong>수집 건수:</strong> ${koreanData.length}건</p>
                    <p style="margin: 0;"><strong>생성 일시:</strong> ${new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })}</p>
                  </div>
                  
                  <a href="${fileUrl}" 
                     style="display: inline-block; background: #0B6B59; color: white; padding: 12px 24px; 
                            text-decoration: none; border-radius: 8px; font-weight: 600;">
                    📥 Excel 파일 다운로드
                  </a>
                  
                  <p style="color: #475569; font-size: 12px; margin-top: 24px;">
                    이 메일은 자동 발송되었습니다. 문의사항이 있으시면 시스템 관리자에게 연락해 주세요.
                  </p>
                </div>
              `;
              
              try {
                const emailResponse = await fetch('https://api.resend.com/emails', {
                  method: 'POST',
                  headers: {
                    'Authorization': `Bearer ${resendApiKey}`,
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    from: emailFrom,
                    to: emailRecipients,
                    subject: emailSubject,
                    html: emailHtml,
                  }),
                });
                
                if (emailResponse.ok) {
                  const emailResult = await emailResponse.json();
                  console.log(`Email sent successfully: ${emailResult.id}`);
                } else {
                  const errorText = await emailResponse.text();
                  console.error(`Email send failed: ${emailResponse.status} - ${errorText}`);
                }
              } catch (emailError: any) {
                console.error(`Email send error: ${emailError.message}`);
                // 이메일 실패는 전체 프로세스를 실패시키지 않음
              }
            } else {
              console.log('Email not configured (missing RESEND_API_KEY or EMAIL_RECIPIENTS)');
            }
        }

        resultMsg = `Successfully processed ${totalInserted} rows. Excel: ${fileUrl ? 'Generated' : 'Skipped (No Data)'}`;

        // 5. Update Run (Success)
        if (runId) {
            await supabaseAdmin.from('runs').update({
                status: 'success',
                end_time: new Date().toISOString(),
                inserted_records: totalInserted,
                file_path: fileUrl, // Storing full URL for easier access, or filePath if preferred
                log_details: { 
                    message: resultMsg, 
                    file_url: fileUrl 
                }
            }).eq('id', runId);
        }

    } catch (processError: any) {
        // 5. Update Run (Failed)
        if (runId) {
            await supabaseAdmin.from('runs').update({
                status: 'failed',
                end_time: new Date().toISOString(),
                error_message: processError.message,
                log_details: { stack: processError.stack }
            }).eq('id', runId);
        }
        throw processError;
    }

    return new Response(JSON.stringify({ message: resultMsg }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error: any) {
    // Top level error handler
    console.error("Edge Function Error:", error);
    // Return 200 with error details so frontend can display it easily without parsing 500 response bodies
    return new Response(JSON.stringify({ 
      success: false,
      error: error.message || 'Internal Server Error',
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200, // Return 200 to avoid FunctionsHttpError on client
    });
  }
});

// Helper for retry logic
async function fetchWithRetry(url: string, retries = 3, delay = 1000): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) return response;
      
      // If 5xx error, retry
      if (response.status >= 500 && i < retries - 1) {
          console.warn(`API 5xx Error (${response.status}). Retrying in ${delay}ms...`);
          await new Promise(res => setTimeout(res, delay));
          delay *= 2; // Exponential backoff
          continue;
      }

      // If other error, return response immediately to let caller handle
      return response;
    } catch (error) {
      console.warn(`Network Error (${error.message}). Retrying in ${delay}ms...`);
      if (i < retries - 1) {
          await new Promise(res => setTimeout(res, delay));
          delay *= 2;
          continue;
      }
      throw error;
    }
  }
  throw new Error(`Failed to fetch after ${retries} retries`);
}

async function fetchAndProcess(supabase: any, serviceId: string) {
  const BATCH_SIZE = 1000;
  let startIndex = 1;
  let endIndex = BATCH_SIZE;
  let totalProcessed = 0;
  let hasMore = true;
  let allRows: any[] = [];

  console.log(`Starting fetch for ${serviceId}...`);

  while (hasMore) {
    const url = `${API_BASE_URL}/${API_KEY}/${serviceId}/json/${startIndex}/${endIndex}`;
    console.log(`Fetching: ${url}`);
    
    // Use Retry Mechanism
    const response = await fetchWithRetry(url);
    
    if (!response.ok) {
        // Enhanced Error Handling
        const errorText = await response.text();
        // Check for common HTML error pages from government sites
        if (errorText.includes('<html') || errorText.includes('Error')) {
             throw new Error(`External API Error (${response.status}): The API service is currently down or under maintenance.`);
        }
        throw new Error(`API Request Failed: ${response.status} ${response.statusText} - ${errorText.substring(0, 100)}`);
    }

    let data: FoodSafetyResponse;
    try {
        data = await response.json();
    } catch (jsonError) {
        const text = await response.text();
        console.error("JSON Parse Error. Raw response:", text.substring(0, 500));
        throw new Error(`Failed to parse API response. The server might be returning HTML instead of JSON: ${text.substring(0, 50)}...`);
    }

    const serviceData = data[serviceId];

    if (!serviceData) {
      if (data.RESULT && data.RESULT.CODE !== 'INFO-000') {
        // INFO-200 means no data found, generally
         if (data.RESULT.CODE === 'INFO-200') {
             break;
         }
         throw new Error(`API Error: ${data.RESULT.MSG}`);
      }
      break; 
    }
    
    if (serviceData.RESULT && serviceData.RESULT.CODE !== 'INFO-000') {
       if (serviceData.RESULT.CODE === 'INFO-200') {
          break; // No more data
       }
       throw new Error(`API Error: ${serviceData.RESULT.MSG}`);
    }

    const rows = serviceData.row;
    if (!rows || rows.length === 0) {
      break;
    }

    // Upsert to Supabase & Collect for Excel
    const processedRows = rows.map((row: any) => {
      const baseData = {
        license_id: row.LCNS_NO,
        business_name: row.BSSH_NM,
        phone_number: row.TELNO,
        raw_data: row,
        last_updated: new Date().toISOString()
      };

      if (serviceId === 'I2861') {
         // I2861 (Change Info)
         return {
            ...baseData,
            address: row.SITE_ADDR, 
            industry_type: row.INDUTY_CD_NM,
         };
      } else {
         // I1200 (Master Info)
         return {
            ...baseData,
            address: row.SITE_ADDR || row.LOCP_ADDR,
            industry_type: row.INDUTY_NM || row.INDUTY_CD_NM,
            status_code: row.BSN_STATE_NM || row.GBN,
            permission_date: row.PRMS_DT,
            closure_date: row.CLSBIZ_DT,
            x_coord: row.SITE_X ? parseFloat(row.SITE_X) : null,
            y_coord: row.SITE_Y ? parseFloat(row.SITE_Y) : null,
         };
      }
    });

    // Remove duplicate license_ids to prevent "ON CONFLICT DO UPDATE command cannot affect row a second time" error
    // Keep the last occurrence (most recent data) for each license_id
    const uniqueRowsMap = new Map<string, any>();
    for (const row of processedRows) {
      if (row.license_id) {
        uniqueRowsMap.set(row.license_id, row);
      }
    }
    const uniqueRows = Array.from(uniqueRowsMap.values());
    
    if (uniqueRows.length !== processedRows.length) {
      console.log(`Removed ${processedRows.length - uniqueRows.length} duplicate license_ids in this batch`);
    }

    const { error } = await supabase
      .from('restaurant_licenses')
      .upsert(uniqueRows, { onConflict: 'license_id' });

    if (error) {
      console.error('Supabase Upsert Error:', error);
      throw error;
    }

    allRows = [...allRows, ...(rows as any[])]; // Save raw rows or processed rows? Saving raw API rows for Excel usually better for operator reference
    totalProcessed += rows.length;
    console.log(`Processed ${totalProcessed} rows...`);

    startIndex += BATCH_SIZE;
    endIndex += BATCH_SIZE;

    // Safety limit
    if (totalProcessed > 5000) { 
        console.log("Hit limit of 5000 rows.");
        break; 
    }
    if (rows.length < BATCH_SIZE) {
        hasMore = false;
    }
  }

  return { count: totalProcessed, data: allRows };
}
