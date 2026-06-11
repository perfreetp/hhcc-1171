import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Package, RefreshCw, TrendingDown, TrendingUp, Award, ChevronDown } from 'lucide-react';
import { useAppStore } from '@/store';
import { cn } from '@/lib/utils';
import type { Quotation } from '@/types';

export default function QuotationComparison() {
  const { batches, suppliers, quotations, biddingRounds } = useAppStore();
  const [selectedBatchId, setSelectedBatchId] = useState(batches.find(b => b.status === 'quoting')?.id || batches[0]?.id || '');
  const [selectedRoundId, setSelectedRoundId] = useState('');

  const batchRounds = biddingRounds.filter(r => r.batchId === selectedBatchId);
  const currentRoundId = selectedRoundId || batchRounds[0]?.id || '';

  const roundQuotations = useMemo(() => {
    return quotations.filter(q => q.batchId === selectedBatchId && q.roundId === currentRoundId);
  }, [quotations, selectedBatchId, currentRoundId]);

  const quotationData = useMemo(() => {
    return roundQuotations.map(q => {
      const supplier = suppliers.find(s => s.id === q.supplierId);
      const taxInclusiveUnitPrice = q.unitPrice * (1 + q.taxRate);
      const totalWithShipping = q.totalPrice + q.shippingFee;
      return {
        ...q,
        supplierName: supplier?.companyName || '未知供应商',
        taxInclusiveUnitPrice,
        totalWithShipping,
      };
    }).sort((a, b) => a.totalWithShipping - b.totalWithShipping);
  }, [roundQuotations, suppliers]);

  const priceAnalysis = useMemo(() => {
    if (quotationData.length === 0) return { min: 0, max: 0, avg: 0, diffRate: 0 };
    const prices = quotationData.map(q => q.totalWithShipping);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
    const diffRate = ((max - min) / min * 100);
    return { min, max, avg, diffRate };
  }, [quotationData]);

  const chartData = quotationData.map(q => ({
    name: q.supplierName.slice(0, 6) + '...',
    fullName: q.supplierName,
    含税含运总价: q.totalWithShipping,
  }));

  const selectedBatch = batches.find(b => b.id === selectedBatchId);

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <h2 className="font-serif text-lg font-semibold text-primary-800 flex items-center gap-2">
            <Package className="w-5 h-5" />
            报价比价
          </h2>
          <div className="flex flex-wrap gap-3 items-center">
            <div className="relative">
              <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <select
                className="input-field pr-9 appearance-none w-56"
                value={selectedBatchId}
                onChange={(e) => { setSelectedBatchId(e.target.value); setSelectedRoundId(''); }}
              >
                {batches.map(b => (
                  <option key={b.id} value={b.id}>{b.id} - {b.name}</option>
                ))}
              </select>
            </div>
            <button className="btn-primary flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              发起新一轮报价
            </button>
          </div>
        </div>

        {selectedBatch && (
          <div className="bg-primary-50/50 rounded-xl p-4 mb-5 border border-primary-100">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div><span className="text-gray-500">采购规格：</span><span className="font-medium text-gray-800">{selectedBatch.specification}</span></div>
              <div><span className="text-gray-500">等级：</span><span className="font-medium text-gray-800">{selectedBatch.grade}</span></div>
              <div><span className="text-gray-500">数量：</span><span className="font-medium text-gray-800">{selectedBatch.quantity.toLocaleString()} {selectedBatch.unit}</span></div>
              <div><span className="text-gray-500">预算：</span><span className="font-medium text-primary-700">¥{selectedBatch.budget?.toLocaleString() || '-'}</span></div>
            </div>
          </div>
        )}

        {batchRounds.length > 0 && (
          <div className="flex gap-2 mb-5 flex-wrap border-b border-gray-100 -mx-6 px-6 pb-5">
            {batchRounds.map(round => (
              <button
                key={round.id}
                onClick={() => setSelectedRoundId(round.id)}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                  currentRoundId === round.id
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                )}
              >
                第{round.roundNumber}轮
                <span className={cn('ml-2 text-xs', currentRoundId === round.id ? 'text-primary-100' : 'text-gray-400')}>
                  {round.status === 'active' ? '进行中' : round.status === 'ended' ? '已结束' : '即将开始'}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="mb-6">
          <h3 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-primary-600" />
            供应商报价对比
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" tickFormatter={(v) => `¥${(v / 10000).toFixed(1)}万`} tick={{ fontSize: 12 }} />
                <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value: number) => [`¥${value.toLocaleString()}`, '含税含运总价']} labelFormatter={(l, p) => p?.[0]?.payload?.fullName || l} />
                <Bar dataKey="含税含运总价" fill="#b8860b" radius={[0, 6, 6, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-green-50 rounded-xl p-4 border border-green-100">
            <div className="text-xs text-green-600 flex items-center gap-1 mb-1"><TrendingDown className="w-3 h-3" />最低价</div>
            <div className="text-xl font-semibold text-green-700">¥{priceAnalysis.min.toLocaleString()}</div>
          </div>
          <div className="bg-red-50 rounded-xl p-4 border border-red-100">
            <div className="text-xs text-red-600 flex items-center gap-1 mb-1"><TrendingUp className="w-3 h-3" />最高价</div>
            <div className="text-xl font-semibold text-red-700">¥{priceAnalysis.max.toLocaleString()}</div>
          </div>
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
            <div className="text-xs text-blue-600 mb-1">平均价</div>
            <div className="text-xl font-semibold text-blue-700">¥{Math.round(priceAnalysis.avg).toLocaleString()}</div>
          </div>
          <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
            <div className="text-xs text-amber-600 mb-1">差价率</div>
            <div className="text-xl font-semibold text-amber-700">{priceAnalysis.diffRate.toFixed(1)}%</div>
          </div>
        </div>

        <div>
          <h3 className="font-medium text-gray-700 mb-3">比价明细</h3>
          <div className="overflow-x-auto -mx-6">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="table-header">
                  <th className="text-left px-4 py-3 font-medium">排名</th>
                  <th className="text-left px-4 py-3 font-medium">供应商</th>
                  <th className="text-right px-4 py-3 font-medium">单价(元)</th>
                  <th className="text-right px-4 py-3 font-medium">税率</th>
                  <th className="text-right px-4 py-3 font-medium">运费(元)</th>
                  <th className="text-right px-4 py-3 font-medium">含税单价(元)</th>
                  <th className="text-right px-4 py-3 font-medium">含税含运总价(元)</th>
                </tr>
              </thead>
              <tbody>
                {quotationData.map((q, idx) => (
                  <tr key={q.id} className="table-row">
                    <td className="table-cell">
                      <span className={cn(
                        'inline-flex items-center justify-center w-7 h-7 rounded-full text-sm font-medium',
                        idx === 0 ? 'bg-amber-100 text-amber-700' : idx === 1 ? 'bg-gray-100 text-gray-600' : idx === 2 ? 'bg-orange-100 text-orange-700' : 'bg-gray-50 text-gray-500'
                      )}>
                        {idx === 0 && <Award className="w-4 h-4" />}
                        {idx > 0 && idx + 1}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="font-medium text-gray-800">{q.supplierName}</div>
                      <div className="text-xs text-gray-400">{suppliers.find(s => s.id === q.supplierId)?.region}</div>
                    </td>
                    <td className="table-cell text-right">{q.unitPrice.toFixed(2)}</td>
                    <td className="table-cell text-right">{(q.taxRate * 100).toFixed(0)}%</td>
                    <td className="table-cell text-right">{q.shippingFee.toLocaleString()}</td>
                    <td className="table-cell text-right">{q.taxInclusiveUnitPrice.toFixed(2)}</td>
                    <td className="table-cell text-right font-semibold text-primary-700">¥{q.totalWithShipping.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {quotationData.length === 0 && (
            <div className="text-center py-16 text-gray-400">当前轮次暂无报价数据</div>
          )}
        </div>
      </div>
    </div>
  );
}
