"use client";
import { Activity, History, Layers, MonitorPlay, Settings, Video } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [["/", "Status", Activity], ["/studio", "Studio", Video], ["/obs", "OBS", MonitorPlay], ["/overlays", "Overlay", Layers], ["/history", "Riwayat", History], ["/manage", "Kelola", Settings]] as const;

export function Nav() {
  const path = usePathname();
  if (path === "/login" || path.startsWith("/overlay/")) return null;
  return (
    <nav aria-label="Utama" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-[#E5E7EB] bg-white pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-44 md:flex-col md:border-r md:border-t-0 md:p-3">
      {links.map(([href, label, Icon]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={`flex flex-1 flex-col items-center gap-1 rounded-lg p-2 text-xs md:flex-none md:flex-row md:gap-3 md:text-sm ${path === href ? "bg-[#F1F3F5] font-semibold" : "text-[#737373]"}`}>
          <Icon size={20} aria-hidden />{label}
        </Link>
      ))}
      <form action="/api/v1/auth/logout" method="post" className="flex md:mt-auto">
        <button className="p-2 text-xs text-[#737373] md:text-sm">Keluar</button>
      </form>
    </nav>
  );
}
