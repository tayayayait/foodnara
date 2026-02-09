import { MainLayout } from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Search, 
  Download, 
  Eye,
  Filter
} from "lucide-react";
import { useState } from "react";
import { DataDetailSheet } from "./data/DataDetailSheet";
import { supabase } from "@/integrations/supabase/client";
import { RestaurantLicense } from "@/types";
import React from "react";

export default function Data() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedData, setSelectedData] = useState<RestaurantLicense | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [data, setData] = useState<RestaurantLicense[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Fetch data
  React.useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
        setLoading(true);
        const { data: rows, error } = await (supabase as any)
            .from('restaurant_licenses')
            .select('*')
            .order('last_updated', { ascending: false })
            .limit(100);

        if (error) throw error;

        if (rows) {
            setData(rows.map((row: any) => ({
                licenseId: row.license_id,
                businessName: row.business_name,
                address: row.address,
                industryType: row.industry_type,
                statusCode: row.status_code,
                permissionDate: row.permission_date,
                closureDate: row.closure_date,
                phoneNumber: row.phone_number,
                xCoord: row.x_coord,
                yCoord: row.y_coord,
                lastUpdated: row.last_updated,
                rawData: row.raw_data
            })));
        }
    } catch (error) {
        console.error("Failed to fetch data:", error);
    } finally {
        setLoading(false);
    }
  };

  const filteredData = data.filter(item => 
      item.businessName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.licenseId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleRowClick = (data: RestaurantLicense) => {
    setSelectedData(data);
    setIsSheetOpen(true);
  };

  return (
    <MainLayout title="수집 데이터" description="수집된 데이터를 조회하고 관리합니다">
      <div className="space-y-6">
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
            <TabsTrigger value="all">전체 목록</TabsTrigger>
            <TabsTrigger value="closed">폐업 목록</TabsTrigger>
          </TabsList>

          <div className="my-6 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
            <div className="flex flex-wrap gap-2 flex-1">
               <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="업소명, 인허가번호, 주소 검색..." 
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
               </div>
               <Button variant="outline" size="icon" onClick={() => fetchData()}>
                   <Filter className="h-4 w-4" />
               </Button>
            </div>
            <Button variant="outline">
               <Download className="h-4 w-4 mr-2" />
               엑셀 다운로드
            </Button>
          </div>

          <TabsContent value="all" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>수집 목록</CardTitle>
                <CardDescription>
                  총 {filteredData.length}개의 데이터가 있습니다.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>업소명</TableHead>
                      <TableHead>인허가번호</TableHead>
                      <TableHead>업종</TableHead>
                      <TableHead>상태</TableHead>
                      <TableHead>인허가일자</TableHead>
                      <TableHead>주소</TableHead>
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
                    ) : filteredData.length === 0 ? (
                      <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                              수집된 데이터가 없습니다.
                          </TableCell>
                      </TableRow>
                    ) : (
                      filteredData.map((item) => (
                      <TableRow 
                        key={item.licenseId}
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => handleRowClick(item)}
                      >
                        <TableCell className="font-medium">
                          {item.businessName}
                        </TableCell>
                        <TableCell>
                          <code className="px-2 py-1 bg-muted rounded text-sm">
                            {item.licenseId}
                          </code>
                        </TableCell>
                        <TableCell>{item.industryType}</TableCell>
                        <TableCell>
                            <span className={`px-2 py-1 rounded text-xs ${item.statusCode === '영업' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {item.statusCode}
                            </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {item.permissionDate}
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate" title={item.address}>
                          {item.address}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    )))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="closed">
              <div className="text-center py-8 text-muted-foreground">
                  폐업 목록 기능 준비 중입니다. (전체 목록에서 상태 필터링 가능)
              </div>
          </TabsContent>
        </Tabs>
      </div>

      <DataDetailSheet 
        data={selectedData} 
        open={isSheetOpen} 
        onOpenChange={setIsSheetOpen} 
      />
    </MainLayout>
  );
}
