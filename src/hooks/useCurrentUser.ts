import { useState, useEffect } from "react";

export interface CurrentUser {
  id: number;
  username: string;
  full_name?: string;
  fullName?: string; // Add this to handle backend variety
  email?: string;
  position?: string;
  roles?: string[];
}

/**
 * Hook to read the currently logged-in user from sessionStorage.
 * Returns user data and a display-friendly role label.
 */
export function useCurrentUser() {
  const [user, setUser] = useState<CurrentUser | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("user");
      if (raw) {
        setUser(JSON.parse(raw));
      }
    } catch (_) {}
  }, []);

  // Display the "nama asli" (real name) if available, otherwise fallback to username
  const displayName = user?.fullName || user?.full_name || user?.username || "Pengguna";

  // Ambil initials dari displayName (maks 2 huruf)
  const baseName = user?.full_name || user?.username || "Pengguna";
  const initials = baseName
    .split(" ")
    .slice(0, 2)
    .map((w: string) => w[0])
    .join("")
    .toUpperCase();

  // Role label — cek roles array (dari JWT) atau position
  const roles: string[] = user?.roles ?? [];
  const position = (user?.position ?? "").toLowerCase();

  let roleLabel = "STAFF";
  if (roles.includes("amil") || position.includes("amil")) {
    roleLabel = "AMIL";
  } else if (roles.includes("kepala_divisi") || roles.includes("kadiv") || position.includes("kadiv") || position.includes("kepala_divisi")) {
    roleLabel = "KEPALA DIVISI";
  } else if (roles.includes("direktur") || position.includes("direktur")) {
    roleLabel = "DIREKTUR";
  } else if (roles.includes("staf_sisdur") || roles.includes("staff") || position.includes("staf") || position.includes("staff")) {
    roleLabel = "STAFF";
  }

  return { user, displayName, initials, roleLabel };
}
