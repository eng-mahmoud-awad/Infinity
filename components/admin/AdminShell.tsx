'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  ArrowUpLeft,
  Briefcase,
  FolderKanban,
  Inbox,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  DemoItem,
  LeadItem,
  PackageItem,
  PortfolioItem,
  ServiceItem,
  SiteData,
  SiteSettings,
} from '@/types/cms';
import OverviewTab, { type AdminTabId } from './OverviewTab';
import SettingsTab from './SettingsTab';
import ServicesTab from './ServicesTab';
import LiveDemoTab from './LiveDemoTab';
import PortfolioTab from './PortfolioTab';
import BeforeAfterTab from './BeforeAfterTab';
import PackagesTab from './PackagesTab';
import LeadsTab from './LeadsTab';

const DEFAULT_SETTINGS_FALLBACK: SiteSettings = {
  id: 'default',
  heroHeadline: 'بنحول معرضك لبراند بيبيع',
  heroSubtitle: 'INFINITY STUDIO — FURNITURE MEDIA & WEB',
  marqueeText:
    'تصوير معارض • هويات بصرية • مواقع إلكترونية • فيديو ريلز • INFINITY STUDIO',
  heroVideoUrl: '',
  heroPosterUrl:
    'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=85',
  beforeImageUrl:
    'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85',
  afterImageUrl:
    'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85',
  beforeLabel: 'قبل (تصوير موبايل)',
  afterLabel: 'بعد Infinity',
  whatsapp: '201000000000',
  phone: '+20 100 000 0000',
  instagram: '',
  facebook: '',
  updatedAt: '',
};

const NAV_ITEMS: {
  id: AdminTabId;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
  { id: 'settings', label: 'إعدادات الموقع والهيرو', icon: SlidersHorizontal },
  { id: 'services', label: 'إدارة الخدمات', icon: Briefcase },
  { id: 'demo', label: 'ديمو المعارض', icon: Layers },
  { id: 'portfolio', label: 'الأعمال والريلز', icon: FolderKanban },
  { id: 'before-after', label: 'قبل وبعد', icon: Sparkles },
  { id: 'packages', label: 'الباقات', icon: Package },
  { id: 'leads', label: 'الرسائل والطلبات', icon: Inbox },
];

