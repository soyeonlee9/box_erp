import { OrderStatus } from '@/types/BoxOrder';

interface BadgeProps {
    status: OrderStatus;
    className?: string;
    size?: 'sm' | 'md' | 'lg';
}

export function StatusBadge({ status, className = '', size = 'md' }: BadgeProps) {
    let colorStyles = '';
    let dotStyles = '';

    switch (status) {
        case '발주 대기':
            colorStyles = 'bg-amber-50 text-amber-700 border-amber-200/60 shadow-amber-100/50';
            dotStyles = 'bg-amber-500';
            break;
        case '생산 중':
            colorStyles = 'bg-blue-50 text-blue-700 border-blue-200/60 shadow-blue-100/50';
            dotStyles = 'bg-blue-500 animate-pulse';
            break;
        case '생산 완료':
            colorStyles = 'bg-emerald-50 text-emerald-700 border-emerald-200/60 shadow-emerald-100/50';
            dotStyles = 'bg-emerald-500';
            break;
    }

    const sizeStyles = {
        sm: 'text-[11px] px-2 py-0.5 gap-1.5',
        md: 'text-xs px-2.5 py-1 gap-1.5',
        lg: 'text-sm px-3.5 py-1.5 gap-2',
    }[size];

    const dotSize = {
        sm: 'w-1.5 h-1.5',
        md: 'w-1.5 h-1.5',
        lg: 'w-2 h-2',
    }[size];

    return (
        <span className={`inline-flex items-center justify-center font-bold tracking-wide rounded-full border shadow-sm ${colorStyles} ${sizeStyles} ${className}`}>
            <span className={`${dotSize} rounded-full ${dotStyles}`}></span>
            {status}
        </span>
    );
}
