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
  ChevronDownIcon,
  ArchiveIcon,
} from "lucide-react";
import { useSidebar } from "../ui/sidebar-context";
import { BodyText } from "../typography";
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
      <SidebarHeader className="p-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
        <AppTitle labelClassName="group-data-[collapsible=icon]:sr-only" />
      </SidebarHeader>
      <SidebarContent className="px-2">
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
          <button type="button" aria-label="Menu akun" className="mb-4 flex min-h-11 w-full min-w-0 items-center gap-2 rounded-md px-2 hover:bg-secondary group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
            <UserAvatar user={userQuery.data} />

            <BodyText className="flex-1 text-start truncate text-sm group-data-[collapsible=icon]:hidden">
              {userQuery.data?.name}
            </BodyText>

            <ChevronDownIcon className="size-4 group-data-[collapsible=icon]:hidden" />
          </button>
        </AvatarDropdown>

        <SidebarMenu>
          {dashboardMenus.map((item) => {
            return (
              <SidebarMenuItem key={item.title} className="cursor-pointer">
                <NavLink
                  to={item.href}
                  end={item.end}
                  onClick={() => {
                    if (isMobile) setOpenMobile(false);
                  }}
                >
                  {({ isActive }) => (
                    <SidebarMenuButton
                      asChild
                      tooltip={item.title}
                      className={`text-sm group-data-[collapsible=icon]:justify-center
                          ${isActive ? "border-l-2 border-highlight bg-secondary text-foreground font-semibold" : "bg-transparent"}
                        `}
                    >
                      <div className="flex gap-3 items-center w-full">
                        <item.icon aria-hidden="true" className="size-4" />
                        <p className="group-data-[collapsible=icon]:sr-only">{item.title}</p>
                      </div>
                    </SidebarMenuButton>
                  )}
                </NavLink>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenuItem>
          <NavLink to={paths.app.archive.getHref()} onClick={() => setOpenMobile(false)}>
            {({ isActive }) => (
              <SidebarMenuButton asChild
                tooltip={"arsip"}
                className={`text-sm flex gap-3 cursor-pointer group-data-[collapsible=icon]:justify-center ${isActive ? "bg-secondary" : "bg-transparent"}`}
              >
                <span>
                  <ArchiveIcon aria-hidden="true" />
                  <span className="group-data-[collapsible=icon]:sr-only">Arsip</span>
                </span>
              </SidebarMenuButton>
            )}
          </NavLink>
        </SidebarMenuItem>
      </SidebarFooter>
    </Sidebar>
  );
};
