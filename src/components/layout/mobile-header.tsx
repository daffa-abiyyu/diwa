"use client";

import { Bell, ChevronDown, Wallet } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";

type HeaderProps = {
  displayName?: string | null;
  email?: string | null;
  onNotifications: () => void;
  onProfile: () => void;
};

function HeaderContent({
  displayName,
  email,
  onNotifications,
  onProfile,
}: HeaderProps) {
  return (
    <>
      <div className="dashboard-brand">
        <span className="dashboard-brand-icon">
          <Wallet size={23} />
        </span>
        <span>My Wallet</span>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <button
          className="icon-button relative"
          aria-label="Notifications"
          onClick={onNotifications}
        >
          <Bell size={18} />
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="dashboard-profile"
              aria-label="Open settings and account"
            >
              <span className="dashboard-avatar">
                {(displayName || email || "D").slice(0, 2).toUpperCase()}
              </span>
              <ChevronDown size={14} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onProfile}>Settings</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );
}

export function MobileHeader(props: HeaderProps) {
  return (
    <section className="dashboard-welcome flex md:hidden">
      <HeaderContent {...props} />
    </section>
  );
}
