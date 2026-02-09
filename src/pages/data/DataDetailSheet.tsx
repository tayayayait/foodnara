import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RestaurantLicense } from "@/types";
import { Building, FileText, MapPin, Tag } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface DataDetailSheetProps {
  data: RestaurantLicense | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DataDetailSheet({ data, open, onOpenChange }: DataDetailSheetProps) {
  if (!data) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl w-[90vw] overflow-y-auto">
        <SheetHeader className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline">{data.industryType}</Badge>
            <span className="text-sm text-muted-foreground">{data.licenseId}</span>
          </div>
          <SheetTitle className="text-xl">{data.businessName}</SheetTitle>
          <SheetDescription>
            {data.address}
          </SheetDescription>
        </SheetHeader>

        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="mb-4 w-full grid grid-cols-2">
            <TabsTrigger value="basic">기본 정보</TabsTrigger>
            <TabsTrigger value="history">상세 정보</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                   <Building className="h-4 w-4" /> 영업 정보
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-muted-foreground">상태</span>
                  <div className="col-span-2">
                      <Badge variant={data.statusCode === '영업' ? 'default' : 'destructive'}>
                          {data.statusCode}
                      </Badge>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-muted-foreground">인허가일자</span>
                  <span className="col-span-2">{data.permissionDate}</span>
                </div>
                {data.closureDate && (
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-muted-foreground">폐업일자</span>
                      <span className="col-span-2 text-destructive">{data.closureDate}</span>
                    </div>
                )}
                <div className="grid grid-cols-3 gap-2">
                   <span className="text-muted-foreground">전화번호</span>
                   <span className="col-span-2">{data.phoneNumber || '-'}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                   <MapPin className="h-4 w-4" /> 위치 정보
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-muted-foreground">주소</span>
                  <span className="col-span-2 font-medium">{data.address}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                   <span className="text-muted-foreground">좌표 (X, Y)</span>
                   <span className="col-span-2">{data.xCoord || '-'}, {data.yCoord || '-'}</span>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history">
             <Card>
                 <CardHeader className="pb-2">
                     <CardTitle className="text-sm font-medium flex items-center gap-2">
                         <FileText className="h-4 w-4" /> 원본 데이터
                     </CardTitle>
                 </CardHeader>
                 <CardContent>
                     <pre className="text-xs bg-muted p-4 rounded-md overflow-auto max-h-[300px]">
                         {JSON.stringify(data.rawData, null, 2)}
                     </pre>
                 </CardContent>
             </Card>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}
