import { create } from 'zustand';
import { BoxOrder, OrderStatus, SubProcessStatus } from '@/types/BoxOrder';
import { createClient } from '@/lib/supabase/client';

interface OrderStore {
    orders: BoxOrder[];
    isLoading: boolean;
    error: string | null;
    fetchOrders: () => Promise<void>;
    addOrder: (order: Omit<BoxOrder, 'id' | 'createdAt' | 'history'>) => Promise<void>;
    bulkAddOrders: (orders: Omit<BoxOrder, 'id' | 'createdAt' | 'history'>[]) => Promise<void>;
    updateOrder: (id: string, updates: Partial<BoxOrder>) => Promise<void>;
    updateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
    updateOrderSubStatus: (id: string, subStatus: SubProcessStatus) => Promise<void>;
    updateDeliveryInfo: (id: string, deliveryMethod: string, trackingNumber?: string) => Promise<void>;
    assignOrder: (id: string, factory: string) => Promise<void>;
    rejectOrder: (id: string, reason: string) => Promise<void>;
    confirmQuotationAndApprove: (id: string, price: number) => Promise<void>;
}

// Convert camelCase <-> snake_case if necessary, or just rely on what we put in DB.
// Our schema:
// id, box_type, brand, quantity, unit, due_date, paper_type, coating, spec_description, design_file_url, quotation_price, assigned_to, status, sub_status, rejection_reason, is_sample, delivery_method, tracking_number, order_type, b2c_info, history, created_at, updated_at

const mapToDB = (order: Partial<BoxOrder>) => ({
    box_type: order.boxType,
    brand: order.brand,
    quantity: order.quantity,
    unit: order.unit,
    due_date: order.dueDate,
    paper_type: order.paperType,
    coating: order.coating,
    spec_description: order.specDescription,
    design_file_url: order.designFileUrl,
    quotation_price: order.quotationPrice,
    assigned_to: order.assignedTo,
    status: order.status,
    sub_status: order.subStatus,
    rejection_reason: order.rejectionReason,
    is_sample: order.isSample,
    delivery_method: order.deliveryMethod,
    tracking_number: order.trackingNumber,
    order_type: order.orderType,
    b2c_info: order.b2cInfo,
    history: order.history,
});

const mapFromDB = (row: any): BoxOrder => ({
    id: row.id,
    boxType: row.box_type,
    brand: row.brand,
    quantity: row.quantity,
    unit: row.unit,
    dueDate: row.due_date,
    paperType: row.paper_type,
    coating: row.coating,
    specDescription: row.spec_description,
    designFileUrl: row.design_file_url,
    quotationPrice: row.quotation_price,
    assignedTo: row.assigned_to,
    status: row.status as OrderStatus,
    subStatus: row.sub_status as SubProcessStatus,
    rejectionReason: row.rejection_reason,
    isSample: row.is_sample,
    deliveryMethod: row.delivery_method,
    trackingNumber: row.tracking_number,
    orderType: row.order_type,
    b2cInfo: row.b2c_info,
    history: row.history || [],
    createdAt: row.created_at,
});

