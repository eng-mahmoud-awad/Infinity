"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import type { SiteData } from "@/types/cms";
import GeometricBackground from "./GeometricBackground";
import Navbar from "./Navbar";
import HeroSection from "./HeroSection";
import MarqueeStrip from "./MarqueeStrip";
import ServicesSection from "./ServicesSection";
import LiveDemoSection from "./LiveDemoSection";
import PortfolioSection from "./PortfolioSection";
import BeforeAfterSection from "./BeforeAfterSection";
import PackagesSection from "./PackagesSection";
import ContactSection from "./ContactSection";
import Footer from "./Footer";
import FloatingWhatsApp from "./FloatingWhatsApp";

interface HomeClientProps {
  data: SiteData;
}

export default function HomeClient({ data }: HomeClientProps) {
  const [selectedPackage, setSelectedPackage] = useState("");

  const handleSelectPackage = (packageName: string) => {
    setSelectedPackage(packageName);
    toast.success(`تم اختيار "${packageName}" — اكتب بياناتك وهنبعتلك العرض فوراً`);
    const contactEl = document.getElementById("contact");
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <GeometricBackground />
      <Navbar />

      <main className="flex-1">
        <HeroSection settings={data.settings} />
        <MarqueeStrip text={data.settings.marqueeText} />
        <ServicesSection services={data.services} />
        <LiveDemoSection
          demoItems={data.demoItems}
          whatsapp={data.settings.whatsapp}
        />
        <PortfolioSection
          items={data.portfolio}
          whatsapp={data.settings.whatsapp}
        />
        <BeforeAfterSection
          beforeImageUrl={data.settings.beforeImageUrl}
          afterImageUrl={data.settings.afterImageUrl}
          beforeLabel={data.settings.beforeLabel}
          afterLabel={data.settings.afterLabel}
        />
        <PackagesSection
          packages={data.packages}
          whatsapp={data.settings.whatsapp}
          onSelectPackage={handleSelectPackage}
        />
        <ContactSection
          settings={data.settings}
          packages={data.packages}
          selectedPackage={selectedPackage}
          onPackageChange={setSelectedPackage}
        />
      </main>

      <Footer
        whatsapp={data.settings.whatsapp}
        phone={data.settings.phone}
        instagram={data.settings.instagram}
        facebook={data.settings.facebook}
      />
      <FloatingWhatsApp whatsapp={data.settings.whatsapp} />
    </>
  );
}
