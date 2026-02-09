
import React, { useState, useEffect } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { FileText, Download, Calendar } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface ExportFile {
  id: string;
  configName: string;
  generatedAt: string;
  fileName: string;
  fileUrl: string;
  recordCount: number;
}

const Exports = () => {
  const [files, setFiles] = useState<ExportFile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
      try {
          setLoading(true);
          // Fetch successful runs that have a file path
          const { data, error } = await (supabase as any)
            .from('runs')
            .select('*')
            .eq('status', 'success')
            .not('file_path', 'is', null)
            .order('start_time', { ascending: false });
            
          if (error) throw error;

          if (data) {
              const mappedFiles = data.map((run: any) => ({
                  id: run.id,
                  configName: run.config_name,
                  generatedAt: run.end_time || run.start_time,
                  fileName: run.file_path.split('/').pop(),
                  fileUrl: run.file_path,
                  recordCount: (run.inserted_records || 0) + (run.updated_records || 0)
              }));
              setFiles(mappedFiles);
          }
      } catch (error) {
          console.error("Error fetching files:", error);
      } finally {
          setLoading(false);
      }
  };

  const handleDownload = (url: string) => {
      window.open(url, '_blank');
  };

  return (
    <MainLayout title="산출물 (Exports)" description="생성된 엑셀 파일 목록을 확인하고 다운로드할 수 있습니다.">
      <div className="space-y-6">
        <Card>
            <CardHeader>
                <CardTitle>파일 목록</CardTitle>
                <CardDescription>총 {files.length}개의 파일이 있습니다.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>파일명</TableHead>
                            <TableHead>생성일시</TableHead>
                            <TableHead>관련 설정</TableHead>
                            <TableHead>레코드 수</TableHead>
                            <TableHead className="text-right">다운로드</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                             <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                    로딩 중...
                                </TableCell>
                             </TableRow>
                        ) : files.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                    생성된 파일이 없습니다.
                                </TableCell>
                             </TableRow>
                        ) : (
                            files.map((file) => (
                                <TableRow key={file.id}>
                                    <TableCell className="font-medium flex items-center gap-2">
                                        <FileText className="h-4 w-4 text-green-600" />
                                        {file.fileName}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <Calendar className="h-3 w-3" />
                                            {new Date(file.generatedAt).toLocaleString('ko-KR')}
                                        </div>
                                    </TableCell>
                                    <TableCell>{file.configName}</TableCell>
                                    <TableCell>{file.recordCount.toLocaleString()}건</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="outline" size="sm" onClick={() => handleDownload(file.fileUrl)}>
                                            <Download className="h-3 w-3 mr-2" />
                                            다운로드
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
};

export default Exports;
