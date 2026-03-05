export type Role = "amil" | "staff" | "staf_sisdur" | "kadiv" | "kepala_divisi" | "direktur";

export interface PermissionSet {
  permohonan?: string[];
  meeting?: string[];
  user?: string[];
  notifikasi?: string[];
  approval?: string[];
  role?: string[];
}

export const PERMISSIONS: Record<string, PermissionSet> = {
  amil: {
    permohonan: ["C", "R", "U", "D"],
    meeting: ["R"],
  },
  staff: {
    permohonan: ["R", "U", "D"],
    meeting: ["C", "R", "U", "D"],
    user: ["R"],
    notifikasi: ["C"],
  },
  staf_sisdur: { // Alias for staff
    permohonan: ["R", "U", "D"],
    meeting: ["C", "R", "U", "D"],
    user: ["R"],
    notifikasi: ["C"],
  },
  kadiv: {
    permohonan: ["R", "U", "D"],
    meeting: ["R"],
    user: ["C", "R", "U", "D"], // Per note 1
    notifikasi: ["C", "R", "U", "D"],
    approval: ["C", "R", "U", "D"],
    role: ["C", "R", "U", "D"], // Per note 1
  },
  kepala_divisi: { // Alias for kadiv
    permohonan: ["R", "U", "D"],
    meeting: ["R"],
    user: ["C", "R", "U", "D"], // Per note 1
    notifikasi: ["C", "R", "U", "D"],
    approval: ["C", "R", "U", "D"],
    role: ["C", "R", "U", "D"], // Per note 1
  },
  direktur: {
    permohonan: ["R", "U", "D"],
    meeting: ["R"],
    user: ["R"],
    notifikasi: ["R"],
    approval: ["C"],
  },
};
