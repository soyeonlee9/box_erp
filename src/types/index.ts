export type Role = 'ARCHETYPE' | 'DAWON' | 'OUTSOURCE';

export interface User {
    id: string;
    name: string;
    role: Role;
    factoryName?: string; // For Dawon and Outsource
}

export interface Order {
    id: string;
    productName: string;
    quantity: number;
    status: 'PENDING' | 'IN_PRODUCTION' | 'COMPLETED' | 'SHIPPED';
    assignedTo?: string; // Factory ID
    createdAt: string;
    updatedAt: string;
}
