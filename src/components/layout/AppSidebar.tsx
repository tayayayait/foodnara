import { 
  LayoutDashboard, 
  History, 
  Database, 
  Download,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const mainMenuItems = [
  { title: "대시보드", url: "/", icon: LayoutDashboard },
  { title: "실행 이력", url: "/runs", icon: History },
  { title: "수집 데이터", url: "/data", icon: Database },
  { title: "산출물", url: "/exports", icon: Download },
];

const systemMenuItems = [
   // Keeping these for now if needed, or merging? 
   // Spec doesn't explicitly ban them but "Monitoring" was there.
   // I'll keep Logs/Monitoring accessible if they exist, maybe under a "System" group or just hide them for now if not in spec?
   // Spec mentions "API 로그" in 4.1 but let's see... 
   // Actually the spec says:
   // - 대시보드 /
   // - 실행 이력 /runs
   // - 데이터 /data
   // - 산출물 /exports
   // - 설정 /settings
   // - 사용자/권한 /users
   // - 감사 로그 /audit
   // It does NOT list "Logs" or "Monitoring" in the high level IA in 3.1.
   // However, "Logs" are mentioned in "Run Detail Sheet". 
   // "Monitoring" might be extra.
   // I will align with spec 3.1 closely. 
   // "수집 설정" (/configs) is likely merging into /settings.
];

export function AppSidebar() {
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sidebar-primary">
            <Database className="h-5 w-5 text-sidebar-primary-foreground" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-bold text-sidebar-foreground">식품안전나라</span>
              <span className="text-xs text-sidebar-muted">데이터 수집 운영</span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-muted text-xs uppercase tracking-wider px-2">
            {!isCollapsed && "메인 메뉴"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <NavLink 
                      to={item.url} 
                      end={item.url === "/"}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sidebar-foreground transition-colors",
                        "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      )}
                      activeClassName="bg-sidebar-primary text-sidebar-primary-foreground"
                    >
                      <item.icon className="h-5 w-5 shrink-0" />
                      {!isCollapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-2 border-t border-sidebar-border">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={toggleSidebar}
          className="w-full h-9 text-sidebar-foreground hover:bg-sidebar-accent"
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
