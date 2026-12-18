import { paths } from "@/config/paths";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "../ui/sidebar";
import type React from "react";
import {
  type LucideProps,
  BookKeyIcon,
  ToolboxIcon,
  ChevronsUpDown,
  ArchiveIcon,
} from "lucide-react";
import { useSidebar } from "../ui/sidebar-context";
import { NavLink, useNavigate } from "react-router";
import { UserAvatar } from "../ui/avatar/user-avatar";
import { AvatarDropdown } from "../ui/popover/avatar-dropdown";
import { useGetUserQuery, useLogout } from "@/lib/auth";
import { useAppStore } from "@/lib/store";
import { AppTitle } from "../ui/text/title";
import { Head } from "../seo/head";

type DashboardMenu = {
  title: string;
  icon: React.ForwardRefExoticComponent<
    Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>
  >;
  href: string;
  end: boolean;
};

const dashboardMenus: DashboardMenu[] = [
  {
    title: "Brankas",
    icon: BookKeyIcon,
    href: paths.app.vault.getHref(),
    end: true,
  },
  {
    title: "Alat",
    icon: ToolboxIcon,
    href: paths.app.tool.getHref(),
    end: false,
  },
  {
    title: "Arsip",
    icon: ArchiveIcon,
    href: paths.app.archive.getHref(),
    end: false,
  },
];

type DashboardLayoutProps = {
  children: React.ReactNode;
};

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  return (
    <>
      <Head title="Dashboard" description="" />
      <SidebarProvider defaultOpen={window.matchMedia("(min-width: 1024px)").matches} className="relative max-w-full overflow-x-clip">
        <AppSidebar />
        <SidebarInset className="min-w-0 max-w-full overflow-x-clip">
          {children}
        </SidebarInset>
      </SidebarProvider>
    </>
  );
};

export const AppSidebar = () => {
  const { isMobile, setOpenMobile } = useSidebar();
  const navigate = useNavigate();

  const userQuery = useGetUserQuery();
  const appStore = useAppStore();
  const { logout } = useLogout();

  return (
    <Sidebar collapsible="icon" className="group">
      <SidebarHeader className="h-16 justify-center border-b px-5 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
        <AppTitle labelClassName="group-data-[collapsible=icon]:sr-only" />
      </SidebarHeader>
      <SidebarContent className="px-2 py-5">
        <nav aria-label="Navigasi utama">
          <SidebarMenu className="gap-1">
            {dashboardMenus.map((item) => (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  asChild
                  tooltip={item.title}
                  className="gap-3 rounded-md px-3 text-muted-foreground transition-colors duration-150 group-data-[collapsible=icon]:justify-center aria-[current=page]:bg-primary/15 aria-[current=page]:font-semibold aria-[current=page]:text-foreground aria-[current=page]:[&_svg]:text-highlight"
                >
                  <NavLink
                    to={item.href}
                    end={item.end}
                    onClick={() => {
                      if (isMobile) setOpenMobile(false);
                    }}
                  >
                    <item.icon aria-hidden="true" />
                    <span className="group-data-[collapsible=icon]:sr-only">{item.title}</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </nav>
      </SidebarContent>
      <SidebarFooter className="border-t">
        <AvatarDropdown
          lock={() => {
            appStore.appCrypto.clear();
          }}
          accountSetting={() => {
            setOpenMobile(false);
            navigate(paths.app.accountSetting.getHref());
          }}
          logout={() => {
            logout();
            navigate(paths.landing.path, { replace: true });
          }}
        >
          <button type="button" aria-label="Menu akun" className="flex min-h-12 cursor-pointer transition-colors w-full min-w-0 items-center gap-2 rounded-md px-2 hover:bg-secondary group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
            <UserAvatar user={userQuery.data} />

            <span className="flex-1 text-start truncate text-sm group-data-[collapsible=icon]:hidden">
              {userQuery.data?.name}
            </span>

            <ChevronsUpDown className="size-4 group-data-[collapsible=icon]:hidden" />
          </button>
        </AvatarDropdown>
      </SidebarFooter>
    </Sidebar>
  );
};
