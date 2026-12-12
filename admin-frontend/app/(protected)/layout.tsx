import { Suspense } from "react"
import { cookies } from "next/headers"
import { SessionProvider } from "@/lib/session-provider"
import { requireUser } from "@/lib/dal"

import { AppSidebar, AppSidebarSkeleton } from "@/components/app-sidebar"
import { PriceSyncListener } from "@/components/price-sync-listener"
import { SidebarSession } from "@/components/sidebar-session"
import { SiteHeader } from "@/components/site-header"
import { TooltipProvider } from "@/components/ui/tooltip"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Toaster } from "@/components/ui/sonner"

const SIDEBAR_STYLE = {
  "--sidebar-width": "calc(var(--spacing) * 72)",
  "--header-height": "calc(var(--spacing) * 12)",
} as React.CSSProperties

/** The cookie `SidebarProvider` writes each time the sidebar is opened or
 *  collapsed. It only writes it; reading it back is the layout's job. */
const SIDEBAR_COOKIE_NAME = "sidebar_state"

export default async function AuthShell({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <TooltipProvider>
      <Suspense
        fallback={
          <SidebarProvider style={SIDEBAR_STYLE}>
            <AppSidebarSkeleton />
          </SidebarProvider>
        }
      >
        <GetUserWrapper>
          <SidebarSession>
            <AppSidebar variant="inset" />
            <PriceSyncListener />
          </SidebarSession>
          <SidebarInset className="min-w-0 overflow-x-hidden">
            <SiteHeader />
            <main className="p-4 lg:px-8">{children}</main>
            <Toaster />
          </SidebarInset>
        </GetUserWrapper>
      </Suspense>
    </TooltipProvider>
  )
}

/**
 * Reads the session and the sidebar's saved state, so it streams in behind the
 * boundary — which is why the `SidebarProvider` lives here and not around it.
 */
async function GetUserWrapper({ children }: { children: React.ReactNode }) {
  const [session, cookieStore] = await Promise.all([requireUser(), cookies()])

  // No cookie yet — a first visit — means open.
  const sidebarOpen = cookieStore.get(SIDEBAR_COOKIE_NAME)?.value !== "false"

  return (
    <SessionProvider session={session}>
      <SidebarProvider defaultOpen={sidebarOpen} style={SIDEBAR_STYLE}>
        {children}
      </SidebarProvider>
    </SessionProvider>
  )
}
