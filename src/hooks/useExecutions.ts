
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ExecutionHistory } from "@/types";

export function useExecutions() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedExecution, setSelectedExecution] = useState<ExecutionHistory | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  
  const [executions, setExecutions] = useState<ExecutionHistory[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchExecutions = useCallback(async () => {
      try {
          setLoading(true);
          const { data, error } = await (supabase as any)
              .from('runs')
              .select('*')
              .order('start_time', { ascending: false })
              .limit(100);

          if (error) throw error;

          if (data) {
              setExecutions(data.map((log: any) => ({
                  id: log.id,
                  configName: log.config_name,
                  triggerType: log.trigger_type || 'manual',
                  startTime: log.start_time,
                  endTime: log.end_time,
                  status: log.status,
                  insertedRecords: log.inserted_records,
                  updatedRecords: log.updated_records,
                  errorMessage: log.error_message,
                  filePath: log.file_path,
                  logDetails: log.log_details
              })));
          }
      } catch (error) {
          console.error("Failed to fetch executions:", error);
      } finally {
          setLoading(false);
      }
  }, []);

  const deleteExecution = async (id: number) => {
    try {
      const { error } = await (supabase as any)
        .from('runs')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setExecutions(prev => prev.filter(exec => exec.id !== id));
      return true;
    } catch (error) {
      console.error("Failed to delete execution:", error);
      return false;
    }
  };

  useEffect(() => {
    fetchExecutions();
  }, [fetchExecutions]);

  const filteredExecutions = executions.filter(exec => {
      const matchesSearch = exec.configName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || exec.status === statusFilter;
      return matchesSearch && matchesStatus;
  });

  const handleRowClick = (execution: ExecutionHistory) => {
    setSelectedExecution(execution);
    setIsSheetOpen(true);
  };

  return {
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    selectedExecution,
    setSelectedExecution,
    isSheetOpen,
    setIsSheetOpen,
    executions,
    loading,
    fetchExecutions,
    filteredExecutions,
    handleRowClick,
    deleteExecution
  };
}
