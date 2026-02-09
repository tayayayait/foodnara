
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/components/ui/use-toast";
import { DashboardStats, ExecutionHistory } from "@/types";

export function useDashboardData() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
      totalConfigs: 0,
      activeConfigs: 0,
      todayExecutions: 0,
      successRate: 0,
      totalRecordsCollected: 0,
      recentExecutions: [],
      hourlyStats: []
  });
  const [recentExecutions, setRecentExecutions] = useState<ExecutionHistory[]>([]);
  const [issues, setIssues] = useState<ExecutionHistory[]>([]);
  const [todayNew, setTodayNew] = useState(0);
  const [todayChanged, setTodayChanged] = useState(0);
  const [lastExecutionTime, setLastExecutionTime] = useState<string>('-');
  const [latestExcelUrl, setLatestExcelUrl] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const mapLogToHistory = (log: any): ExecutionHistory => ({
    id: log.id,
    configName: log.config_name,
    triggerType: log.trigger_type,
    startTime: log.start_time,
    endTime: log.end_time,
    status: log.status,
    insertedRecords: log.inserted_records,
    updatedRecords: log.updated_records,
    errorMessage: log.error_message,
    logDetails: log.log_details,
    filePath: log.file_path
  });

  const fetchDashboardData = useCallback(async () => {
    try {
        // 1. Fetch Execution Logs (Runs)
        const { data: logs, error: logsError } = await (supabase as any)
            .from('runs')
            .select('*')
            .order('start_time', { ascending: false })
            .limit(50);

        if (logsError) throw logsError;

        if (logs && logs.length > 0) {
            const mappedLogs = logs.map(mapLogToHistory);
            setRecentExecutions(mappedLogs.slice(0, 10));
            
            // Issues (Failed or Partial)
            setIssues(mappedLogs.filter(l => l.status === 'failed' || l.status === 'partial').slice(0, 5));

            // Today's Stats
            const today = new Date().toISOString().split('T')[0];
            const todayLogs = logs.filter(l => l.start_time.startsWith(today));
            
            const newCount = todayLogs.reduce((acc: number, curr: any) => acc + (curr.inserted_records || 0), 0);
            const updateCount = todayLogs.reduce((acc: number, curr: any) => acc + (curr.updated_records || 0), 0);
            
            setTodayNew(newCount);
            setTodayChanged(updateCount);
            
            setLastExecutionTime(new Date(logs[0].start_time).toLocaleString('ko-KR'));
            
            // Find latest Excel URL
            const latestSuccess = logs.find(l => l.status === 'success' && (l.file_path || l.log_details?.file_url));
            if (latestSuccess) {
                setLatestExcelUrl(latestSuccess.file_path || latestSuccess.log_details?.file_url);
            }
        } else {
            setRecentExecutions([]);
            setIssues([]);
            setTodayNew(0);
            setTodayChanged(0);
            setLastExecutionTime("-");
        }

    } catch (error) {
        console.error("Error fetching dashboard data:", error);
    } finally {
        setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
    // Refresh every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  const handleManualRun = async () => {
    setIsRunning(true);
    toast({
        title: "수집 작업 시작",
        description: "식품안전나라 데이터 수집을 시작합니다. (Daily Update)",
    });

    try {
        const { data, error } = await supabase.functions.invoke('fetch-food-safety-data', {
            body: { type: 'daily' }
        });

        if (error) {
            console.error("Function Invocation Error:", error);
            throw error;
        }

        // Check for application-level error returned with 200 OK
        if (data && (data.error || data.success === false)) {
            throw new Error(data.error || "데이터 수집 중 오류가 발생했습니다.");
        }

        toast({
            title: "작업 완료",
            description: data.message || "데이터 수집이 완료되었습니다.",
            variant: "default",
        });
        
        fetchDashboardData();

    } catch (error: any) {
        toast({
            title: "작업 실패",
            description: error.message || "데이터 수집 중 오류가 발생했습니다.",
            variant: "destructive",
        });
    } finally {
        setIsRunning(false);
    }
  };

  const handleDownload = () => {
      if (latestExcelUrl) {
          window.open(latestExcelUrl, '_blank');
      } else {
          toast({
              title: "다운로드 불가",
              description: "생성된 엑셀 파일이 없습니다.",
              variant: "destructive",
          });
      }
  };

  return {
    loading,
    stats,
    recentExecutions,
    issues,
    todayNew,
    todayChanged,
    lastExecutionTime,
    latestExcelUrl,
    isRunning,
    fetchDashboardData,
    handleManualRun,
    handleDownload
  };
}
