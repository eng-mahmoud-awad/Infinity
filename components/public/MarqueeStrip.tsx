interface MarqueeStripProps {
  text?: string | null;
}

const DEFAULT_ITEMS = [
  "تصوير معارض",
  "هويات بصرية",
  "مواقع إلكترونية",
  "فيديو ريلز",
  "INFINITY STUDIO",
  "إدارة سوشيال ميديا",
];

function parseMarqueeItems(text?: string | null): string[] {
  if (!text || !text.trim()) return DEFAULT_ITEMS;
  const parts = text
    .split(/[•|،,]/)
    .map((item) => item.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : DEFAULT_ITEMS;
}

function isEnglishToken(token: string): boolean {
  return /^[A-Za-z0-9\s.&/-]+$/.test(token);
}

export default function MarqueeStrip({ text }: MarqueeStripProps) {
  const baseItems = parseMarqueeItems(text);
  // Repeat within each half so even wide viewports are completely filled
  const halfItems = [...baseItems, ...baseItems, ...baseItems];

  const renderHalf = (ariaHidden = false) => (
    <div
      aria-hidden={ariaHidden || undefined}
      className="flex shrink-0 items-center gap-8 pe-8 text-sm sm:text-base font-medium text-[#9A9A9A]"
    >
      {halfItems.map((item, idx) => (
        <span key={`${item}-${idx}`} className="inline-flex items-center gap-8">
          <span
            className={
              isEnglishToken(item)
                ? "font-en font-bold tracking-wider text-white uppercase"
                : "text-[#9A9A9A]"
            }
          >
            {item}
          </span>
          <span className="text-[#00E6A5]" aria-hidden="true">
            •
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="border-y border-[#242424] bg-[#0F0F0F] py-4 overflow-hidden select-none">
      <div className="marquee-track">
        {renderHalf(false)}
        {renderHalf(true)}
      </div>
    </div>
  );
}
