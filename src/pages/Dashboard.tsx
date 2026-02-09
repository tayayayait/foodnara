
import React from "react";
import { MainLayout } from "@/components/layout";
import { 
  PlusCircle, 
  RotateCw, 
  Clock, 
  CheckCircle2, 
  Play, 
  Download, 
  ChevronRight,
  AlertTriangle,
  Database,
  CalendarCheck,
  MoreVertical,
  Activity
} from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useDashboardData } from "@/hooks/useDashboardData";
import { Button } from "@/components/ui/button";

function StatCard({ 
  label, 
  value, 
  subtext, 
  icon: Icon, 
  colorClass 
}: { 
  label: string; 
  value: string | number; 
  subtext?: string; 
  icon: React.ElementType; 
  colorClass: string 
}) {
  return (
    <div className="flex-shrink-0 w-full sm:w-auto sm:flex-1 bg-card p-4 rounded-xl border border-border shadow-sm">
      <Icon className={cn("mb-2 w-6 h-6", colorClass)} />
      <p className="text-xs text-muted-foreground font-medium">{label}</p>
      <p className="text-xl font-bold mt-1 text-foreground">{value}</p>
      {subtext && <p className="text-[10px] text-muted-foreground mt-1">{subtext}</p>}
    </div>
  );
}

export default function Dashboard() {
  const {
    recentExecutions,
    issues,
    todayNew,
    todayChanged,
    lastExecutionTime,
    latestExcelUrl,
    handleManualRun,
    handleDownload
  } = useDashboardData();

  return (
    <MainLayout title="Dashboard" description="System overview and status">
      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Today New" 
          value={todayNew} 
          icon={PlusCircle} 
          colorClass="text-primary" 
        />
        <StatCard 
          label="Changed" 
          value={todayChanged} 
          icon={RotateCw} 
          colorClass="text-amber-500" 
        />
        <StatCard 
          label="Last Execution" 
          value={lastExecutionTime.split(' ').slice(3).join(' ') || '-'} 
          subtext={lastExecutionTime !== '-' ? lastExecutionTime.split(' ').slice(0, 3).join(' ') : 'No history'}
          icon={Clock} 
          colorClass="text-slate-500" 
        />
        <StatCard 
          label="Excel Status" 
          value={latestExcelUrl ? "Ready" : "Pending"} 
          icon={CheckCircle2} 
          colorClass="text-emerald-500" 
        />
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <Button 
          className="flex items-center justify-center gap-2 h-auto py-4 text-base font-bold shadow-lg shadow-primary/20"
          onClick={handleManualRun}
        >
          <Play className="w-5 h-5 fill-current" />
          Manual Run
        </Button>
        <Button 
          variant="outline"
          className="flex items-center justify-center gap-2 h-auto py-4 text-base font-bold bg-card hover:bg-muted"
          onClick={handleDownload}
          disabled={!latestExcelUrl}
        >
          <Download className="w-5 h-5" />
          Export Excel
        </Button>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Recent Runs Section */}
        <section className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Recent Runs</h2>
            <Link to="/runs" className="text-primary text-xs font-semibold hover:underline">View All</Link>
          </div>
          
          <div className="space-y-3">
            {recentExecutions.length === 0 ? (
                <div className="bg-card p-8 rounded-xl border border-border text-center text-muted-foreground">
                    No execution history.
                </div>
            ) : (
                recentExecutions.slice(0, 5).map((execution) => (
                    <div key={execution.id} className="bg-card p-4 rounded-xl border border-border shadow-sm hover:border-primary/50 transition-colors cursor-pointer group">
                        <div className="flex justify-between items-start mb-2">
                        <div>
                            <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">{execution.configName}</h3>
                            <p className="text-[11px] text-muted-foreground">
                                {new Date(execution.startTime).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })} • {execution.triggerType === 'scheduled' ? 'Auto' : 'Manual'}
                            </p>
                        </div>
                        <div className={cn(
                            "px-2 py-1 rounded-full text-[10px] font-bold flex items-center gap-1",
                            execution.status === 'success' && "bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
                            execution.status === 'failed' && "bg-destructive/10 text-destructive",
                            execution.status === 'partial' && "bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400",
                            execution.status === 'running' && "bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400"
                        )}>
                            {execution.status === 'success' && <CheckCircle2 className="w-3 h-3" />}
                            {execution.status === 'failed' && <AlertTriangle className="w-3 h-3" />}
                            {execution.status === 'partial' && <Activity className="w-3 h-3" />}
                            {execution.status.toUpperCase()}
                        </div>
                        </div>
                        <div className="flex gap-4 mt-3 pt-3 border-t border-border">
                        <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                            <span className="text-xs text-muted-foreground">{execution.insertedRecords || 0} New</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                            <span className="text-xs text-muted-foreground">{execution.updatedRecords || 0} Updated</span>
                        </div>
                        </div>
                    </div>
                ))
            )}
          </div>
        </section>

        {/* Issues List Section */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold">Critical Issues</h2>
          {issues.length > 0 ? (
            issues.map((issue) => (
                <div key={issue.id} className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 flex gap-3">
                    <AlertTriangle className="w-5 h-5 text-destructive shrink-0" />
                    <div>
                    <h4 className="text-sm font-bold text-destructive">
                        {issue.status === 'failed' ? 'Execution Failed' : 'Partial Success'}
                    </h4>
                    <p className="text-xs text-destructive/80 mt-1 leading-relaxed line-clamp-2">
                        {issue.errorMessage || "Unknown error occurred during execution."}
                    </p>
                    <p className="text-[10px] text-destructive/60 mt-2 font-medium">
                        {new Date(issue.startTime).toLocaleString()}
                    </p>
                    </div>
                </div>
            ))
          ) : (
            <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/50 rounded-xl p-6 flex flex-col items-center justify-center gap-2 text-center h-48">
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                <h4 className="text-sm font-bold text-emerald-700 dark:text-emerald-400">All Systems Healthy</h4>
                <p className="text-xs text-emerald-600/80 dark:text-emerald-500/80">
                    No critical issues reported in the last 24 hours.
                </p>
            </div>
          )}
        </section>
      </div>

    </MainLayout>
  );
}
