import { Suspense } from "react";
import { getSiteData } from "@/lib/data";
import HomeClient from "@/components/public/HomeClient";

async function HomeContent() {
  const data = await getSiteData();
  return <HomeClient data={data} />;
}

function HomeFallback() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex items-center justify-center">
      <div className="flex items-center gap-3 text-sm text-[#9A9A9A]">
        <span className="w-2.5 h-2.5 bg-[#00E6A5] inline-block animate-pulse" />
        <span className="font-en tracking-widest uppercase text-xs">
          INFINITY STUDIO
        </span>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeContent />
    </Suspense>
  );
}
