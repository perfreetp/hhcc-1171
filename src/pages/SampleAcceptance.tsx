import { useState, useMemo } from 'react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, ResponsiveContainer } from 'recharts';
import { ClipboardCheck, User, Upload, ChevronDown, FileText, Award } from 'lucide-react';
import { useAppStore } from '@/store';
import { cn } from '@/lib/utils';

const SCORE_FIELDS = [
  { key: 'appearanceScore', label: '外观' },
  { key: 'fullnessScore', label: '饱满度' },
  { key: 'moistureScore', label: '含水量' },
  { key: 'impurityScore', label: '杂质率' },
] as const;

export default function SampleAcceptance() {
  const { batches, suppliers, samples, updateSample } = useAppStore();
  const [selectedBatchId, setSelectedBatchId] = useState(batches.find(b => b.status === 'sampling')?.id || batches[0]?.id || '');
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(null);
  const [scores, setScores] = useState({ appearanceScore: 85, fullnessScore: 85, moistureScore: 85, impurityScore: 85 });
  const [inspector, setInspector] = useState('');
  const [notes, setNotes] = useState('');

  const batchSamples = samples.filter(s => s.batchId === selectedBatchId);
  const currentSample = selectedSampleId ? samples.find(s => s.id === selectedSampleId) : null;

  const totalScore = useMemo(() => {
    const values = Object.values(scores);
    return values.reduce((a, b) => a + b, 0) / values.length;
  }, [scores]);

  const handleSelectSample = (sampleId: string) => {
    const sample = samples.find(s => s.id === sampleId);
    if (sample) {
      setSelectedSampleId(sampleId);
      setScores({
        appearanceScore: sample.appearanceScore,
        fullnessScore: sample.fullnessScore,
        moistureScore: sample.moistureScore,
        impurityScore: sample.impurityScore,
      });
      setInspector(sample.inspector);
      setNotes(sample.notes || '');
    }
  };

  const radarData = SCORE_FIELDS.map(f => ({
    subject: f.label,
    当前评分: scores[f.key],
    ...(currentSample && { 历史评分: currentSample.totalScore }),
  }));

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-primary-600';
    if (score >= 70) return 'text-amber-600';
    return 'text-red-600';
  };

  const getScoreBg = (score: number) => {
    if (score >= 90) return 'bg-green-100';
    if (score >= 80) return 'bg-primary-100';
    if (score >= 70) return 'bg-amber-100';
    return 'bg-red-100';
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <h2 className="font-serif text-lg font-semibold text-primary-800 flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5" />
            样品验收
          </h2>
          <div className="relative">
            <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <select
              className="input-field pr-9 appearance-none w-56"
              value={selectedBatchId}
              onChange={(e) => { setSelectedBatchId(e.target.value); setSelectedSampleId(null); }}
            >
              {batches.map(b => (
                <option key={b.id} value={b.id}>{b.id} - {b.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="font-medium text-gray-700 mb-3">样品列表</h3>
          <div className="overflow-x-auto -mx-6">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="table-header">
                  <th className="text-left px-4 py-3 font-medium">供应商</th>
                  <th className="text-left px-4 py-3 font-medium">收样日期</th>
                  <th className="text-center px-4 py-3 font-medium">外观</th>
                  <th className="text-center px-4 py-3 font-medium">饱满度</th>
                  <th className="text-center px-4 py-3 font-medium">含水量</th>
                  <th className="text-center px-4 py-3 font-medium">杂质率</th>
                  <th className="text-center px-4 py-3 font-medium">综合评分</th>
                  <th className="text-left px-4 py-3 font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {batchSamples.map(sample => {
                  const supplier = suppliers.find(s => s.id === sample.supplierId);
                  return (
                    <tr
                      key={sample.id}
                      className={cn('table-row cursor-pointer transition-colors', selectedSampleId === sample.id && 'bg-primary-50/50')}
                      onClick={() => handleSelectSample(sample.id)}
                    >
                      <td className="table-cell">
                        <div className="font-medium text-gray-800">{supplier?.companyName || '-'}</div>
                        <div className="text-xs text-gray-400">{supplier?.region}</div>
                      </td>
                      <td className="table-cell">{sample.receivedAt}</td>
                      <td className="table-cell text-center">{sample.appearanceScore}</td>
                      <td className="table-cell text-center">{sample.fullnessScore}</td>
                      <td className="table-cell text-center">{sample.moistureScore}</td>
                      <td className="table-cell text-center">{sample.impurityScore}</td>
                      <td className="table-cell text-center">
                        <span className={cn('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-sm font-medium', getScoreBg(sample.totalScore), getScoreColor(sample.totalScore))}>
                          <Award className="w-3 h-3" />
                          {sample.totalScore.toFixed(1)}
                        </span>
                      </td>
                      <td className="table-cell">
                        <button
                          className={cn(
                            'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                            selectedSampleId === sample.id
                              ? 'bg-primary-600 text-white'
                              : 'bg-primary-50 text-primary-600 hover:bg-primary-100'
                          )}
                          onClick={(e) => { e.stopPropagation(); handleSelectSample(sample.id); }}
                        >
                          {selectedSampleId === sample.id ? '评分中' : '评分'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {batchSamples.length === 0 && (
            <div className="text-center py-16 text-gray-400">当前批次暂无样品数据</div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="font-medium text-gray-700 mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary-600" />
              多维度评分对比
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12, fill: '#4b5563' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <Radar name="当前评分" dataKey="当前评分" stroke="#b8860b" fill="#b8860b" fillOpacity={0.4} strokeWidth={2} />
                  {currentSample && <Radar name="历史评分" dataKey="历史评分" stroke="#9ca3af" fill="#9ca3af" fillOpacity={0.1} strokeDasharray="3 3" />}
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-medium text-gray-700 flex items-center gap-2">
              <Award className="w-4 h-4 text-primary-600" />
              质量评分
            </h3>

            {SCORE_FIELDS.map(field => (
              <div key={field.key}>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm text-gray-600">{field.label}</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={scores[field.key]}
                    onChange={(e) => setScores({ ...scores, [field.key]: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })}
                    className="w-16 text-right text-sm font-medium border-b border-gray-200 focus:border-primary-500 outline-none bg-transparent"
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={scores[field.key]}
                  onChange={(e) => setScores({ ...scores, [field.key]: Number(e.target.value) })}
                  className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-primary-600"
                />
              </div>
            ))}

            <div className="flex items-center justify-between py-3 border-t border-gray-100">
              <span className="font-medium text-gray-700">综合评分（自动计算）</span>
              <span className={cn('text-2xl font-bold', getScoreColor(totalScore))}>{totalScore.toFixed(1)}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="label flex items-center gap-1"><User className="w-3.5 h-3.5" />检验员</label>
                <input
                  className="input-field"
                  placeholder="请输入检验员姓名"
                  value={inspector}
                  onChange={(e) => setInspector(e.target.value)}
                />
              </div>
              <div>
                <label className="label flex items-center gap-1"><Upload className="w-3.5 h-3.5" />检验报告</label>
                <div className="border-2 border-dashed border-gray-200 rounded-xl px-4 py-3 text-center text-sm text-gray-400 hover:border-primary-300 hover:bg-primary-50/30 transition-colors cursor-pointer">
                  点击上传PDF文件
                </div>
              </div>
            </div>

            <div>
              <label className="label">备注</label>
              <textarea
                className="input-field min-h-[72px]"
                placeholder="请输入验收备注信息..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button className="btn-secondary">取消</button>
              <button
                className="btn-primary"
                disabled={!selectedSampleId}
                onClick={() => {
                  if (selectedSampleId) {
                    updateSample(selectedSampleId, {
                      ...scores,
                      totalScore,
                      inspector,
                      notes,
                    });
                  }
                }}
              >
                保存评分
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