export default function AdminShell() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string>('');

  const [settings, setSettings] = useState<SiteSettings>(
    DEFAULT_SETTINGS_FALLBACK
  );
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [demoItems, setDemoItems] = useState<DemoItem[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [leads, setLeads] = useState<LeadItem[]>([]);

  const applyDashboardResponses = useCallback(
    async (
      meRes: Response,
      siteRes: Response,
      leadsRes: Response
    ): Promise<boolean> => {
      if (meRes.status === 401 || leadsRes.status === 401) {
        router.replace('/admin/login');
        return false;
      }

      const meData = await meRes.json().catch(() => ({}));
      if (meData?.user?.email) {
        setAdminEmail(meData.user.email);
      }

      if (siteRes.ok) {
        const siteData = (await siteRes.json()) as SiteData;
        if (siteData.settings) setSettings(siteData.settings);
        if (Array.isArray(siteData.services)) setServices(siteData.services);
        if (Array.isArray(siteData.demoItems)) setDemoItems(siteData.demoItems);
        if (Array.isArray(siteData.portfolio)) setPortfolio(siteData.portfolio);
        if (Array.isArray(siteData.packages)) setPackages(siteData.packages);
      }

      if (leadsRes.ok) {
        const leadsData = (await leadsRes.json()) as LeadItem[];
        if (Array.isArray(leadsData)) setLeads(leadsData);
      }

      return true;
    },
    [router]
  );

  useEffect(() => {
    let active = true;

    async function initDashboard() {
      try {
        const [meRes, siteRes, leadsRes] = await Promise.all([
          fetch('/api/auth/me', { cache: 'no-store' }),
          fetch('/api/site-data', { cache: 'no-store' }),
          fetch('/api/leads', { cache: 'no-store' }),
        ]);

        if (!active) return;
        await applyDashboardResponses(meRes, siteRes, leadsRes);
      } catch {
        if (active) {
          toast.error('تعذر تحميل بعض البيانات، يرجى المحاولة مرة أخرى');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void initDashboard();
    return () => {
      active = false;
    };
  }, [applyDashboardResponses]);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    try {
      const [meRes, siteRes, leadsRes] = await Promise.all([
        fetch('/api/auth/me', { cache: 'no-store' }),
        fetch('/api/site-data', { cache: 'no-store' }),
        fetch('/api/leads', { cache: 'no-store' }),
      ]);
      const ok = await applyDashboardResponses(meRes, siteRes, leadsRes);
      if (ok) {
        toast.success('تم تحديث بيانات لوحة التحكم');
      }
    } catch {
      toast.error('تعذر تحديث البيانات');
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      toast.success('تم تسجيل الخروج');
      router.replace('/admin/login');
      router.refresh();
    } catch {
      toast.error('حدث خطأ أثناء تسجيل الخروج');
      setLoggingOut(false);
    }
  };

  const handleSelectTab = (tab: AdminTabId) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const unreadLeadsCount = leads.filter((l) => l.status === 'NEW').length;
  const activeTabLabel =
    NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'لوحة التحكم';

  const renderSidebarNav = () => (
    <div className="flex flex-col h-full justify-between">
      <div>
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-[#242424] flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-[#0A0A0A] border border-[#242424] flex items-center justify-center overflow-hidden">
              <Image
                src="/logo.png"
                alt="Infinity Studio"
                width={24}
                height={24}
                className="object-contain"
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-en text-base font-bold text-white tracking-tight">
                infinity
              </span>
              <span className="font-en text-[10px] tracking-[0.2em] text-[#00E6A5]">
                STUDIO CMS
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-sm bg-[#0A0A0A] border border-[#242424] text-[#9A9A9A] hover:text-white"
            aria-label="إغلاق القائمة"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#00E6A5] text-[#0A0A0A] font-bold'
                    : 'text-[#9A9A9A] hover:text-white hover:bg-[#0A0A0A]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-[#0A0A0A]' : 'text-[#9A9A9A]'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>

                {item.id === 'leads' && unreadLeadsCount > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-sm text-[10px] font-en font-bold ${
                      isActive
                        ? 'bg-[#0A0A0A] text-[#00E6A5]'
                        : 'bg-[#00E6A5] text-[#0A0A0A]'
                    }`}
                  >
                    {unreadLeadsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom User & Logout */}
      <div className="p-4 border-t border-[#242424] space-y-3">
        {adminEmail && (
          <div className="px-3 py-2 rounded-sm bg-[#0A0A0A] border border-[#242424]">
            <span className="block text-[10px] text-[#9A9A9A]">مسجل الدخول كـ</span>
            <span
              className="block text-xs font-en text-white truncate mt-0.5"
              dir="ltr"
            >
              {adminEmail}
            </span>
          </div>
        )}

        <button
          type="button"
          disabled={loggingOut}
          onClick={() => void handleLogout()}
          className="w-full py-2.5 px-3.5 rounded-md bg-[#0A0A0A] border border-[#242424] hover:border-red-500 text-xs font-semibold text-[#9A9A9A] hover:text-red-400 flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {loggingOut ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <LogOut className="w-4 h-4" />
          )}
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex">
      {/* Desktop Fixed RTL Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-[#141414] border-l border-[#242424] sticky top-0 h-screen">
        {renderSidebarNav()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] bg-[#141414] border-l border-[#242424] h-full z-10">
            {renderSidebarNav()}
          </div>
          <div
            className="flex-1 bg-black/80"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-[#0A0A0A] border-b border-[#242424] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-md bg-[#141414] border border-[#242424] text-white cursor-pointer"
              aria-label="فتح القائمة"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <span className="text-sm sm:text-base font-bold text-white">
                {activeTabLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={refreshing || loading}
              onClick={() => void handleManualRefresh()}
              className="p-2 rounded-md bg-[#141414] border border-[#242424] hover:border-[#00E6A5] text-[#9A9A9A] hover:text-white transition-colors cursor-pointer"
              title="تحديث البيانات"
            >
              <RefreshCw
                className={`w-4 h-4 ${refreshing ? 'animate-spin text-[#00E6A5]' : ''}`}
              />
            </button>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#141414] border border-[#242424] hover:border-[#00E6A5] text-xs font-semibold text-white transition-colors"
            >
              <span>العودة للموقع</span>
              <ArrowUpLeft className="w-3.5 h-3.5 text-[#00E6A5]" />
            </Link>

            <button
              type="button"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#141414] border border-[#242424] hover:border-red-500 text-xs font-medium text-[#9A9A9A] hover:text-red-400 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </header>

        {/* Tab Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {loading ? (
            <div className="py-28 flex flex-col items-center justify-center gap-3 text-[#9A9A9A]">
              <Loader2 className="w-7 h-7 text-[#00E6A5] animate-spin" />
              <p className="text-sm font-medium">جاري مزامنة بيانات المنصة...</p>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <OverviewTab
                  portfolioCount={portfolio.length}
                  servicesCount={services.length}
                  packagesCount={packages.length}
                  demoCount={demoItems.length}
                  leads={leads}
                  onNavigate={handleSelectTab}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsTab
                  key={settings.updatedAt || settings.id}
                  settings={settings}
                  onUpdated={setSettings}
                />
              )}

              {activeTab === 'services' && (
                <ServicesTab services={services} onChange={setServices} />
              )}

              {activeTab === 'demo' && (
                <LiveDemoTab demoItems={demoItems} onChange={setDemoItems} />
              )}

              {activeTab === 'portfolio' && (
                <PortfolioTab portfolio={portfolio} onChange={setPortfolio} />
              )}

              {activeTab === 'before-after' && (
                <BeforeAfterTab
                  key={settings.updatedAt || settings.id}
                  settings={settings}
                  onUpdated={setSettings}
                />
              )}

              {activeTab === 'packages' && (
                <PackagesTab packages={packages} onChange={setPackages} />
              )}

              {activeTab === 'leads' && (
                <LeadsTab leads={leads} onChange={setLeads} />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
