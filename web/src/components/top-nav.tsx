"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, MessageCircle, Settings, Plus } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getConversations } from "@/lib/services/chatService";

const items = [
  { href: "/home", label: "Dashboard", icon: LayoutDashboard },
  { href: "/post", label: "Post Ride", icon: Plus },
  { href: "/matches", label: "Matches", icon: Users },
  { href: "/messages", label: "Messages", icon: MessageCircle },
  { href: "/settings", label: "Settings", icon: Settings },
];

/** Desktop navigation: a single top bar replaces the old left sidebar. */
export function TopNav() {
  const pathname = usePathname();
  const { profile } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnread = useCallback(async () => {
    if (!profile) return;
    try {
      const convs = await getConversations(profile.id);
      setUnreadCount(convs.reduce((sum, c) => sum + (c.unread_count || 0), 0));
    } catch {
      // Non-critical
    }
  }, [profile]);

  useEffect(() => {
    const t = setTimeout(() => void fetchUnread(), 0);
    const i = setInterval(() => void fetchUnread(), 30_000);
    return () => {
      clearTimeout(t);
      clearInterval(i);
    };
  }, [fetchUnread]);

  return (
    <header className="hidden h-16 shrink-0 items-center gap-6 border-b border-slate-200/70 bg-white px-6 md:flex">
      <Link href="/home" className="text-2xl font-bold tracking-tight text-[#0052FF]">
        Knot
      </Link>
      <nav aria-label="Main" className="flex min-w-0 flex-1 items-center gap-1">
        {items.map((it) => {
          const isActive = pathname === it.href || pathname.startsWith(`${it.href}/`);
          const Icon = it.icon;
          return (
            <Link
              key={it.href}
              href={it.href}
              aria-current={isActive ? "page" : undefined}
              aria-label={it.label}
              title={it.label}
              className={[
                "relative flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition-colors lg:px-4",
                isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
              ].join(" ")}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden whitespace-nowrap lg:inline">{it.label}</span>
              {it.href === "/messages" && unreadCount > 0 && (
                <span className="ml-1 rounded-full bg-[#0052FF] px-1.5 text-[10px] font-bold text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <Link href="/profile" aria-label="Your profile" className="flex shrink-0 items-center gap-2 rounded-full p-1 hover:bg-slate-100 lg:pr-3">
        <Avatar className="h-8 w-8">
          <AvatarImage src={profile?.photo_url || undefined} />
          <AvatarFallback className="bg-indigo-50 text-xs font-medium text-indigo-600">
            {profile?.first_name?.[0] || "U"}
          </AvatarFallback>
        </Avatar>
        <span className="hidden whitespace-nowrap text-sm font-medium text-slate-800 lg:inline">
          {profile?.first_name
            ? `${profile.first_name}${profile.last_name ? ` ${profile.last_name}` : ""}`
            : "Your profile"}
        </span>
      </Link>
    </header>
  );
}
