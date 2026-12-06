import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center gap-3 text-[#9A9A9A]">
          <Loader2 className="w-7 h-7 text-[#00E6A5] animate-spin" />
          <p className="text-sm">جاري تحميل لوحة التحكم...</p>
        </div>
      }
    >
      <AdminShell />
    </Suspense>
  );
}
