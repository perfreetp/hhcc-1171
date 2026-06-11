import { useState } from 'react';
import { MapPin, Building2, Star, Clock, FileText, CheckCircle2, XCircle, ChevronRight, Filter, Award, FileCheck } from 'lucide-react';
import { useAppStore } from '@/store';
import { statusTextMap, statusBadgeMap } from '@/data/mockData';
import { cn } from '@/lib/utils';

export default function SupplierRegistration() {
  const { batches, suppliers, registrations, updateRegistration } = useAppStore();
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(batches[0]?.id || null);
  const [batchFilter, setBatchFilter] = useState('all');

  const displayBatches = batchFilter === 'all'
    ? batches.filter((b) => b.status !== 'draft' && b.status !== 'cancelled')
    : batches.filter((b) => b.id === batchFilter);

  const currentBatch = batches.find((b) => b.id === selectedBatchId);

  const batchRegistrations = selectedBatchId
    ? registrations.filter((r) => r.batchId === selectedBatchId)
    : [];

  const getSupplier = (supplierId: string) => suppliers.find((s) => s.id === supplierId);

  const handleApprove = (regId: string) => {
    updateRegistration(regId, { status: 'approved' });
  };

  const handleReject = (regId: string) => {
    updateRegistration(regId, { status: 'rejected' });
  };

  const getActiveBatches = () => {
    return batches.filter((b) => b.status !== 'draft' && b.status !== 'cancelled');
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <h2 className="font-serif text-lg font-semibold text-primary-800">供应商报名管理</h2>
          <div className="relative">
            <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              className="input-field pl-9 w-52 appearance-none pr-8"
              value={batchFilter}
              onChange={(e) => {
                setBatchFilter(e.target.value);
                if (e.target.value !== 'all') setSelectedBatchId(e.target.value);
              }}
            >
              <option value="all">全部批次</option>
              {getActiveBatches().map((b) => (
                <option key={b.id} value={b.id}>{b.id} - {b.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-1 space-y-3 max-h-[600px] overflow-y-auto pr-2">
            {displayBatches.map((batch, idx) => {
              const regCount = registrations.filter((r) => r.batchId === batch.id).length;
              const pendingCount = registrations.filter((r) => r.batchId === batch.id && r.status === 'pending').length;

              return (
                <div
                  key={batch.id}
                  onClick={() => setSelectedBatchId(batch.id)}
                  className={cn(
                    'p-4 rounded-xl border cursor-pointer transition-all duration-200 animate-slide-up',
                    selectedBatchId === batch.id
                      ? 'border-primary-300 bg-primary-50 shadow-sm'
                      : 'border-gray-100 bg-white hover:border-primary-200 hover:bg-gray-50',
                    { 'animation-delay': `${idx * 30}ms` }
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-medium text-primary-700">{batch.id}</span>
                        <span className={cn('badge text-xs', statusBadgeMap[batch.status])}>
                          {statusTextMap[batch.status]}
                        </span>
                      </div>
                      <h3 className="font-medium text-gray-800 mt-1 line-clamp-1">{batch.name}</h3>
                      <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5" />
                          报名 {regCount} 家
                        </span>
                        {pendingCount > 0 && (
                          <span className="flex items-center gap-1 text-amber-600">
                            <Clock className="w-3.5 h-3.5" />
                            待审 {pendingCount}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className={cn(
                      'w-5 h-5 flex-shrink-0 transition-colors',
                      selectedBatchId === batch.id ? 'text-primary-600' : 'text-gray-300'
                    )} />
                  </div>
                </div>
              );
            })}
            {displayBatches.length === 0 && (
              <div className="text-center py-12 text-gray-400">暂无批次</div>
            )}
          </div>

          <div className="lg:col-span-2 space-y-4">
            {currentBatch ? (
              <>
                <div className="bg-gradient-to-r from-primary-50 to-emerald-50 rounded-xl p-5 border border-primary-100">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-medium text-primary-700">{currentBatch.id}</span>
                        <span className={cn('badge', statusBadgeMap[currentBatch.status])}>
                          {statusTextMap[currentBatch.status]}
                        </span>
                      </div>
                      <h3 className="font-serif text-lg font-semibold text-gray-800 mt-1">{currentBatch.name}</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        {currentBatch.specification || '通用规格'} · {currentBatch.grade} · {currentBatch.quantity.toLocaleString()} {currentBatch.unit}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500">报名供应商</div>
                      <div className="text-2xl font-semibold text-primary-700 mt-0.5">{batchRegistrations.length}</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                  {batchRegistrations.map((reg, idx) => {
                    const supplier = getSupplier(reg.supplierId);
                    if (!supplier) return null;

                    return (
                      <div
                        key={reg.id}
                        className={cn(
                          'bg-white rounded-xl border border-gray-100 p-5 animate-slide-up',
                          { 'animation-delay': `${idx * 30}ms` }
                        )}
                      >
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                          <div className="flex-1 space-y-3">
                            <div className="flex flex-wrap items-center gap-3">
                              <h4 className="font-semibold text-gray-800">{supplier.companyName}</h4>
                              <span className={cn('badge', statusBadgeMap[reg.status])}>
                                {statusTextMap[reg.status]}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                              <div className="flex items-center gap-1.5 text-gray-600">
                                <MapPin className="w-4 h-4 text-gray-400" />
                                <span>{supplier.region}</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-gray-600">
                                <Building2 className="w-4 h-4 text-gray-400" />
                                <span>经营 {supplier.yearsInBusiness} 年</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-gray-600">
                                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                                <span>综合评分 <span className="font-medium text-gray-800">{supplier.overallScore}</span></span>
                              </div>
                              <div className="flex items-center gap-1.5 text-gray-600">
                                <Clock className="w-4 h-4 text-gray-400" />
                                <span>{reg.registeredAt}</span>
                              </div>
                            </div>

                            <div className="bg-gray-50 rounded-lg p-4 space-y-2.5">
                              <div className="flex items-center gap-2 text-sm">
                                <Award className="w-4 h-4 text-primary-500" />
                                <span className="text-gray-600">营业执照号：</span>
                                <span className="font-mono text-gray-800">{supplier.licenseNumber}</span>
                              </div>
                              {supplier.foodLicenseNumber && (
                                <div className="flex items-center gap-2 text-sm">
                                  <FileCheck className="w-4 h-4 text-emerald-500" />
                                  <span className="text-gray-600">食品经营许可证：</span>
                                  <span className="font-mono text-gray-800">{supplier.foodLicenseNumber}</span>
                                </div>
                              )}
                              <div className="flex items-start gap-2 text-sm">
                                <FileText className="w-4 h-4 text-blue-500 mt-0.5" />
                                <div>
                                  <span className="text-gray-600">资质文件：</span>
                                  <div className="flex flex-wrap gap-1.5 mt-1">
                                    {supplier.qualificationFiles.map((file, i) => (
                                      <span
                                        key={i}
                                        className="inline-flex items-center px-2 py-0.5 rounded bg-white border border-gray-200 text-xs text-gray-600"
                                      >
                                        {file}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {reg.status === 'pending' && (
                            <div className="flex lg:flex-col gap-2 lg:w-auto">
                              <button
                                onClick={() => handleApprove(reg.id)}
                                className="btn-primary flex items-center justify-center gap-1.5 flex-1 lg:flex-none"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                通过
                              </button>
                              <button
                                onClick={() => handleReject(reg.id)}
                                className="btn-danger flex items-center justify-center gap-1.5 flex-1 lg:flex-none"
                              >
                                <XCircle className="w-4 h-4" />
                                拒绝
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {batchRegistrations.length === 0 && (
                    <div className="text-center py-16 text-gray-400">暂无供应商报名</div>
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-20 text-gray-400">请选择一个批次</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
