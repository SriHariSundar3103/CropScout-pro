
'use client';
import * as React from "react";
import Link from "next/link";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarInset,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Mic } from "lucide-react";
import { MainNav } from "./main-nav";
import { UserNav } from "./user-nav";
import { VoiceAgent } from "./voice-agent";
import { GlobalSearch } from "./global-search";
import { FarmerLogo } from "../icons/FarmerLogo";

function NavWrapper({ children }: { children: React.ReactNode }) {
    const { setOpen, setOpenMobile, isMobile } = useSidebar();
    
    const handleClick = () => {
        if (isMobile) {
            setOpenMobile(false);
        } else {
            setOpen(false);
        }
    };

    return <div onClick={handleClick}>{children}</div>;
}


export function DashboardLayout({
  children,
  pageTitle,
}: {
  children: React.ReactNode;
  pageTitle: string;
}) {
  return (
    <SidebarProvider>
      <Sidebar variant="sidebar" collapsible="offcanvas">
        <SidebarHeader>
          <Button asChild variant="default" className="h-10 w-full justify-start gap-3 px-3 text-lg font-bold bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90">
            <Link href="/">
             <div className="flex size-7 items-center justify-center rounded-md bg-green-500/20">
                <FarmerLogo className="size-5 text-green-300" />
             </div>
            <span className="group-data-[collapsible=icon]:hidden font-headline">CropScout Pro</span>
            </Link>
          </Button>
        </SidebarHeader>
        <SidebarContent>
            <NavWrapper>
                <MainNav />
            </NavWrapper>
        </SidebarContent>
      </Sidebar>

      <SidebarInset>
        <div className="flex h-full flex-col">
            <header className="flex h-[60px] shrink-0 items-center justify-between border-b px-6">
            <div className="flex items-center gap-4">
                <SidebarTrigger />
                <h1 className="font-headline text-2xl font-semibold tracking-tight text-foreground">
                {pageTitle}
                </h1>
            </div>
            <div className="flex items-center gap-4">
                <GlobalSearch />
                <VoiceAgent />
                <UserNav />
            </div>
            </header>
            <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
              {children}
            </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
