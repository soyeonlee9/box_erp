export type SystemRole = 'ARCHETYPE' | 'DAWON' | 'OUTSOURCE';

export type PermissionLevel = 'admin' | 'editor' | 'viewer';

export interface UserAccount {
    id: string;
    username: string; // 로그인 ID
    password?: string; // 시스템 상에서 데모로 보여주기 위한 비밀번호 필드 (실제 프로덕션에서는 해싱됨)
    name: string; // 실명 혹은 부서명
    role: SystemRole; // 소속 카테고리
    permissionLevel: PermissionLevel; // 구체적 권한 등급
    factoryId?: string; // 공장 소속일 경우 (DAWON/OUTSOURCE) 연결된 공장 ID
    isActive: boolean; // 활성화(사용가능 여부)
    lastLoginAd?: string; // 마지막 로그인 (옵션)
    createdAt: string;
}
