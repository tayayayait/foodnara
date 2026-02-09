
// 수집 설정 관련 타입
export interface CollectionConfig {
  id: string;
  name: string;
  apiUrl: string;
  apiKey: string;
  serviceId: string;
  operationType: 'insert' | 'update';
  schedule: ScheduleConfig;
  targetTable: string;
  fieldMappings: FieldMapping[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleConfig {
  type: 'interval' | 'cron' | 'manual';
  intervalMinutes?: number;
  cronExpression?: string;
}

export interface FieldMapping {
  sourceField: string;
  targetColumn: string;
  dataType: 'string' | 'number' | 'date' | 'boolean';
  isRequired: boolean;
  transformation?: string;
}

// 실행 이력 관련 타입 (Updated to match execution_logs table)
export interface ExecutionHistory {
  id: number;
  configName: string; // config_name in DB
  triggerType?: string; // trigger_type in DB
  startTime: string; // start_time in DB (runs table calls it start_time if consistent with migration, wait migration did not rename columns, just table).
  // Actually migration 20260209153000 used start_time.
  // My migration 20260209160000 RENAME TO runs. Columns distinct? No, columns remain.
  endTime?: string; // end_time in DB
  status: 'running' | 'success' | 'failed' | 'partial';
  insertedRecords: number; // inserted_records in DB
  updatedRecords: number; // updated_records in DB
  errorMessage?: string; // error_message in DB
  filePath?: string; // file_path in DB
  logDetails?: any; // log_details in DB
}

// API 응답 로그 타입
export interface ApiResponseLog {
  id: string;
  executionId: string;
  requestUrl: string;
  requestParams: Record<string, string>;
  responseStatus: number;
  responseTime: number;
  recordCount: number;
  rawResponse?: string;
  timestamp: string;
}

// 수집 데이터 타입 (식품안전나라 API - 음식점 인허가 정보)
export interface RestaurantLicense {
  licenseId: string;        // license_id (LCNS_NO)
  businessName: string;     // business_name (BSSH_NM)
  address: string;          // address (SITE_ADDR)
  industryType: string;     // industry_type (INDUTY_NM)
  statusCode: string;       // status_code (BSN_STATE_NM)
  permissionDate: string;   // permission_date (PRMS_DT)
  closureDate?: string;     // closure_date (CLSBIZ_DT)
  phoneNumber?: string;     // phone_number (TELNO)
  xCoord?: number;          // x_coord
  yCoord?: number;          // y_coord
  lastUpdated: string;      // last_updated
  rawData?: Record<string, unknown>;
}

// 시스템 설정 타입
export interface SystemSettings {
  defaultPageSize: number;
  maxRetryCount: number;
  retryDelaySeconds: number;
  apiTimeout: number;
  logRetentionDays: number;
  alertEmail?: string;
}

// 대시보드 통계 타입
export interface DashboardStats {
  totalConfigs: number;
  activeConfigs: number;
  todayExecutions: number;
  successRate: number;
  totalRecordsCollected: number;
  lastExecutionTime?: string;
  recentExecutions: ExecutionHistory[];
  hourlyStats: HourlyStats[];
}

export interface HourlyStats {
  hour: string;
  executions: number;
  records: number;
  successRate: number;
}

// 페이지네이션 타입
export interface PaginationParams {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

// API 응답 래퍼 타입
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  pagination?: PaginationParams;
}
