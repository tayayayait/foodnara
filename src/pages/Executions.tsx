import React from "react";
import { MainLayout } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Search, 
  Filter, 
  CheckCircle, 
  XCircle, 
  Clock, 
  RefreshCw,
  Eye,
  Trash2
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { RunDetailSheet } from "./executions/RunDetailSheet";
import { useExecutions } from "@/hooks/useExecutions";
import { ExecutionHistory } from "@/types";

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { icon: React.ElementType; className: string; label: string }> = {
    success: { icon: CheckCircle, className: "bg-success hover:bg-success/80", label: "성공" },
    failed: { icon: XCircle, className: "bg-destructive hover:bg-destructive/80", label: "실패" },
    partial: { icon: Clock, className: "bg-warning hover:bg-warning/80", label: "부분성공" },
    running: { icon: RefreshCw, className: "bg-info hover:bg-info/80", label: "실행중" },
  };
  
  const { icon: Icon, className, label } = config[status] || { icon: Clock, className: "", label: status };
  
  return (
    <Badge className={`gap-1 ${className}`}>
      <Icon className="h-3 w-3" />
      {label}
    </Badge>
  );
}

function ExecutionTypeBadge({ type }: { type: string }) {
  return (
    <Badge variant={type === 'scheduled' ? 'secondary' : 'outline'}>
      {type === 'scheduled' ? '자동' : '수동'}
    </Badge>
  );
}

export default function Executions() {
  const {
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    selectedExecution,
    isSheetOpen,
    setIsSheetOpen,
    loading,
    fetchExecutions,
    filteredExecutions,
    handleRowClick,
    deleteExecution
  } = useExecutions();

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation(); // Stop row click
    await deleteExecution(id);
  };

  const formatDuration = (start: string, end?: string) => {
    if (!end) return "-";
    const duration = new Date(end).getTime() - new Date(start).getTime();
    if (duration < 0) return "-";
    const seconds = Math.floor(duration / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}분 ${remainingSeconds}초`;
  };

  return (
    <MainLayout title="실행 이력" description="수집 작업의 실행 이력을 조회합니다">
      <div className="space-y-6">
        {/* 필터 영역 */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex gap-3 flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="수집 설정명 검색..." 
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="상태 필터" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                <SelectItem value="success">성공</SelectItem>
                <SelectItem value="failed">실패</SelectItem>
                <SelectItem value="partial">부분성공</SelectItem>
                <SelectItem value="running">실행중</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline" onClick={() => fetchExecutions()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            새로고침
          </Button>
        </div>

        {/* 실행 이력 테이블 */}
        <Card>
          <CardHeader>
            <CardTitle>실행 이력 목록</CardTitle>
            <CardDescription>
              총 {filteredExecutions.length}개의 실행 이력
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>수집 설정</TableHead>
                  <TableHead>실행 유형</TableHead>
                  <TableHead>시작 시간</TableHead>
                  <TableHead>소요 시간</TableHead>
                  <TableHead>상태</TableHead>
                  <TableHead className="text-right">처리 결과</TableHead>
                  <TableHead className="text-right">작업</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                    <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                            로딩 중...
                        </TableCell>
                    </TableRow>
                ) : filteredExecutions.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                            실행 이력이 없습니다.
                        </TableCell>
                    </TableRow>
                ) : (
                  filteredExecutions.map((execution) => (
                  <TableRow 
                    key={execution.id} 
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handleRowClick(execution)}
                  >
                    <TableCell className="font-medium">{execution.configName}</TableCell>
                    <TableCell>
                      <ExecutionTypeBadge type={execution.triggerType || 'manual'} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(execution.startTime).toLocaleString('ko-KR')}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDuration(execution.startTime, execution.endTime)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={execution.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="text-sm">
                        <span className="text-success">{execution.insertedRecords || 0}</span>
                        <span className="text-muted-foreground"> / </span>
                        <span className="text-info">{execution.updatedRecords || 0}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        입력/수정
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                            <AlertDialogHeader>
                              <AlertDialogTitle>실행 이력 삭제</AlertDialogTitle>
                              <AlertDialogDescription>
                                정말로 이 실행 이력을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel onClick={(e) => e.stopPropagation()}>취소</AlertDialogCancel>
                              <AlertDialogAction 
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                onClick={(e) => handleDelete(e, execution.id)}
                              >
                                삭제
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                )))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <RunDetailSheet 
        execution={selectedExecution} 
        open={isSheetOpen} 
        onOpenChange={setIsSheetOpen} 
      />
    </MainLayout>
  );
}
