"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, CreditCard, Palette, Bell, Settings as SettingsIcon, Users } from "lucide-react";

type SettingsNavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
};

const SETTINGS_NAV_ITEMS: SettingsNavItem[] = [
  { label: "Profile", href: "/settings/profile", icon: User },
  { label: "Billing", href: "/settings/billing", icon: CreditCard },
  { label: "Appearance", href: "/settings/appearance", icon: Palette },
  { label: "Notifications", href: "/settings/notifications", icon: Bell },
  { label: "Invite & Earn", href: "/settings/invite", icon: Users },
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col md:flex-row gap-6">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-shrink-0 flex-col gap-2">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <SettingsIcon className="h-5 w-5" />
            Settings
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Manage your account and preferences
          </p>
        </div>
        <nav className="space-y-1">
          {SETTINGS_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href === "/settings/profile" && pathname === "/settings");
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition-colors ${
                  isActive
                    ? "bg-white/12 text-white shadow-[0_0_26px_rgba(162,116,255,0.7)]"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Tab Bar */}
      <div className="md:hidden -mx-4 -mt-4 mb-4 overflow-x-auto scrollbar-hide border-b border-white/10">
        <div className="flex gap-1 px-4">
          {SETTINGS_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href === "/settings/profile" && pathname === "/settings");
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-t-xl px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap border-b-2 ${
                  isActive
                    ? "border-purple-500 text-white bg-white/5"
                    : "border-transparent text-white/60 hover:text-white hover:border-white/20"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {children}
      </div>
    </div>
  );
}
