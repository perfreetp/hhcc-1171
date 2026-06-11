import { useState } from 'react';
import { Plus, Search, Filter, Calendar, Package, Edit, Trash2, Eye, Users } from 'lucide-react';
import { useAppStore } from '@/store';
import { statusTextMap, statusBadgeMap } from '@/data/mockData';
import { cn } from '@/lib/utils';
import type { ProcurementBatch } from '@/types';

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'draft', label: '草稿' },
  { value: 'bidding', label: '招标中' },
  { value: 'quoting', label: '报价中' },
  { value: 'sampling', label: '样品验收' },
  { value: 'contracting', label: '合同确认' },
  { value: 'fulfilling', label: '履约中' },
  { value: 'completed', label: '已完成' },
];

export default function ProcurementPlan() {
  const { batches, suppliers, addBatch } = useAppStore();
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newBatch, setNewBatch] = useState({
    name: '',
    specification: '',
    grade: '一级',
    quantity: '',
    unit: '公斤',
    arrivalDate: '',
    qualityStandard: '',
    budget: '',
    remarks: '',
  });

  const filteredBatches = batches.filter((b) => {
    const matchSearch = b.name.toLowerCase().includes(searchText.toLowerCase()) || b.id.toLowerCase().includes(searchText.toLowerCase());
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const getSupplierNames = (ids: string[]) => {
    return suppliers.filter((s) => ids.includes(s.id)).map((s) => s.companyName).slice(0, 2).join('、');
  };

  const handleCreate = () => {
    if (!newBatch.name || !newBatch.quantity || !newBatch.arrivalDate) return;
    const batch: ProcurementBatch = {
      id: `B${String(batches.length + 1).padStart(3, '0')}`,
      name: newBatch.name,
      specification: newBatch.specification,
      grade: newBatch.grade,
      quantity: Number(newBatch.quantity),
      unit: newBatch.unit,
      arrivalDate: newBatch.arrivalDate,
      qualityStandard: newBatch.qualityStandard,
      status: 'draft',
      createdAt: new Date().toISOString().split('T')[0],
      budget: newBatch.budget ? Number(newBatch.budget) : undefined,
      remarks: newBatch.remarks,
      invitedSupplierIds: [],
    };
    addBatch(batch);
    setShowCreateModal(false);
    setNewBatch({ name: '', specification: '', grade: '一级', quantity: '', unit: '公斤', arrivalDate: '', qualityStandard: '', budget: '', remarks: '' });
  };

  const stats = [
    { label: '采购批次总数', value: batches.length, icon: Package, color: 'text-primary-600' },
    { label: '进行中批次', value: batches.filter(b => ['bidding', 'quoting', 'sampling', 'contracting', 'fulfilling'].includes(b.status)).length, icon: Calendar, color: 'text-accent-700' },
    { label: '已完成批次', value: batches.filter(b => b.status === 'completed').length, icon: Package, color: 'text-green-600' },
    { label: '合作供应商', value: suppliers.length, icon: Users, color: 'text-blue-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="stat-card">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-500">{stat.label}</div>
                <div className="text-2xl font-semibold text-gray-800 mt-1">{stat.value}</div>
              </div>
              <div className={cn('w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center', stat.color)}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <h2 className="font-serif text-lg font-semibold text-primary-800">采购批次列表</h2>
          <div className="flex flex-wrap gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                className="input-field pl-9 w-56"
                placeholder="搜索批次名称或编号"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
            <div className="relative">
              <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <select
                className="input-field pl-9 w-40 appearance-none pr-8"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <button className="btn-primary flex items-center gap-2" onClick={() => setShowCreateModal(true)}>
              <Plus className="w-4 h-4" />
              创建批次
            </button>
          </div>
        </div>

        <div className="overflow-x-auto -mx-6">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="table-header">
                <th className="text-left px-4 py-3 font-medium">批次编号</th>
                <th className="text-left px-4 py-3 font-medium">采购名称</th>
                <th className="text-left px-4 py-3 font-medium">规格/等级</th>
                <th className="text-left px-4 py-3 font-medium">数量</th>
                <th className="text-left px-4 py-3 font-medium">到货时间</th>
                <th className="text-left px-4 py-3 font-medium">邀请供应商</th>
                <th className="text-left px-4 py-3 font-medium">状态</th>
                <th className="text-left px-4 py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredBatches.map((batch, idx) => (
                <tr key={batch.id} className={cn('table-row animate-slide-up', { 'animation-delay': `${idx * 30}ms` })}>
                  <td className="table-cell font-mono text-primary-700 font-medium">{batch.id}</td>
                  <td className="table-cell">{batch.name}</td>
                  <td className="table-cell">
                    <div>{batch.specification || '-'}</div>
                    <div className="text-xs text-gray-500">{batch.grade}</div>
                  </td>
                  <td className="table-cell">{batch.quantity.toLocaleString()} {batch.unit}</td>
                  <td className="table-cell">{batch.arrivalDate}</td>
                  <td className="table-cell">
                    {batch.invitedSupplierIds.length > 0 ? (
                      <>
                        <div>{getSupplierNames(batch.invitedSupplierIds)}</div>
                        {batch.invitedSupplierIds.length > 2 && (
                          <div className="text-xs text-primary-600">等{batch.invitedSupplierIds.length}家</div>
                        )}
                      </>
                    ) : (
                      <span className="text-gray-400">未邀请</span>
                    )}
                  </td>
                  <td className="table-cell">
                    <span className={cn('badge', statusBadgeMap[batch.status])}>{statusTextMap[batch.status]}</span>
                  </td>
                  <td className="table-cell">
                    <div className="flex items-center gap-1">
                      <button className="p-1.5 hover:bg-primary-50 rounded-md text-primary-600 transition-colors"><Eye className="w-4 h-4" /></button>
                      <button className="p-1.5 hover:bg-primary-50 rounded-md text-primary-600 transition-colors"><Edit className="w-4 h-4" /></button>
                      <button className="p-1.5 hover:bg-red-50 rounded-md text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredBatches.length === 0 && (
          <div className="text-center py-16 text-gray-400">暂无匹配的采购批次</div>
        )}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-up shadow-2xl">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="font-serif text-xl font-semibold text-primary-800">创建采购批次</h3>
              <button onClick={() => setShowCreateModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <span className="text-2xl leading-none text-gray-500">&times;</span>
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">采购名称 *</label>
                  <input className="input-field" value={newBatch.name} onChange={(e) => setNewBatch({ ...newBatch, name: e.target.value })} placeholder="如：2026年Q3大蒜集中采购" />
                </div>
                <div>
                  <label className="label">规格要求</label>
                  <input className="input-field" value={newBatch.specification} onChange={(e) => setNewBatch({ ...newBatch, specification: e.target.value })} placeholder="如：6.0cm以上" />
                </div>
                <div>
                  <label className="label">等级</label>
                  <select className="input-field" value={newBatch.grade} onChange={(e) => setNewBatch({ ...newBatch, grade: e.target.value })}>
                    <option>特级</option>
                    <option>一级</option>
                    <option>二级</option>
                    <option>加工级</option>
                  </select>
                </div>
                <div>
                  <label className="label">采购数量 *</label>
                  <div className="flex gap-2">
                    <input type="number" className="input-field flex-1" value={newBatch.quantity} onChange={(e) => setNewBatch({ ...newBatch, quantity: e.target.value })} placeholder="数量" />
                    <select className="input-field w-24" value={newBatch.unit} onChange={(e) => setNewBatch({ ...newBatch, unit: e.target.value })}>
                      <option>公斤</option>
                      <option>吨</option>
                      <option>箱</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label">到货时间 *</label>
                  <input type="date" className="input-field" value={newBatch.arrivalDate} onChange={(e) => setNewBatch({ ...newBatch, arrivalDate: e.target.value })} />
                </div>
                <div>
                  <label className="label">预算金额（元）</label>
                  <input type="number" className="input-field" value={newBatch.budget} onChange={(e) => setNewBatch({ ...newBatch, budget: e.target.value })} placeholder="可选" />
                </div>
              </div>
              <div>
                <label className="label">质量标准</label>
                <textarea className="input-field min-h-[80px]" value={newBatch.qualityStandard} onChange={(e) => setNewBatch({ ...newBatch, qualityStandard: e.target.value })} placeholder="如：无发芽、无霉烂、杂质率≤1%" />
              </div>
              <div>
                <label className="label">备注</label>
                <textarea className="input-field min-h-[60px]" value={newBatch.remarks} onChange={(e) => setNewBatch({ ...newBatch, remarks: e.target.value })} />
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 flex justify-end gap-3 sticky bottom-0 bg-white">
              <button className="btn-secondary" onClick={() => setShowCreateModal(false)}>取消</button>
              <button className="btn-primary" onClick={handleCreate}>创建批次</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
