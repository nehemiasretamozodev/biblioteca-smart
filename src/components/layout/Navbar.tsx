"use client";

import { Menu } from "lucide-react";
import UserMenu from "./UserMenu";

interface NavbarProps {
  onOpenMenu: () => void;
}

export default function Navbar({
  onOpenMenu,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5">

      <div className="flex items-center gap-4">

        <button
          onClick={onOpenMenu}
          aria-label="Abrir menú"
          className="text-slate-600 lg:hidden"
        >
          <Menu size={21} />
        </button>

        <span className="text-[13px] text-slate-500">
          Biblioteca Smart
        </span>

      </div>

      <UserMenu />

    </header>
  );
}