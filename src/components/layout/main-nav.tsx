
'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks } from "@/lib/nav-links";
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar";
import { useAppContext } from "@/context/app-context";
import type { navLink } from "@/lib/nav-links";

export function MainNav() {
  const pathname = usePathname();
  const { t } = useAppContext();

  const getTranslatedName = (link: navLink): string => {
    const key = link.name.toLowerCase().replace(/ & /g, '_').replace(/ /g, '_') as keyof ReturnType<typeof t>;
    return t(key);
  }

  return (
    <SidebarMenu>
      {navLinks.map((link) => (
        <SidebarMenuItem key={link.href}>
          <SidebarMenuButton
            asChild
            isActive={pathname === link.href}
            tooltip={getTranslatedName(link)}
            variant="default"
          >
            <Link href={link.href}>
              <link.icon />
              <span>{getTranslatedName(link)}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
