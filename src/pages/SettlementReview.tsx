import {
  TrendingUp, DollarSign, Wallet, Clock, ShieldCheck, Building2,
  Award, Medal, Trophy, BarChart3, PieChart as PieChartIcon, TrendingDown,
} from 'lucide-react';
import { useAppStore } from '@/store';
import { cn } from '@/lib/utils';
import { statusTextMap } from '@/data/mockData';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell,
} from 'recharts';

const PRIMARY = '#1B5E20';
const ACCENT = '#F9A825';
const PIE_COLORS = ['#1B5E20', '#66BB6A', '#F9A825', '#4CAF50', '#A5D6A7', '#FFEB3B', '#81C784'];

const fmtMoney = (v: number) => v >= 10000 ? `${(v / 10000).toFixed(1)}万` : v.toLocaleString();

const getRankBadge = (rank: number) => {
  if (rank === 1) return { icon: Trophy, color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200' };
  if (rank === 2) return { icon: Medal, color: 'text-gray-500', bg: 'bg-gray-50', border: 'border-gray-200' };
  if (rank === 3) return { icon: Award, color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200' };
  return null;
};

export default function SettlementReview() {
  const { settlementStats, monthlyTrends, supplierRankings, batches, contracts } = useAppStore();

  const statsCards = [
    { label: '采购总金额', value: fmtMoney(settlementStats.totalProcurementAmount), unit: '元', icon: DollarSign, iconBg: 'bg-primary-50', iconColor: 'text-primary-700', valueSize: 'text-3xl', highlight: true },
    { label: '节省金额', value: fmtMoney(settlementStats.totalSavedAmount), unit: '元', icon: Wallet, iconBg: 'bg-green-50', iconColor: 'text-green-600', valueColor: 'text-green-600' },
    { label: '节省率', value: `${settlementStats.savingsRate.toFixed(1)}%`, icon: TrendingUp, iconBg: 'bg-primary-50', iconColor: 'text-primary-700', showTrend: true },
    { label: '准时交付率', value: `${settlementStats.onTimeDeliveryRate.toFixed(1)}%`, icon: Clock, iconBg: 'bg-blue-50', iconColor: 'text-blue-600' },
    { label: '质量合格率', value: `${settlementStats.qualityPassRate.toFixed(1)}%`, icon: ShieldCheck, iconBg: 'bg-primary-50', iconColor: 'text-primary-700' },
    { label: '活跃供应商数', value: settlementStats.activeSuppliers, unit: '家', icon: Building2, iconBg: 'bg-accent-50', iconColor: 'text-accent-700' },
  ];

  const batchStatusData = Object.entries(
    batches.reduce((acc, b) => ({ ...acc, [b.status]: (acc[b.status] || 0) + 1 }), {} as Record<string, number>)
  ).map(([status, value]) => ({ name: statusTextMap[status] || status, value, status }));

  const cumulativeSavings = monthlyTrends.reduce((acc, item) => {
    const prev = acc.length > 0 ? acc[acc.length - 1].cumulative : 0;
    return [...acc, { month: item.month.slice(5), cumulative: prev + item.savedAmount }];
  }, [] as { month: string; cumulative: number }[]);

  const topSaveBatches = contracts
    .map((c) => {
      const batch = batches.find((b) => b.id === c.batchId);
      const saved = Math.max(0, (batch?.budget || 0) - c.totalAmount);
      return {
        id: c.batchId, name: batch?.name || '', budget: batch?.budget || 0, actual: c.totalAmount,
        saved, savedRate: batch?.budget ? ((saved / batch.budget) * 100).toFixed(1) : '0',
      };
    })
    .sort((a, b) => b.saved - a.saved)
    .slice(0, 3);

  const tooltipStyle = { borderRadius: '12px', border: '1px solid #E8F5E9' };
  const yAxisProps = { tick: { fontSize: 12 }, stroke: '#9E9E9E' };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statsCards.map((stat, i) => (
          <div key={i} className={cn('stat-card', stat.highlight && 'border-primary-600')}>
            <div className="flex items-center justify-between mb-3">
              <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', stat.iconBg)}>
                <stat.icon className={cn('w-5 h-5', stat.iconColor)} />
              </div>
              {stat.showTrend && (
                <div className="flex items-center gap-1 text-xs text-primary-600 bg-primary-50 px-2 py-1 rounded-full">
                  <TrendingUp className="w-3 h-3" /><span>上升</span>
                </div>
              )}
            </div>
            <div className="text-sm text-gray-500 mb-1">{stat.label}</div>
            <div className="flex items-baseline gap-1">
              <span className={cn('font-bold text-gray-800', stat.valueSize || 'text-2xl', stat.valueColor)}>{stat.value}</span>
              {stat.unit && <span className="text-xs text-gray-400">{stat.unit}</span>}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <h3 className="font-serif text-lg font-semibold text-primary-800 flex items-center gap-2 mb-5">
            <BarChart3 className="w-5 h-5 text-primary-600" />月度采购与节省趋势
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyTrends.map((m) => ({ ...m, month: m.month.slice(5) }))}>
              <defs>
                <linearGradient id="cp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={PRIMARY} stopOpacity={0.2} /><stop offset="95%" stopColor={PRIMARY} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="cs" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={ACCENT} stopOpacity={0.2} /><stop offset="95%" stopColor={ACCENT} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8F5E9" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#9E9E9E" />
              <YAxis yAxisId="left" {...yAxisProps} tickFormatter={(v) => fmtMoney(v)} />
              <YAxis yAxisId="right" orientation="right" {...yAxisProps} tickFormatter={(v) => fmtMoney(v)} />
              <Tooltip formatter={(v: number) => [`¥${v.toLocaleString()}`, '']} contentStyle={tooltipStyle} />
              <Legend />
              <Area yAxisId="left" type="monotone" dataKey="procurementAmount" name="采购金额" stroke={PRIMARY} fill="url(#cp)" strokeWidth={2} />
              <Area yAxisId="right" type="monotone" dataKey="savedAmount" name="节省金额" stroke={ACCENT} fill="url(#cs)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-serif text-lg font-semibold text-primary-800 flex items-center gap-2 mb-5">
            <PieChartIcon className="w-5 h-5 text-primary-600" />批次状态分布
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={batchStatusData} cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={3} dataKey="value" strokeWidth={0}>
                {batchStatusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-2 justify-center mt-2">
            {batchStatusData.map((item, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs text-gray-600">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                <span>{item.name}</span><span className="font-medium text-gray-800">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="font-serif text-lg font-semibold text-primary-800 flex items-center gap-2 mb-5">
          <Trophy className="w-5 h-5 text-accent-600" />供应商综合排名
        </h3>
        <div className="overflow-x-auto -mx-6">
          <table className="w-full min-w-[700px]">
            <thead><tr className="table-header">
              <th className="text-left px-4 py-3 font-medium w-20">排名</th>
              <th className="text-left px-4 py-3 font-medium">供应商名称</th>
              <th className="text-left px-4 py-3 font-medium">价格竞争力</th>
              <th className="text-left px-4 py-3 font-medium">质量评分</th>
              <th className="text-left px-4 py-3 font-medium">准时率</th>
              <th className="text-left px-4 py-3 font-medium">综合评分</th>
              <th className="text-left px-4 py-3 font-medium">合作订单</th>
            </tr></thead>
            <tbody>
              {supplierRankings.map((s, idx) => {
                const rank = idx + 1; const badge = getRankBadge(rank);
                return (
                  <tr key={s.supplierId} className={cn('table-row animate-slide-up', idx <= 2 && 'bg-accent-50/30')}>
                    <td className="table-cell">
                      {badge ? (
                        <div className={cn('inline-flex items-center justify-center w-8 h-8 rounded-full border', badge.bg, badge.border)}>
                          <badge.icon className={cn('w-4 h-4', badge.color)} />
                        </div>
                      ) : (
                        <span className="inline-flex items-center justify-center w-8 h-8 text-sm font-medium text-gray-500">{rank}</span>
                      )}
                    </td>
                    <td className="table-cell font-medium text-gray-800">{s.companyName}</td>
                    <td className="table-cell"><div className="flex items-center gap-2">
                      <div className="w-16 progress-bar"><div className="progress-fill" style={{ width: `${s.priceCompetitiveness}%` }} /></div>
                      <span className="text-sm text-gray-600">{s.priceCompetitiveness}</span>
                    </div></td>
                    <td className="table-cell"><div className="flex items-center gap-2">
                      <div className="w-16 progress-bar"><div className="progress-fill" style={{ width: `${s.qualityScore}%` }} /></div>
                      <span className="text-sm text-gray-600">{s.qualityScore}</span>
                    </div></td>
                    <td className="table-cell"><span className="text-sm font-medium text-primary-700">{s.onTimeRate}%</span></td>
                    <td className="table-cell">
                      <span className={cn('inline-flex items-center px-2.5 py-1 rounded-full text-sm font-bold', rank <= 3 ? 'bg-accent-100 text-accent-800' : 'bg-primary-50 text-primary-700')}>
                        {s.overallScore}
                      </span>
                    </td>
                    <td className="table-cell text-gray-600">{s.totalOrders} 单</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-serif text-lg font-semibold text-primary-800 flex items-center gap-2 mb-5">
            <TrendingUp className="w-5 h-5 text-primary-600" />累计节省趋势
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={cumulativeSavings}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8F5E9" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#9E9E9E" />
              <YAxis tick={{ fontSize: 12 }} stroke="#9E9E9E" tickFormatter={(v) => fmtMoney(v)} />
              <Tooltip formatter={(v: number) => [`¥${v.toLocaleString()}`, '累计节省']} contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="cumulative" stroke={PRIMARY} strokeWidth={3} dot={{ fill: PRIMARY, r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-serif text-lg font-semibold text-primary-800 flex items-center gap-2 mb-5">
            <TrendingDown className="w-5 h-5 text-green-600" />TOP3 节省最多批次
          </h3>
          <div className="space-y-4">
            {topSaveBatches.map((batch, idx) => {
              const badge = getRankBadge(idx + 1);
              const percent = batch.budget > 0 ? (batch.saved / batch.budget) * 100 : 0;
              return (
                <div key={batch.id} className={cn('p-4 rounded-xl border transition-all', badge?.bg || 'bg-gray-50', badge?.border || 'border-gray-100')}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      {badge && (
                        <div className={cn('flex items-center justify-center w-8 h-8 rounded-full border flex-shrink-0', badge.bg, badge.border)}>
                          <badge.icon className={cn('w-4 h-4', badge.color)} />
                        </div>
                      )}
                      <div><div className="font-medium text-gray-800">{batch.name}</div><div className="text-xs text-gray-500 mt-0.5">{batch.id}</div></div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600">¥{batch.saved.toLocaleString()}</div>
                      <div className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full inline-flex items-center gap-1 mt-1">
                        <TrendingDown className="w-3 h-3" />节省 {batch.savedRate}%
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-3 text-xs text-gray-500">
                    <span>预算 ¥{batch.budget.toLocaleString()}</span>
                    <span className="w-1 h-1 rounded-full bg-gray-300" />
                    <span>实际 ¥{batch.actual.toLocaleString()}</span>
                  </div>
                  <div className="mt-2 progress-bar">
                    <div className="progress-fill bg-gradient-to-r from-green-400 to-green-600" style={{ width: `${percent}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
