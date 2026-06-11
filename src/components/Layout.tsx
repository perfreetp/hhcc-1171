import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  ClipboardList,
  Hammer,
  Users,
  BarChart3,
  TestTube,
  FileSignature,
  Truck,
  PieChart,
  Leaf,
  Bell,
  User,
  Menu,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/procurement-plan', label: '采购计划', icon: ClipboardList },
  { path: '/bidding-hall', label: '招标大厅', icon: Hammer },
  { path: '/supplier-registration', label: '供应商报名', icon: Users },
  { path: '/quotation-comparison', label: '报价比价', icon: BarChart3 },
  { path: '/sample-acceptance', label: '样品验收', icon: TestTube },
  { path: '/contract-confirmation', label: '合同确认', icon: FileSignature },
  { path: '/fulfillment-tracking', label: '履约跟踪', icon: Truck },
  { path: '/settlement-review', label: '结算复盘', icon: PieChart },
];

const pageTitles: Record<string, string> = {
  '/procurement-plan': '采购计划',
  '/bidding-hall': '招标大厅',
  '/supplier-registration': '供应商报名',
  '/quotation-comparison': '报价比价',
  '/sample-acceptance': '样品验收',
  '/contract-confirmation': '合同确认',
  '/fulfillment-tracking': '履约跟踪',
  '/settlement-review': '结算复盘',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const getPageTitle = () => {
    for (const path of Object.keys(pageTitles)) {
      if (location.pathname.startsWith(path)) {
        return pageTitles[path];
      }
    }
    return '大蒜采购竞价平台';
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-cream-100 to-primary-50/30">
      <aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-50 flex flex-col bg-gradient-to-b from-primary-800 to-primary-900 text-white transition-all duration-300 shadow-xl',
          sidebarOpen ? 'w-64' : 'w-0 lg:w-20 overflow-hidden'
        )}
      >
        <div className="h-16 flex items-center gap-3 px-5 border-b border-primary-700/50">
          <div className="w-10 h-10 rounded-xl bg-accent-500 flex items-center justify-center flex-shrink-0 shadow-lg">
            <Leaf className="w-6 h-6 text-primary-900" strokeWidth={2.5} />
          </div>
          {sidebarOpen && (
            <div className="overflow-hidden animate-fade-in">
              <div className="font-serif text-lg font-semibold tracking-wide">蒜荟采</div>
              <div className="text-xs text-primary-200 mt-0.5">大蒜采购竞价平台</div>
            </div>
          )}
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group',
                  isActive
                    ? 'bg-accent-500/90 text-primary-900 font-medium shadow-md'
                    : 'text-primary-100 hover:bg-primary-700/50 hover:text-white'
                )
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" strokeWidth={2} />
              {sidebarOpen && <span className="text-sm animate-fade-in">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {sidebarOpen && (
          <div className="p-4 border-t border-primary-700/50 animate-fade-in">
            <div className="bg-primary-700/30 rounded-lg p-3">
              <div className="text-xs text-primary-200 mb-1">今日采购动态</div>
              <div className="text-sm font-medium">3 个批次报价中</div>
              <div className="text-xs text-primary-200 mt-1">2 个样品待验收</div>
            </div>
          </div>
        )}
      </aside>

      {!sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/80 backdrop-blur-sm border-b border-primary-100 flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              className="p-2 hover:bg-primary-50 rounded-lg transition-colors"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X className="w-5 h-5 text-primary-700" /> : <Menu className="w-5 h-5 text-primary-700" />}
            </button>
            <div>
              <h1 className="font-serif text-xl font-semibold text-primary-800">{getPageTitle()}</h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 hover:bg-primary-50 rounded-lg transition-colors">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-sm">
                <User className="w-5 h-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <div className="text-sm font-medium text-gray-800">采购部王经理</div>
                <div className="text-xs text-gray-500">连锁餐饮集团</div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">
          <div className="animate-fade-in">{children}</div>
        </main>
      </div>
    </div>
  );
}
