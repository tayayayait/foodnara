import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExecutionHistory } from "@/types";
import { CheckCircle, Clock, FileText, XCircle, Download, Mail, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RunDetailSheetProps {
  execution: ExecutionHistory | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RunDetailSheet({ execution, open, onOpenChange }: RunDetailSheetProps) {
  if (!execution) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-2xl w-[90vw] overflow-y-auto">
        <SheetHeader className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant={execution.status === 'success' ? 'default' : execution.status === 'failed' ? 'destructive' : 'secondary'}>
              {execution.status === 'success' ? '성공' : execution.status === 'failed' ? '실패' : '부분성공'}
            </Badge>
            <span className="text-sm text-muted-foreground">{new Date(execution.startTime).toLocaleString('ko-KR')}</span>
          </div>
          <SheetTitle>{execution.configName}</SheetTitle>
          <SheetDescription>
            실행 ID: {execution.id} / 유형: {execution.triggerType === 'scheduled' ? '자동' : '수동'}
          </SheetDescription>
        </SheetHeader>

        <Tabs defaultValue="summary" className="w-full">
          <TabsList className="mb-4 w-full justify-start">
            <TabsTrigger value="summary">요약</TabsTrigger>
            <TabsTrigger value="timeline">타임라인</TabsTrigger>
            <TabsTrigger value="logs">로그</TabsTrigger>
            <TabsTrigger value="files">파일</TabsTrigger>
            <TabsTrigger value="email">이메일</TabsTrigger>
          </TabsList>

          <TabsContent value="summary" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">처리 결과</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="text-2xl font-bold">{(execution.insertedRecords || 0 + execution.updatedRecords || 0).toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">전체 처리 수</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">소요 시간</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="text-2xl font-bold">
                    {execution.endTime 
                      ? `${Math.floor((new Date(execution.endTime).getTime() - new Date(execution.startTime).getTime()) / 1000)}초`
                      : '-'}
                  </div>
                  <p className="text-xs text-muted-foreground">전체 실행 시간</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-medium">데이터 상세</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="space-y-2">
                   <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">신규 데이터 (Insert)</span>
                      <span className="font-medium text-success">+{execution.insertedRecords}</span>
                   </div>
                   <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">변경 데이터 (Update)</span>
                      <span className="font-medium text-info">~{execution.updatedRecords}</span>
                   </div>
                   <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">실패 데이터 (Fail)</span>
                      <span className="font-medium text-destructive">!0</span>
                   </div>
                </div>
              </CardContent>
            </Card>
            
            {execution.errorMessage && (
               <div className="bg-destructive/10 text-destructive p-4 rounded-md text-sm">
                  <strong>오류 메시지:</strong> {execution.errorMessage}
               </div>
            )}
          </TabsContent>

          <TabsContent value="timeline">
            <div className="relative pl-6 border-l-2 border-muted space-y-8 my-6">
              {[
                { title: 'API 데이터 수집', status: 'done', desc: '공공데이터포털 API 호출 완료' },
                { title: '데이터 정제 및 검증', status: 'done', desc: '스키마 유효성 검사 완료' },
                { title: '변경분 산출', status: 'done', desc: '기존 DB와 비교하여 Diff 생성' },
                { title: '엑셀 파일 생성', status: 'done', desc: '일일 보고서.xlsx 생성 완료' },
                { title: '이메일 발송', status: execution.status === 'success' ? 'done' : 'failed', desc: '운영자에게 결과 리포트 전송' }
              ].map((step, i) => (
                <div key={i} className="relative">
                  <span className={`absolute -left-[31px] bg-background border-2 w-4 h-4 rounded-full flex items-center justify-center 
                    ${step.status === 'done' ? 'border-primary' : 'border-destructive'}`}>
                    {step.status === 'done' && <div className="w-2 h-2 bg-primary rounded-full" />}
                  </span>
                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold">{step.title}</h4>
                    <p className="text-xs text-muted-foreground">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="logs">
            <Card className="bg-muted font-mono text-xs">
              <ScrollArea className="h-[400px] p-4">
                <div className="space-y-1">
                   {/* Mock Logs */}
                   <p className="text-muted-foreground">[INFO] {new Date(execution.startTime).toISOString()} - Job Started</p>
                   <p className="text-muted-foreground">[INFO] {new Date(execution.startTime).toISOString()} - Fetching data from API...</p>
                   {execution.status === 'failed' && (
                      <p className="text-destructive">[ERROR] {new Date(execution.endTime || '').toISOString()} - Connection Timeout</p>
                   )}
                   {execution.status === 'success' && (
                      <p className="text-success">[INFO] {new Date(execution.endTime || '').toISOString()} - Job Completed Successfully</p>
                   )}
                </div>
              </ScrollArea>
            </Card>
          </TabsContent>

          <TabsContent value="files">
             {execution.filePath || execution.logDetails?.file_url ? (
                 <div className="border rounded-md p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <div className="p-2 bg-green-100 rounded text-green-700">
                          <FileText className="h-6 w-6" />
                       </div>
                       <div>
                          <p className="font-medium text-sm">
                            {execution.filePath?.split('/').pop() || execution.logDetails?.file_url?.split('/').pop() || 'Generated_File.xlsx'}
                          </p>
                          <p className="text-xs text-muted-foreground">생성완료</p>
                       </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => window.open(execution.filePath || execution.logDetails?.file_url, '_blank')}>
                       <Download className="h-4 w-4 mr-2" />
                       다운로드
                    </Button>
                 </div>
             ) : (
                <div className="text-center py-8 text-muted-foreground">
                    생성된 파일이 없습니다.
                </div>
             )}
          </TabsContent>
          
          <TabsContent value="email">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">발송 내역</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                   <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">수신자</span>
                      <span className="text-sm font-medium">operator@example.com</span>
                   </div>
                   <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">상태</span>
                      <Badge variant="outline" className="gap-1">
                         <Mail className="h-3 w-3" /> 발송완료
                      </Badge>
                   </div>
                </CardContent>
              </Card>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}
