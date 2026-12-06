import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'لوحة التحكم | Infinity Studio',
  description: 'لوحة تحكم إدارة محتوى موقع Infinity Studio لمعارض الأثاث',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#0A0A0A] text-white selection:bg-[#00E6A5] selection:text-[#0A0A0A]"
    >
      {children}
    </div>
  );
}
