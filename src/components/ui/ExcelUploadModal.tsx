import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { useOrderStore } from '@/store/useOrderStore';
import { BoxOrder } from '@/types/BoxOrder';
import { X, Upload, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';

interface ExcelUploadModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function ExcelUploadModal({ isOpen, onClose }: ExcelUploadModalProps) {
    const { bulkAddOrders } = useOrderStore();
    const [dragActive, setDragActive] = useState(false);
    const [parsedData, setParsedData] = useState<Partial<BoxOrder>[]>([]);
    const [fileName, setFileName] = useState<string>('');
    const [isUploading, setIsUploading] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const processFile = (file: File) => {
        setFileName(file.name);
        const reader = new FileReader();
        reader.onload = (e) => {
            const data = e.target?.result;
            const workbook = XLSX.read(data, { type: 'binary' });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const jsonData = XLSX.utils.sheet_to_json(sheet);

            // Map Excel columns to BoxOrder fields
            // Expected Excel Columns: 브랜드명, 박스종류, 수량, 납기일, 재질, 코팅
            const mappedOrders: Partial<BoxOrder>[] = jsonData.map((row: any) => ({
                brand: row['브랜드명'] || row['수령자명'] || row['고객사'] || '미상',
                boxType: row['박스종류'] || row['상품명'] || '미지정 박스',
                quantity: parseInt(row['수량'] || '0', 10),
                dueDate: row['납기일'] || undefined,
                paperType: row['재질'] || undefined,
                coating: row['코팅'] || undefined,
                status: '발주 대기',
                isSample: false,
                unit: '개',
                assignedTo: null,
                orderType: 'B2C' as const,
                b2cInfo: {
                    b2cOrderId: String(row['주문번호'] || `B2C-${Date.now().toString().slice(-6)}`),
                    orderDate: String(row['주문일시'] || new Date().toISOString().split('T')[0]),
                    ordererName: String(row['주문자명'] || row['구매자명'] || ''),
                    ordererPhone: String(row['문자전화번호'] || row['주문자전화번호'] || ''),
                    receiverName: String(row['수령자명'] || row['수령인명'] || row['수신자명'] || ''),
                    receiverPhone: String(row['수령자전화번호'] || row['수령인전화번호'] || row['전화번호'] || ''),
                    zipCode: String(row['우편번호'] || ''),
                    address: String(row['배송지'] || row['배송지주소'] || row['주소'] || ''),
                    productName: String(row['상품명'] || ''),
                    optionName: String(row['옵션정보'] || row['옵션명'] || ''),
                    quantity: parseInt(row['수량'] || '0', 10),
                    sellingPrice: parseInt(row['총 결제금액'] || row['판매가'] || row['결제금액'] || '0', 10),
                    shippingFee: parseInt(row['배송비'] || '0', 10),
                    orderStatus: String(row['주문상태'] || '결제완료'),
                    shippingMessage: String(row['배송메세지'] || row['배송메시지'] || ''),
                }
            }));

            setParsedData(mappedOrders);
        };
        reader.readAsBinaryString(file);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            processFile(e.target.files[0]);
        }
    };

    const handleSubmit = async () => {
        if (parsedData.length > 0) {
            try {
                setIsUploading(true);
                await bulkAddOrders(parsedData as any);
                handleClose();
            } catch (error) {
                console.error("Upload failed", error);
                alert("업로드에 실패했습니다. 다시 시도해주세요.");
            } finally {
                setIsUploading(false);
            }
        }
    };

    const handleClose = () => {
        setParsedData([]);
        setFileName('');
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                            <FileSpreadsheet className="w-6 h-6 text-green-600" />
                            엑셀 일괄 등록 (외부 채널 연동)
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">고도몰, 스마트스토어 등에서 다운받은 발주 엑셀 파일을 업로드하세요.</p>
                    </div>
                    <button onClick={handleClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 overflow-y-auto">
                    {parsedData.length === 0 ? (
                        <>
                            <div
                                className={`border-2 border-dashed rounded-2xl p-12 text-center transition-colors cursor-pointer
                                    ${dragActive ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'}`}
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                                onClick={() => inputRef.current?.click()}
                            >
                                <input
                                    ref={inputRef}
                                    type="file"
                                    accept=".xlsx, .xls, .csv"
                                    onChange={handleChange}
                                    className="hidden"
                                />
                                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-gray-100">
                                    <Upload className={`w-8 h-8 ${dragActive ? 'text-green-600' : 'text-gray-400'}`} />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">클릭하거나 파일을 여기로 드래그하세요</h3>
                                <p className="text-sm text-gray-500">지원 형식: .xlsx, .xls, .csv</p>

                                <div className="mt-8 inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-xs font-bold">
                                    <AlertCircle className="w-4 h-4" />
                                    <span>필수 포함 열: 브랜드명(수신자), 박스종류(상품명), 수량</span>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                            <div className="flex items-center justify-between p-4 bg-green-50 rounded-2xl border border-green-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm">
                                        <CheckCircle2 className="w-6 h-6 text-green-600" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-green-900">파일 분석 완료: {fileName}</h3>
                                        <p className="text-sm text-green-700">총 <strong className="text-xl mx-0.5">{parsedData.length}</strong>건의 주문 데이터가 추출되었습니다.</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => { setParsedData([]); setFileName(''); }}
                                    className="text-sm font-bold text-gray-500 hover:text-gray-800 underline"
                                >
                                    다시 업로드
                                </button>
                            </div>

                            <div className="border border-gray-200 rounded-xl overflow-hidden">
                                <div className="bg-gray-50 px-4 py-2 text-xs font-bold text-gray-500 border-b border-gray-200 flex justify-between">
                                    <span>미리보기 (최대 5건)</span>
                                </div>
                                <ul className="divide-y divide-gray-100">
                                    {parsedData.slice(0, 5).map((order, idx) => (
                                        <li key={idx} className="p-3 bg-white flex flex-col gap-1 text-sm">
                                            <div className="flex justify-between items-center">
                                                <span className="font-bold text-gray-900">{order.brand}</span>
                                                <span className="font-black text-indigo-600">{order.quantity?.toLocaleString()}개</span>
                                            </div>
                                            <div className="text-gray-500 text-xs">
                                                {order.boxType}
                                                {(order.paperType || order.coating) && (
                                                    <span className="ml-2 pl-2 border-l border-gray-200">
                                                        {order.paperType} / {order.coating}
                                                    </span>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                    {parsedData.length > 5 && (
                                        <li className="p-3 bg-gray-50 text-center text-xs font-bold text-gray-500">
                                            ...외 {parsedData.length - 5}건
                                        </li>
                                    )}
                                </ul>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 bg-gray-50/50 mt-auto">
                    <button
                        onClick={handleClose}
                        className="px-5 py-2.5 text-sm font-bold text-gray-600 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
                    >
                        취소
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={parsedData.length === 0 || isUploading}
                        className="px-6 py-2.5 text-sm font-bold text-white bg-green-600 rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center gap-2"
                    >
                        {isUploading ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                            <CheckCircle2 className="w-4 h-4" />
                        )}
                        {isUploading ? '등록 중...' : '일괄 등록 시작'}
                    </button>
                </div>

            </div>
        </div>
    );
}
