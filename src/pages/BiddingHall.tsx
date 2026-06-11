import { useState, useMemo } from 'react';
import { Search, Filter, Gavel, Clock, Users, TrendingUp, Package, MapPin, Calendar, Timer } from 'lucide-react';
import { useAppStore } from '@/store';
import { statusTextMap, statusBadgeMap } from '@/data/mockData';
import { cn } from '@/lib/utils';

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'bidding', label: '招标中' },
  { value: 'quoting', label: '报价中' },
  { value: 'sampling', label: '样品验收' },
  { value: 'contracting', label: '合同确认' },
  { value: 'fulfilling', label: '履约中' },
  { value: 'completed', label: '已完成' },
];

const progressMap: Record<string, number> = {
  bidding: 20,
  quoting: 45,
  sampling: 65,
  contracting: 80,
  fulfilling: 90,
  completed: 100,
};

export default function BiddingHall() {
  const { batches, registrations, biddingRounds } = useAppStore();
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const activeBatches = batches.filter((b) => ['bidding', 'quoting', 'sampling', 'contracting', 'fulfilling'].includes(b.status));

  const stats = useMemo(() => {
    const totalBudget = activeBatches.reduce((sum, b) => sum + (b.budget || 0), 0);
    const uniqueSuppliers = new Set(
      registrations.filter((r) => activeBatches.some((b) => b.id === r.batchId)).map((r) => r.supplierId)
    );
    return [
      { label: '招标中批次', value: activeBatches.filter((b) => b.status === 'bidding' || b.status === 'quoting').length, icon: Gavel, color: 'text-emerald-600' },
      { label: '待报价批次', value: activeBatches.filter((b) => b.status === 'quoting').length, icon: Clock, color: 'text-amber-600' },
      { label: '参与供应商数', value: uniqueSuppliers.size, icon: Users, color: 'text-blue-600' },
      { label: '预计采购额', value: `¥${(totalBudget / 10000).toFixed(1)}万`, icon: TrendingUp, color: 'text-emerald-700' },
    ];
  }, [activeBatches, registrations]);

  const filteredBatches = batches.filter((b) => {
    if (b.status === 'draft' || b.status === 'cancelled') return false;
    const matchSearch = b.name.toLowerCase().includes(searchText.toLowerCase()) || b.id.toLowerCase().includes(searchText.toLowerCase());
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const getParticipantCount = (batchId: string) => {
    return registrations.filter((r) => r.batchId === batchId && r.status !== 'rejected').length;
  };

  const getRoundProgress = (batchId: string) => {
    const rounds = biddingRounds.filter((r) => r.batchId === batchId);
    if (rounds.length === 0) return { current: 0, total: 0, percent: 0 };
    const ended = rounds.filter((r) => r.status === 'ended').length;
    const active = rounds.some((r) => r.status === 'active') ? 1 : 0;
    const current = ended + active;
    return { current, total: rounds.length, percent: Math.round((current / rounds.length) * 100) };
  };

  const getCountdown = (batchId: string) => {
    const rounds = biddingRounds.filter((r) => r.batchId === batchId);
    const active = rounds.find((r) => r.status === 'active');
    const upcoming = rounds.find((r) => r.status === 'upcoming');
    const target = active ? active.endTime : upcoming ? upcoming.startTime : null;
    if (!target) return '已截止';
    const diff = new Date(target).getTime() - Date.now();
    if (diff <= 0) return '已截止';
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    if (days > 0) return `${days}天${hours}小时`;
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}小时${minutes}分`;
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="stat-card hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-500">{stat.label}</div>
                <div className="text-2xl font-semibold text-gray-800 mt-1">{stat.value}</div>
              </div>
              <div className={cn('w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center', stat.color)}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <h2 className="font-serif text-lg font-semibold text-emerald-800">招标大厅</h2>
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
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredBatches.map((batch, idx) => {
            const participants = getParticipantCount(batch.id);
            const roundProgress = getRoundProgress(batch.id);
            const countdown = getCountdown(batch.id);
            const progressPercent = progressMap[batch.status] || 0;

            return (
              <div
                key={batch.id}
                className={cn(
                  'bg-white rounded-xl border border-gray-100 p-5 hover:shadow-xl hover:shadow-emerald-100/50 transition-all duration-300 animate-slide-up cursor-pointer group',
                  { 'animation-delay': `${idx * 50}ms` }
                )}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-mono text-sm text-emerald-600 font-medium">{batch.id}</div>
                    <h3 className="font-semibold text-gray-800 mt-1 group-hover:text-emerald-700 transition-colors line-clamp-1">{batch.name}</h3>
                  </div>
                  <span className={cn('badge', statusBadgeMap[batch.status])}>{statusTextMap[batch.status]}</span>
                </div>

                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-gray-400" />
                    <span>{batch.specification || '通用规格'} · {batch.grade}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>{batch.quantity.toLocaleString()} {batch.unit}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span>到货日期 {batch.arrivalDate}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5 text-sm text-gray-500">
                    <Users className="w-4 h-4" />
                    <span>{participants} 家供应商</span>
                  </div>
                  {roundProgress.total > 0 && (
                    <div className="text-sm text-emerald-600 font-medium">
                      第 {roundProgress.current}/{roundProgress.total} 轮
                    </div>
                  )}
                </div>

                {roundProgress.total > 0 && (
                  <div className="mb-3">
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full transition-all duration-500"
                        style={{ width: `${roundProgress.percent}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="mb-3">
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                    <span>招标进度</span>
                    <span>{progressPercent}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full transition-all duration-500"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                  <div className="flex items-center gap-1.5 text-sm">
                    <Timer className="w-4 h-4 text-amber-500" />
                    <span className={cn(countdown === '已截止' ? 'text-gray-400' : 'text-amber-600 font-medium')}>
                      {countdown}
                    </span>
                  </div>
                  {batch.budget && (
                    <span className="text-sm text-gray-500">
                      预算 <span className="font-semibold text-emerald-700">¥{(batch.budget / 10000).toFixed(1)}万</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {filteredBatches.length === 0 && (
          <div className="text-center py-16 text-gray-400">暂无匹配的招标批次</div>
        )}
      </div>
    </div>
  );
}
