"use client";

import type { ComponentType, ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, MessageCircle, Sparkles, Settings, MessageSquare, Image as ImageIcon, Lock, Shield, ArrowLeft, ExternalLink, ChevronLeft, ChevronRight, User, Gift } from "lucide-react";
import { getUserSubscription, canAccessGallery } from "@/app/lib/subscription";
import { useEffect, useState } from "react";
import Image from "next/image";
import { GemBalance } from "@/app/components/gem-balance";

type NavItem = {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  requiresUpgrade?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/dashboard", icon: Home },
  { label: "Characters", href: "/characters", icon: Users },
  { label: "Chats", href: "/chats", icon: MessageSquare },
  { label: "Rizz Coach", href: "/rizz-coach", icon: Sparkles },
  { label: "Community", href: "/community", icon: MessageCircle },
  { label: "Private Gallery", href: "/gallery", icon: ImageIcon, requiresUpgrade: true },
  { label: "Invite & Earn", href: "/invite", icon: Gift },
  { label: "Settings", href: "/settings", icon: Settings },
];

const ADMIN_NAV_ITEMS: NavItem[] = [
  { label: "Admin", href: "/admin/characters", icon: Shield },
];

export function LeftNavShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [subscription, setSubscription] = useState(() => {
    if (typeof window !== 'undefined') {
      return getUserSubscription();
    }
    return null;
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setSubscription(getUserSubscription());
    }
  }, [pathname]); // Re-check on route change

  // Hide nav shell on login page
  const hideNavRoutes = ['/login'];
  const shouldHideNav = hideNavRoutes.includes(pathname);

  if (shouldHideNav) {
    return <>{children}</>;
  }

  const mainGlow =
    "pointer-events-none absolute inset-x-[-80px] top-[-80px] h-64 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.2)_0,_transparent_60%)]";

  return (
    <div className="relative min-h-screen bg-[#3b1e5a] bg-[radial-gradient(circle_at_top,_#5a2d82_0,_#3b1e5a_40%,_#14051f_100%)] text-[#f6f1ff]" style={{ transform: 'none', overflow: 'visible' }}>
      {/* Desktop left sidebar */}
      <aside className={`pointer-events-auto fixed inset-y-0 left-0 z-30 hidden border-r border-white/10 bg-black/30 shadow-[0_0_40px_rgba(0,0,0,0.7)] backdrop-blur-2xl md:flex md:flex-col transition-all duration-300 ${
        isCollapsed ? 'w-20 px-2 py-6' : 'w-64 px-4 py-6'
      }`}>
        {/* Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-6 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-black/60 text-white shadow-lg backdrop-blur-sm transition hover:bg-black/80"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>

        {/* Logo */}
        <Link href="/dashboard" className="mb-6 px-1 flex justify-center">
          {isCollapsed ? (
            <Image
              src="/Adobe Express - file.png"
              alt="Velvet Logo"
              width={32}
              height={32}
              className="h-8 w-8 object-contain"
            />
          ) : (
            <div className="flex items-center gap-2">
              <Image
                src="/Adobe Express - file.png"
                alt="Velvet Logo"
                width={24}
                height={24}
                className="h-6 w-6 object-contain"
              />
              <div>
                <p className="text-[0.7rem] uppercase tracking-[0.22em] text-white/45">
                  Velvet
                </p>
                <p className="mt-1 text-sm font-medium text-white/90">
                  Private, calm, always on.
                </p>
              </div>
            </div>
          )}
        </Link>

        {/* Gem Balance + Store link - Desktop only when not collapsed */}
        {!isCollapsed && (
          <div className="mb-4 flex flex-col gap-2">
            <GemBalance />
            <Link
              href="/store"
              className="text-xs text-purple-300/80 hover:text-purple-200 transition-colors"
            >
              Refill gems →
            </Link>
          </div>
        )}

        <nav className="space-y-1 text-sm">
          {[...NAV_ITEMS.filter(item => item.href !== "/settings"), ...ADMIN_NAV_ITEMS].map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            
            const isLocked = item.requiresUpgrade && subscription && !canAccessGallery(subscription);

            return (
              <Link 
                key={item.href} 
                href={isLocked ? "/pricing" : item.href} 
                className="block"
                title={isLocked ? "Upgrade to access Private Gallery" : undefined}
              >
                <div
                  className={`flex items-center rounded-2xl px-3 py-2.5 transition-colors ${
                    isCollapsed ? 'justify-center' : 'gap-3'
                  } ${
                    active
                      ? "bg-white/12 text-white shadow-[0_0_26px_rgba(162,116,255,0.7)]"
                      : isLocked
                      ? "text-white/40 hover:bg-white/5"
                      : "text-white/70 hover:bg-white/5 hover:text-white"
                  }`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                      active
                        ? "border-white/70 bg-white/15"
                        : isLocked
                        ? "border-white/10 bg-white/5"
                        : "border-white/15 bg-white/5"
                    }`}
                  >
                    {isLocked ? (
                      <Lock className="h-4 w-4" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </div>
                  {!isCollapsed && <span>{item.label}</span>}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-4">
          <Link href="/settings" className="block" title={isCollapsed ? "Settings" : undefined}>
            <div className={`flex items-center rounded-2xl px-3 py-2 text-sm text-white/65 transition-colors hover:bg-white/5 hover:text-white ${
              isCollapsed ? 'justify-center' : 'gap-3'
            }`}>
              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5">
                <Settings className="h-4 w-4" />
              </div>
              {!isCollapsed && <span>Settings</span>}
            </div>
          </Link>
        </div>
      </aside>

      {/* Main content area: spans from sidebar to right edge on desktop */}
      <div className={`relative flex min-h-screen transition-all duration-300 ${
        isCollapsed ? 'md:ml-20' : 'md:ml-64'
      }`}>
        <div className="relative flex w-full flex-1 flex-col px-4 pb-20 md:pb-10 pt-4 md:pt-6 sm:px-6 md:pt-10">
          <div className={mainGlow} />

          <main className="relative flex-1 rounded-3xl border border-white/10 bg-[#1a0f2b]/90 p-4 shadow-[0_0_40px_rgba(0,0,0,0.7)] backdrop-blur-2xl sm:p-6">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile bottom tab bar - sticky on mobile */}
      {/* Hide tab bar on chat pages */}
      {!pathname.startsWith('/character/') && (
        <nav className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-[100] h-16 border-t border-zinc-800 bg-zinc-950/95 backdrop-blur-xl shadow-[0_-10px_30px_rgba(0,0,0,0.9)] md:hidden">
          <div className="mx-auto flex h-full max-w-[480px] items-center justify-around px-2 pb-safe">
            {/* Home */}
            <Link
              href="/dashboard"
              className="flex flex-1 flex-col items-center justify-center gap-1"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                  pathname === "/dashboard"
                    ? "bg-white/15 text-white"
                    : "text-white/60"
                }`}
              >
                <Home className="h-5 w-5" />
              </div>
              <span className={`text-[0.65rem] leading-none ${
                pathname === "/dashboard" ? "text-white" : "text-white/60"
              }`}>
                Home
              </span>
            </Link>

            {/* Chat - with notification badge */}
            <Link
              href="/chats"
              className="relative flex flex-1 flex-col items-center justify-center gap-1"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                  pathname.startsWith("/chats")
                    ? "bg-white/15 text-white"
                    : "text-white/60"
                }`}
              >
                <MessageCircle className="h-5 w-5" />
                {/* Notification badge - you can add logic to show/hide based on unread count */}
                <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-purple-500 border-2 border-zinc-950" />
              </div>
              <span className={`text-[0.65rem] leading-none ${
                pathname.startsWith("/chats") ? "text-white" : "text-white/60"
              }`}>
                Chat
              </span>
            </Link>

            {/* Characters */}
            <Link
              href="/characters"
              className="flex flex-1 flex-col items-center justify-center gap-1"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                  pathname.startsWith("/characters")
                    ? "bg-white/15 text-white"
                    : "text-white/60"
                }`}
              >
                <Users className="h-5 w-5" />
              </div>
              <span className={`text-[0.65rem] leading-none ${
                pathname.startsWith("/characters") ? "text-white" : "text-white/60"
              }`}>
                Characters
              </span>
            </Link>

            {/* Rizz Coach */}
            <Link
              href="/rizz-coach"
              className="flex flex-1 flex-col items-center justify-center gap-1"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                  pathname.startsWith("/rizz-coach")
                    ? "bg-white/15 text-white"
                    : "text-white/60"
                }`}
              >
                <Sparkles className="h-5 w-5" />
              </div>
              <span className={`text-[0.65rem] leading-none ${
                pathname.startsWith("/rizz-coach") ? "text-white" : "text-white/60"
              }`}>
                Rizz
              </span>
            </Link>

            {/* Invite & Earn */}
            <Link
              href="/invite"
              className="flex flex-1 flex-col items-center justify-center gap-1"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                  pathname.startsWith("/invite")
                    ? "bg-white/15 text-white"
                    : "text-white/60"
                }`}
              >
                <Gift className="h-5 w-5" />
              </div>
              <span className={`text-[0.65rem] leading-none ${
                pathname.startsWith("/invite") ? "text-white" : "text-white/60"
              }`}>
                Invite
              </span>
            </Link>

            {/* Profile - Links to settings/profile */}
            <Link
              href="/settings/profile"
              className="flex flex-1 flex-col items-center justify-center gap-1"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                  pathname.startsWith("/settings")
                    ? "bg-white/15 text-white"
                    : "text-white/60"
                }`}
              >
                <User className="h-5 w-5" />
              </div>
              <span className={`text-[0.65rem] leading-none ${
                pathname.startsWith("/settings") ? "text-white" : "text-white/60"
              }`}>
                Profile
              </span>
            </Link>
          </div>
        </nav>
      )}
    </div>
  );
}

