import { useState } from 'react';
import {
  Package, Truck, MapPin, ClipboardCheck, CheckCircle2,
  Circle, FileText, DollarSign, RefreshCcw, AlertTriangle,
  Calendar, Hash, Building2, User
} from 'lucide-react';
import { useAppStore } from '@/store';
import { statusTextMap, statusBadgeMap } from '@/data/mockData';
import { cn } from '@/lib/utils';

const timelineSteps = [
  { key: 'pending', label: '待发货', icon: Package },
  { key: 'shipped', label: '已发货', icon: Truck },
  { key: 'arrived', label: '已到货', icon: MapPin },
  { key: 'inspected', label: '已质检', icon: ClipboardCheck },
  { key: 'completed', label: '已完成', icon: CheckCircle2 },
];

const statusColorMap: Record<string, string> = {
  pending: 'text-gray-500 bg-gray-100 border-gray-300',
  shipped: 'text-blue-600 bg-blue-100 border-blue-400',
  arrived: 'text-amber-600 bg-amber-100 border-amber-400',
  inspected: 'text-purple-600 bg-purple-100 border-purple-400',
  completed: 'text-green-600 bg-green-100 border-green-400',
};

export default function FulfillmentTracking() {
  const { batches, contracts, fulfillments, updateFulfillment } = useAppStore();
  const [selectedContractId, setSelectedContractId] = useState<string>(contracts[0]?.id || '');
  const [replenishmentNotes, setReplenishmentNotes] = useState('');
  const [deductedAmount, setDeductedAmount] = useState('');

  const selectedContract = contracts.find(c => c.id === selectedContractId);
  const selectedBatch = batches.find(b => b.id === selectedContract?.batchId);
  const selectedSupplier = selectedContract ? useAppStore.getState().suppliers.find(s => s.id === selectedContract.supplierId) : null;
  const fulfillment = fulfillments.find(f => f.contractId === selectedContractId);

  const currentStepIndex = fulfillment
    ? timelineSteps.findIndex(s => s.key === fulfillment.status)
    : 0;

  const handleSave = () => {
    if (!fulfillment) return;
    updateFulfillment(fulfillment.id, {
      replenishmentNotes: replenishmentNotes || fulfillment.replenishmentNotes,
      deductedAmount: deductedAmount ? Number(deductedAmount) : fulfillment.deductedAmount,
    });
    setReplenishmentNotes('');
    setDeductedAmount('');
  };

  const handleAdvanceStep = () => {
    if (!fulfillment || currentStepIndex >= timelineSteps.length - 1) return;
    const nextKey = timelineSteps[currentStepIndex + 1].key as typeof fulfillment.status;
    updateFulfillment(fulfillment.id, { status: nextKey });
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="card-header mb-0 border-b-0 pb-0">批次/合同选择</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <select
            className="input-field"
            value={selectedContractId}
            onChange={(e) => setSelectedContractId(e.target.value)}
          >
            {contracts.map(c => {
              const b = batches.find(bb => bb.id === c.batchId);
              return <option key={c.id} value={c.id}>{c.contractNumber} - {b?.name}</option>;
            })}
          </select>
          {selectedContract && (
            <div className="flex items-center gap-4 flex-wrap">
              <span className={cn('badge', statusBadgeMap[selectedContract.status])}>
                {statusTextMap[selectedContract.status]}
              </span>
              <span className="text-sm text-gray-600 flex items-center gap-1">
                <Building2 className="w-4 h-4" />{selectedSupplier?.companyName}
              </span>
              <span className="text-sm text-gray-600 flex items-center gap-1">
                <DollarSign className="w-4 h-4" />¥{selectedContract.totalAmount.toLocaleString()}
              </span>
            </div>
          )}
        </div>
      </div>

      {fulfillment && (
        <>
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary-700" />
                <h2 className="font-serif text-lg font-semibold text-primary-800">履约进度</h2>
              </div>
              {currentStepIndex < timelineSteps.length - 1 && (
                <button className="btn-primary flex items-center gap-2" onClick={handleAdvanceStep}>
                  <RefreshCcw className="w-4 h-4" />推进至下一步
                </button>
              )}
            </div>
            <div className="relative">
              <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-gray-200" style={{ left: '1.25rem' }} />
              <div className="space-y-2">
                {timelineSteps.map((step, idx) => {
                  const isActive = idx <= currentStepIndex;
                  const isCurrent = idx === currentStepIndex;
                  return (
                    <div key={step.key} className="relative flex items-start gap-4 pl-1">
                      <div className={cn(
                        'relative z-10 w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all',
                        isActive ? statusColorMap[step.key] : 'text-gray-300 bg-white border-gray-200'
                      )}>
                        <step.icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 pb-8">
                        <div className="flex items-center justify-between">
                          <h3 className={cn('font-semibold', isActive ? 'text-gray-800' : 'text-gray-400')}>
                            {step.label}
                            {isCurrent && <span className="ml-2 text-xs text-primary-600">当前阶段</span>}
                          </h3>
                          {isActive && fulfillment.shippedAt && (
                            <span className="text-sm text-gray-500 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {idx === 1 && fulfillment.shippedAt}
                              {idx === 2 && fulfillment.arrivedAt}
                              {idx >= 3 && fulfillment.arrivedAt}
                            </span>
                          )}
                        </div>
                        {isCurrent && (
                          <p className="text-sm text-gray-600 mt-1">
                            {step.key === 'pending' && '供应商正在备货，请等待发货'}
                            {step.key === 'shipped' && '货物运输中，请注意查收'}
                            {step.key === 'arrived' && '货物已到达，准备进行质检'}
                            {step.key === 'inspected' && '质检完成，正在处理补货扣款'}
                            {step.key === 'completed' && '履约完成，本次采购批次已关闭'}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <div className="flex items-center gap-2 mb-4">
                <Truck className="w-5 h-5 text-blue-600" />
                <h2 className="font-serif text-lg font-semibold text-primary-800">物流信息</h2>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                  <Truck className="w-5 h-5 text-blue-600" />
                  <div>
                    <div className="text-xs text-gray-500">承运方</div>
                    <div className="font-medium text-gray-800">{fulfillment.logisticsInfo || '-'}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Hash className="w-5 h-5 text-gray-600" />
                  <div>
                    <div className="text-xs text-gray-500">运单号</div>
                    <div className="font-medium text-gray-800 font-mono">{fulfillment.trackingNumber || '-'}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg">
                  <Calendar className="w-5 h-5 text-amber-600" />
                  <div>
                    <div className="text-xs text-gray-500">发货日期</div>
                    <div className="font-medium text-gray-800">{fulfillment.shippedAt || '-'}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                  <MapPin className="w-5 h-5 text-green-600" />
                  <div>
                    <div className="text-xs text-gray-500">预计到达</div>
                    <div className="font-medium text-gray-800">{selectedBatch?.arrivalDate || '-'}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="flex items-center gap-2 mb-4">
                <ClipboardCheck className="w-5 h-5 text-purple-600" />
                <h2 className="font-serif text-lg font-semibold text-primary-800">到货质检</h2>
              </div>
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 bg-blue-50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-blue-700">{fulfillment.shippedQuantity.toLocaleString()}</div>
                    <div className="text-xs text-gray-500 mt-1">发货数量</div>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-green-700">{fulfillment.qualifiedQuantity.toLocaleString()}</div>
                    <div className="text-xs text-gray-500 mt-1">合格数量</div>
                  </div>
                  <div className="p-3 bg-red-50 rounded-lg text-center">
                    <div className="text-2xl font-bold text-red-600">{fulfillment.returnedQuantity.toLocaleString()}</div>
                    <div className="text-xs text-gray-500 mt-1">退回数量</div>
                  </div>
                </div>
                <div className="p-3 bg-primary-50 rounded-lg flex items-center justify-between">
                  <span className="text-sm text-gray-600 flex items-center gap-2">
                    <User className="w-4 h-4" />合格率
                  </span>
                  <span className="text-lg font-bold text-primary-700">
                    {fulfillment.shippedQuantity > 0
                      ? ((fulfillment.qualifiedQuantity / fulfillment.shippedQuantity) * 100).toFixed(1)
                      : '0.0'}%
                  </span>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">质检结果描述</div>
                  <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-700 min-h-[60px]">
                    {fulfillment.inspectionResult || '暂无质检结果'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <h2 className="font-serif text-lg font-semibold text-primary-800">补货扣款处理</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">不合格补货登记</label>
                <textarea
                  className="input-field min-h-[100px]"
                  placeholder="请输入补货详情，如：200kg不合格需补发..."
                  value={replenishmentNotes}
                  onChange={(e) => setReplenishmentNotes(e.target.value)}
                />
                {fulfillment.replenishmentNotes && !replenishmentNotes && (
                  <div className="mt-2 text-sm text-gray-500">
                    <span className="text-primary-600 font-medium">已有记录：</span>
                    {fulfillment.replenishmentNotes}
                  </div>
                )}
              </div>
              <div>
                <label className="label">质量问题扣款金额（元）</label>
                <input
                  type="number"
                  className="input-field"
                  placeholder="请输入扣款金额"
                  value={deductedAmount}
                  onChange={(e) => setDeductedAmount(e.target.value)}
                />
                {fulfillment.deductedAmount > 0 && !deductedAmount && (
                  <div className="mt-2 text-sm text-gray-500">
                    <span className="text-red-600 font-medium">已扣款：</span>
                    ¥{fulfillment.deductedAmount.toLocaleString()}
                  </div>
                )}
                <button className="btn-primary mt-4 w-full" onClick={handleSave}>
                  保存补货扣款信息
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {!fulfillment && selectedContract && (
        <div className="card text-center py-16">
          <Circle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <div className="text-gray-500">该合同暂无履约记录</div>
        </div>
      )}
    </div>
  );
}
