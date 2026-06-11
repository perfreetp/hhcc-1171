import { useState } from 'react';
import { FileText, Download, CheckCircle, Building2, Truck, Calendar, Award, ClipboardCheck, List } from 'lucide-react';
import { useAppStore } from '@/store';
import { statusTextMap, statusBadgeMap } from '@/data/mockData';
import { cn } from '@/lib/utils';
import type { Contract } from '@/types';

export default function ContractConfirmation() {
  const { batches, suppliers, quotations, samples, contracts, addContract, updateBatch } = useAppStore();
  const [selectedBatchId, setSelectedBatchId] = useState<string>(batches.find(b => b.status === 'contracting')?.id || batches[0]?.id || '');
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>('');

  const selectedBatch = batches.find(b => b.id === selectedBatchId);
  const batchQuotations = quotations.filter(q => q.batchId === selectedBatchId);
  const batchSamples = samples.filter(s => s.batchId === selectedBatchId);
  const batchContracts = contracts.filter(c => c.batchId === selectedBatchId);

  const supplierRankings = suppliers
    .filter(s => batchQuotations.some(q => q.supplierId === s.id))
    .map(s => {
      const quote = batchQuotations.find(q => q.supplierId === s.id);
      const sample = batchSamples.find(sa => sa.supplierId === s.id);
      const priceRank = [...batchQuotations].sort((a, b) => a.totalPrice - b.totalPrice).findIndex(q => q.supplierId === s.id) + 1;
      const sampleRank = sample ? [...batchSamples].sort((a, b) => b.totalScore - a.totalScore).findIndex(sa => sa.supplierId === s.id) + 1 : 99;
      const overallScore = sample ? (100 - priceRank * 10 + sample.totalScore) / 2 : 100 - priceRank * 10;
      return { supplier: s, quote, sample, priceRank, sampleRank, overallScore };
    })
    .sort((a, b) => b.overallScore - a.overallScore);

  const recommendedSupplier = supplierRankings[0];

  const handleConfirmContract = () => {
    const sid = selectedSupplierId || recommendedSupplier?.supplier.id;
    if (!sid || !selectedBatch) return;
    const quote = batchQuotations.find(q => q.supplierId === sid);
    if (!quote) return;
    const newContract: Contract = {
      id: `C${String(contracts.length + 1).padStart(3, '0')}`,
      batchId: selectedBatchId,
      supplierId: sid,
      totalAmount: quote.totalPrice,
      unitPrice: quote.unitPrice,
      quantity: selectedBatch.quantity,
      signDate: new Date().toISOString().split('T')[0],
      deliveryDate: selectedBatch.arrivalDate,
      status: 'signed',
      contractNumber: `HT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(contracts.length + 1).padStart(3, '0')}`,
      terms: `按采购批次${selectedBatchId}质量标准执行，准时交货`,
    };
    addContract(newContract);
    updateBatch(selectedBatchId, { status: 'fulfilling' });
  };

  const handleDownload = () => {
    alert('合同 PDF 下载功能');
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="card-header mb-0 border-b-0 pb-0">批次选择</h2>
        </div>
        <select
          className="input-field max-w-md"
          value={selectedBatchId}
          onChange={(e) => setSelectedBatchId(e.target.value)}
        >
          {batches.map(b => (
            <option key={b.id} value={b.id}>{b.id} - {b.name}</option>
          ))}
        </select>
        {selectedBatch && (
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-primary-50 rounded-lg p-3">
              <div className="text-xs text-gray-500">规格等级</div>
              <div className="font-medium text-primary-800">{selectedBatch.specification} / {selectedBatch.grade}</div>
            </div>
            <div className="bg-primary-50 rounded-lg p-3">
              <div className="text-xs text-gray-500">采购数量</div>
              <div className="font-medium text-primary-800">{selectedBatch.quantity.toLocaleString()} {selectedBatch.unit}</div>
            </div>
            <div className="bg-primary-50 rounded-lg p-3">
              <div className="text-xs text-gray-500">到货日期</div>
              <div className="font-medium text-primary-800">{selectedBatch.arrivalDate}</div>
            </div>
            <div className="bg-primary-50 rounded-lg p-3">
              <div className="text-xs text-gray-500">当前状态</div>
              <span className={cn('badge mt-1', statusBadgeMap[selectedBatch.status])}>{statusTextMap[selectedBatch.status]}</span>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Award className="w-5 h-5 text-amber-600" />
          <h2 className="font-serif text-lg font-semibold text-primary-800">中标供应商推荐</h2>
        </div>
        <div className="overflow-x-auto -mx-6">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="table-header">
                <th className="text-left px-4 py-3 font-medium">排名</th>
                <th className="text-left px-4 py-3 font-medium">供应商</th>
                <th className="text-left px-4 py-3 font-medium">报价排名</th>
                <th className="text-left px-4 py-3 font-medium">样品评分</th>
                <th className="text-left px-4 py-3 font-medium">综合得分</th>
                <th className="text-left px-4 py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {supplierRankings.map((r, idx) => (
                <tr key={r.supplier.id} className={cn('table-row', idx === 0 && 'bg-amber-50/50')}>
                  <td className="table-cell">
                    <span className={cn('w-7 h-7 inline-flex items-center justify-center rounded-full text-sm font-bold',
                      idx === 0 ? 'bg-amber-500 text-white' : idx === 1 ? 'bg-gray-400 text-white' : idx === 2 ? 'bg-amber-700 text-white' : 'bg-gray-200 text-gray-600')}>
                      {idx + 1}
                    </span>
                  </td>
                  <td className="table-cell">
                    <div className="font-medium">{r.supplier.companyName}</div>
                    <div className="text-xs text-gray-500">{r.supplier.region} · {r.supplier.yearsInBusiness}年</div>
                  </td>
                  <td className="table-cell">第{r.priceRank}名</td>
                  <td className="table-cell">{r.sample ? `${r.sample.totalScore}分` : '-'}</td>
                  <td className="table-cell font-semibold text-primary-700">{r.overallScore.toFixed(1)}</td>
                  <td className="table-cell">
                    <button
                      className={cn('px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                        selectedSupplierId === r.supplier.id ? 'bg-primary-700 text-white' : 'bg-primary-100 text-primary-700 hover:bg-primary-200')}
                      onClick={() => setSelectedSupplierId(r.supplier.id)}
                    >
                      {selectedSupplierId === r.supplier.id ? '已选择' : '选择'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {supplierRankings.length === 0 && (
          <div className="text-center py-12 text-gray-400">该批次暂无报价数据</div>
        )}
        {(recommendedSupplier || selectedSupplierId) && (
          <div className="mt-5 p-4 bg-green-50 rounded-xl border border-green-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <div>
                <div className="text-sm text-green-700">
                  {selectedSupplierId ? '已选择中标方' : '系统推荐中标方'}
                </div>
                <div className="font-semibold text-green-800">
                  {suppliers.find(s => s.id === (selectedSupplierId || recommendedSupplier?.supplier.id))?.companyName}
                </div>
              </div>
            </div>
            <button className="btn-primary" onClick={handleConfirmContract}>确认中标并生成合同</button>
          </div>
        )}
      </div>

      {batchContracts.length > 0 && batchContracts[0] && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-700" />
              <h2 className="font-serif text-lg font-semibold text-primary-800">合同预览</h2>
            </div>
            <div className="flex gap-2">
              <span className={cn('badge', statusBadgeMap[batchContracts[0].status])}>
                {statusTextMap[batchContracts[0].status]}
              </span>
              <button className="btn-secondary flex items-center gap-2" onClick={handleDownload}>
                <Download className="w-4 h-4" />下载合同
              </button>
            </div>
          </div>
          <div className="bg-gray-50 p-8 rounded-xl border border-gray-200 shadow-inner">
            <div className="bg-white p-8 max-w-2xl mx-auto shadow-lg border" style={{ minHeight: '600px' }}>
              <h3 className="text-center text-xl font-bold text-gray-900 mb-1">采购合同</h3>
              <div className="text-center text-sm text-gray-500 mb-6">合同编号：{batchContracts[0].contractNumber}</div>
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-gray-500">采购方（甲方）</div>
                    <div className="font-medium mt-1">鲜优荟采购中心</div>
                  </div>
                  <div>
                    <div className="text-gray-500">供应方（乙方）</div>
                    <div className="font-medium mt-1">{suppliers.find(s => s.id === batchContracts[0].supplierId)?.companyName}</div>
                  </div>
                </div>
                <div className="border-t border-gray-200 pt-4">
                  <div className="font-semibold mb-2">一、产品明细</div>
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-300 px-2 py-1">产品名称</th>
                        <th className="border border-gray-300 px-2 py-1">规格</th>
                        <th className="border border-gray-300 px-2 py-1">数量</th>
                        <th className="border border-gray-300 px-2 py-1">单价</th>
                        <th className="border border-gray-300 px-2 py-1">总价</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-gray-300 px-2 py-1">{selectedBatch?.name}</td>
                        <td className="border border-gray-300 px-2 py-1">{selectedBatch?.specification}</td>
                        <td className="border border-gray-300 px-2 py-1">{batchContracts[0].quantity.toLocaleString()}</td>
                        <td className="border border-gray-300 px-2 py-1">¥{batchContracts[0].unitPrice.toFixed(2)}</td>
                        <td className="border border-gray-300 px-2 py-1">¥{batchContracts[0].totalAmount.toLocaleString()}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-gray-500">交货日期</div>
                    <div className="font-medium mt-1 flex items-center gap-1"><Calendar className="w-3 h-3" />{batchContracts[0].deliveryDate}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">签订日期</div>
                    <div className="font-medium mt-1 flex items-center gap-1"><Calendar className="w-3 h-3" />{batchContracts[0].signDate}</div>
                  </div>
                </div>
                <div>
                  <div className="text-gray-500">合同条款</div>
                  <div className="mt-1 p-3 bg-gray-50 rounded text-gray-700">{batchContracts[0].terms}</div>
                </div>
                <div className="pt-4 border-t border-gray-200 grid grid-cols-2 gap-8">
                  <div>
                    <div className="text-gray-500 mb-6">甲方签署：</div>
                    <div className="flex items-center gap-2">
                      <ClipboardCheck className="w-4 h-4 text-green-600" />
                      <span className="text-green-700 text-sm">已签署</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-500 mb-6">乙方签署：</div>
                    <div className="flex items-center gap-2">
                      {batchContracts[0].status === 'signed' || batchContracts[0].status === 'executing' || batchContracts[0].status === 'completed' ? (
                        <><ClipboardCheck className="w-4 h-4 text-green-600" /><span className="text-green-700 text-sm">已签署</span></>
                      ) : (
                        <><Truck className="w-4 h-4 text-gray-400" /><span className="text-gray-500 text-sm">待签署</span></>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <List className="w-5 h-5 text-primary-700" />
          <h2 className="font-serif text-lg font-semibold text-primary-800">历史合同</h2>
        </div>
        <div className="overflow-x-auto -mx-6">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="table-header">
                <th className="text-left px-4 py-3 font-medium">合同编号</th>
                <th className="text-left px-4 py-3 font-medium">批次</th>
                <th className="text-left px-4 py-3 font-medium">供应商</th>
                <th className="text-left px-4 py-3 font-medium">金额</th>
                <th className="text-left px-4 py-3 font-medium">签订日期</th>
                <th className="text-left px-4 py-3 font-medium">状态</th>
              </tr>
            </thead>
            <tbody>
              {contracts.map(c => (
                <tr key={c.id} className="table-row">
                  <td className="table-cell font-mono text-primary-700 font-medium">{c.contractNumber}</td>
                  <td className="table-cell">{batches.find(b => b.id === c.batchId)?.name}</td>
                  <td className="table-cell flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-gray-400" />
                    {suppliers.find(s => s.id === c.supplierId)?.companyName}
                  </td>
                  <td className="table-cell font-semibold">¥{c.totalAmount.toLocaleString()}</td>
                  <td className="table-cell">{c.signDate}</td>
                  <td className="table-cell"><span className={cn('badge', statusBadgeMap[c.status])}>{statusTextMap[c.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
