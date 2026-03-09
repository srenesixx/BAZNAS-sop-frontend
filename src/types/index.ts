export interface User {
    id: number;
    user_id?: string;
    username: string;
    email: string;
    full_name?: string;
    fullName?: string;
    position: string;
    division: string;
    is_active: boolean;
    isActive?: boolean;
    role: string | string[]; // Can be an array of roles depending on the backend response
}

export interface Pengajuan {
    id: string;
    title: string;
    document_number: string;
    division: string;
    status: 'draft' | 'submitted' | 'approved' | 'declined' | 'proceed';
    submitter_id: string;
    created_at: string;
    updated_at: string;
}

export interface PengajuanDetail extends Pengajuan {
    description: string;
    approved_at?: string;
    reviewer_notes?: string;
    submitter_username?: string;
}

export interface Meeting {
    id: string;
    meeting_id?: string;
    title?: string;
    subject?: string;
    type: string;
    meeting_date: string;
    time: string;
    endTime?: string;
    location: string;
    status: 'scheduled' | 'done' | 'cancelled';
    participants_count?: number;
}

export interface MeetingParticipant {
    id: number;
    user_id?: string | number;
    guest_name?: string;
    role?: string;
}

export interface MeetingDetail extends Meeting {
    description?: string;
    agenda?: string;
    notes?: string;
    sopId?: number;
    sopRequestId?: number;
    organizerId?: number;
    participants?: MeetingParticipant[];
}

export interface Notification {
    id: number;
    title: string;
    message: string;
    notificationType: string;
    isRead: boolean;
    createdAt: string;
}

export type RoleAbility = 'C' | 'R' | 'U' | 'D' | 'NONE';

import { PERMISSIONS } from '../lib/rbac';

// Helper function to verify permissions based on role array
export const hasPermission = (
    userRoles: string | string[] | null | undefined,
    module: 'Permohonan' | 'Approval' | 'Meeting' | 'User' | 'Notifikasi' | 'Role',
    ability: RoleAbility
): boolean => {
    if (!userRoles) return false;
    const rolesArray = Array.isArray(userRoles) ? userRoles : [userRoles];

    for (const role of rolesArray) {
        if (!role) continue;
        
        const roleStr = String(role).toLowerCase().trim();
        if (roleStr === 'admin') return true;

        const perms = PERMISSIONS[roleStr as keyof typeof PERMISSIONS];
        if (!perms) continue;

        const moduleKey = module.toLowerCase() as keyof typeof perms;
        const modulePerms = perms[moduleKey];
        
        if (modulePerms && (modulePerms.includes(ability) || modulePerms.includes('*'))) {
            return true;
        }
    }

    return false;
};
