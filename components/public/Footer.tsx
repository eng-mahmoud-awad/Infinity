import Image from "next/image";
import { formatWhatsAppUrl } from "./utils";

interface FooterProps {
  whatsapp?: string | null;
  phone?: string | null;
  instagram?: string | null;
  facebook?: string | null;
}

export default function Footer({
  whatsapp,
  phone,
  instagram,
  facebook,
}: FooterProps) {
  const displayPhone = phone || whatsapp || "+20 100 000 0000";
  const igHref = instagram
    ? instagram.startsWith("http")
      ? instagram
      : `https://instagram.com/${instagram.replace(/^@/, "")}`
    : "https://instagram.com";
  const igHandle = instagram
    ? instagram.startsWith("http")
      ? "@infinity.studio"
      : instagram.startsWith("@")
        ? instagram
        : `@${instagram}`
    : "@infinity.studio";

  const fbHref = facebook
    ? facebook.startsWith("http")
      ? facebook
      : `https://facebook.com/${facebook}`
    : null;

  return (
    <footer className="border-t border-[#242424] py-10 bg-[#0A0A0A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Right (in RTL): Brand Mark */}
        <a href="#hero" className="flex items-center gap-3 group">
          <div className="relative w-12 h-9 overflow-hidden shrink-0">
            <Image
              src="/logo.png"
              alt="Infinity Studio Logo"
              fill
              sizes="96px"
              className="object-contain object-[50%_42%] scale-[2.35]"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-en text-base font-bold tracking-tight text-white">
              infinity
            </span>
            <span className="font-en text-[10px] tracking-widest text-[#9A9A9A] mt-0.5">
              CREATIVE WITHOUT LIMITS
            </span>
          </div>
        </a>

        {/* Center: Editorial Contact Links */}
        <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-[#9A9A9A]">
          <a
            href={igHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#00E6A5] transition-colors font-en"
            dir="ltr"
          >
            {igHandle}
          </a>
          <span className="text-[#242424]" aria-hidden="true">
            |
          </span>
          <a
            href={formatWhatsAppUrl(whatsapp || phone)}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#00E6A5] transition-colors font-en"
            dir="ltr"
          >
            {displayPhone}
          </a>
          {fbHref && (
            <>
              <span className="text-[#242424]" aria-hidden="true">
                |
              </span>
              <a
                href={fbHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#00E6A5] transition-colors font-en"
                dir="ltr"
              >
                Facebook
              </a>
            </>
          )}
        </div>

        {/* Left (in RTL): Copyright */}
        <p className="text-xs text-[#9A9A9A]">
          © 2026 Infinity Studio. جميع الحقوق محفوظة.
        </p>
      </div>
    </footer>
  );
}
