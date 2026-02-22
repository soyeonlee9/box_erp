import { Role } from '@/types';

export const ROLES: Record<Role, string> = {
    ARCHETYPE: '본사 (아키타입)',
    DAWON: '내부 파트너 (다원테트라)',
    OUTSOURCE: '외주공장',
};

export const ROUTES = {
    LOGIN: '/login',
    DASHBOARD_ARCHETYPE: '/archetype',
    DASHBOARD_DAWON: '/dawon',
    DASHBOARD_OUTSOURCE: '/outsource',
};
