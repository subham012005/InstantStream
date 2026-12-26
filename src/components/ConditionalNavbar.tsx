"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/Navbar";

export default function ConditionalNavbar() {
  const pathname = usePathname();

  if (pathname?.startsWith("/netflix-mirror") || pathname?.startsWith("/watch")) {
    return null;
  }

  return <Navbar />;
}
