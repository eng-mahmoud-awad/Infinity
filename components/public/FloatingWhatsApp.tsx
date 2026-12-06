import { formatWhatsAppUrl } from "./utils";

interface FloatingWhatsAppProps {
  whatsapp?: string | null;
}

export default function FloatingWhatsApp({ whatsapp }: FloatingWhatsAppProps) {
  const href = formatWhatsAppUrl(
    whatsapp,
    "أهلاً Infinity Studio، حابب أستفسر عن خدمات تصوير ومواقع معارض الأثاث."
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصل عبر واتساب"
      className="fixed bottom-6 left-6 z-40 w-13 h-13 p-3.5 rounded-full bg-[#00E6A5] hover:bg-[#00cf94] text-[#0A0A0A] border-2 border-[#0A0A0A] shadow-xl transition-transform duration-200 hover:scale-105 flex items-center justify-center"
    >
      <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.52 3.48A11.86 11.86 0 0012.06 0C5.47 0 .12 5.35.12 11.94c0 2.1.55 4.16 1.6 5.97L0 24l6.26-1.64a11.88 11.88 0 005.8 1.48h.01c6.59 0 11.94-5.35 11.94-11.94 0-3.19-1.24-6.19-3.49-8.42zM12.07 21.8h-.01a9.87 9.87 0 01-5.04-1.38l-.36-.21-3.71.97.99-3.62-.24-.37a9.86 9.86 0 01-1.52-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 012.89 7c0 5.45-4.44 9.85-9.9 9.85zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z" />
      </svg>
    </a>
  );
}