export const useOrderStore = create<OrderStore>((set, get) => ({
    orders: [],
    isLoading: false,
    error: null,

    fetchOrders: async () => {
        set({ isLoading: true, error: null });
        try {
            const supabase = createClient();
            const { data, error } = await supabase
                .from('box_orders')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            set({ orders: (data || []).map(mapFromDB) });
        } catch (error: any) {
            set({ error: error.message });
        } finally {
            set({ isLoading: false });
        }
    },

    addOrder: async (newOrder) => {
        try {
            const supabase = createClient();
            const newId = `ORD-${Date.now().toString().slice(-6)}`;
            const history = [{ timestamp: new Date().toISOString(), action: '발주 등록', actor: '아키타입(본사)', details: newOrder.isSample ? '샘플 제작 요청' : '본 제작 요청' }];

            const dbPayload = {
                id: newId,
                ...mapToDB(newOrder),
                history,
            };

            const { error, data } = await supabase.from('box_orders').insert(dbPayload).select().single();
            if (error) throw error;

            const savedOrder = mapFromDB(data);
            set((state) => ({ orders: [savedOrder, ...state.orders] }));
        } catch (error) {
            console.error('Failed to add order:', error);
        }
    },

    bulkAddOrders: async (newOrders) => {
        try {
            const supabase = createClient();
            const timestamp = new Date().toISOString();

            const dbPayloads = newOrders.map((newOrder, index) => {
                const newId = `ORD-B-${Date.now().toString().slice(-4)}-${index}`;
                return {
                    id: newId,
                    ...mapToDB(newOrder),
                    history: [{ timestamp, action: '엑셀 일괄 등록', actor: '아키타입(본사)', details: '외부 채널 주문 다중 연동' }],
                };
            });

            const { error, data } = await supabase.from('box_orders').insert(dbPayloads).select();
            if (error) throw error;

            const savedOrders = (data || []).map(mapFromDB);
            set((state) => ({ orders: [...savedOrders, ...state.orders] }));
        } catch (error) {
            console.error('Failed to bulk add orders:', error);
        }
    },

    updateOrder: async (id, updates) => {
        try {
            const supabase = createClient();
            const order = get().orders.find(o => o.id === id);
            if (!order) return;

            const newHistory = [
                ...order.history,
                { timestamp: new Date().toISOString(), action: '발주 정보 수정', actor: '아키타입(본사)', details: '관리자에 의한 수동 수정' }
            ];

            const dbPayload = {
                ...mapToDB(updates),
                history: newHistory,
                updated_at: new Date().toISOString()
            };

            const { error, data } = await supabase.from('box_orders').update(dbPayload).eq('id', id).select().single();
            if (error) throw error;

            const updatedOrder = mapFromDB(data);
            set((state) => ({
                orders: state.orders.map((o) => o.id === id ? updatedOrder : o)
            }));
        } catch (error) {
            console.error('Failed to update order:', error);
        }
    },

    updateOrderStatus: async (id, status) => {
        try {
            const supabase = createClient();
            const order = get().orders.find(o => o.id === id);
            if (!order) return;

            const subStatus = status === '생산 중' && !order.subStatus ? '원단 입고' : status === '생산 완료' ? null : order.subStatus;

            const newHistory = [...order.history, { timestamp: new Date().toISOString(), action: `상태 변경: ${status}`, actor: '시스템' }];

            const { error, data } = await supabase.from('box_orders').update({
                status,
                sub_status: subStatus,
                history: newHistory,
                updated_at: new Date().toISOString()
            }).eq('id', id).select().single();

            if (error) throw error;

            const updatedOrder = mapFromDB(data);
            set((state) => ({
                orders: state.orders.map((o) => o.id === id ? updatedOrder : o)
            }));
        } catch (error) {
            console.error('Failed to update status:', error);
        }
    },

    updateOrderSubStatus: async (id, subStatus) => {
        try {
            const supabase = createClient();
            const order = get().orders.find(o => o.id === id);
            if (!order) return;

            const newHistory = [...order.history, { timestamp: new Date().toISOString(), action: `공정 변경: ${subStatus}`, actor: order.assignedTo || '시스템' }];

            const { error, data } = await supabase.from('box_orders').update({
                sub_status: subStatus,
                history: newHistory,
                updated_at: new Date().toISOString()
            }).eq('id', id).select().single();

            if (error) throw error;

            const updatedOrder = mapFromDB(data);
            set((state) => ({
                orders: state.orders.map((o) => o.id === id ? updatedOrder : o)
            }));
        } catch (error) {
            console.error('Failed to update sub status:', error);
        }
    },

    updateDeliveryInfo: async (id, deliveryMethod, trackingNumber) => {
        try {
            const supabase = createClient();
            const order = get().orders.find(o => o.id === id);
            if (!order) return;

            const newHistory = [...order.history, { timestamp: new Date().toISOString(), action: '배송 정보 등록/수정', actor: '담당자', details: `방식: ${deliveryMethod}, 번호/연락처: ${trackingNumber || '미정'}` }];

            const { error, data } = await supabase.from('box_orders').update({
                delivery_method: deliveryMethod,
                tracking_number: trackingNumber,
                history: newHistory,
                updated_at: new Date().toISOString()
            }).eq('id', id).select().single();

            if (error) throw error;

            const updatedOrder = mapFromDB(data);
            set((state) => ({
                orders: state.orders.map((o) => o.id === id ? updatedOrder : o)
            }));
        } catch (error) {
            console.error('Failed to update delivery info:', error);
        }
    },

    assignOrder: async (id, factory) => {
        try {
            const supabase = createClient();
            const order = get().orders.find(o => o.id === id);
            if (!order) return;

            const newHistory = [...order.history, { timestamp: new Date().toISOString(), action: `공장 할당: ${factory}`, actor: '아키타입(본사)' }];

            const { error, data } = await supabase.from('box_orders').update({
                assigned_to: factory,
                history: newHistory,
                updated_at: new Date().toISOString()
            }).eq('id', id).select().single();

            if (error) throw error;

            const updatedOrder = mapFromDB(data);
            set((state) => ({
                orders: state.orders.map((o) => o.id === id ? updatedOrder : o)
            }));
        } catch (error) {
            console.error('Failed to assign order:', error);
        }
    },

    rejectOrder: async (id, reason) => {
        try {
            const supabase = createClient();
            const order = get().orders.find(o => o.id === id);
            if (!order) return;

            const newHistory = [...order.history, { timestamp: new Date().toISOString(), action: '발주 반려', actor: '아키타입(본사)', details: `사유: ${reason}` }];

            const { error, data } = await supabase.from('box_orders').update({
                status: '반려됨',
                rejection_reason: reason,
                history: newHistory,
                updated_at: new Date().toISOString()
            }).eq('id', id).select().single();

            if (error) throw error;

            const updatedOrder = mapFromDB(data);
            set((state) => ({
                orders: state.orders.map((o) => o.id === id ? updatedOrder : o)
            }));
        } catch (error) {
            console.error('Failed to reject order:', error);
        }
    },

    confirmQuotationAndApprove: async (id, price) => {
        try {
            const supabase = createClient();
            const order = get().orders.find(o => o.id === id);
            if (!order) return;

            const newHistory = [...order.history, { timestamp: new Date().toISOString(), action: '최종 견적 및 승인', actor: '아키타입(본사)', details: `최종 확정가: ${price.toLocaleString()}원` }];

            const { error, data } = await supabase.from('box_orders').update({
                status: '생산 중',
                sub_status: '원단 입고',
                quotation_price: price,
                history: newHistory,
                updated_at: new Date().toISOString()
            }).eq('id', id).select().single();

            if (error) throw error;

            const updatedOrder = mapFromDB(data);
            set((state) => ({
                orders: state.orders.map((o) => o.id === id ? updatedOrder : o)
            }));
        } catch (error) {
            console.error('Failed to approve order:', error);
        }
    }
}));
