export function formatWhatsAppUrl(rawPhone?: string | null, message?: string): string {
  const fallback = "201000000000";
  let digits = (rawPhone || "").replace(/\D/g, "");

  if (!digits) {
    digits = fallback;
  } else if (digits.startsWith("00")) {
    digits = digits.slice(2);
  } else if (/^01[0125]\d{8}$/.test(digits)) {
    digits = `2${digits}`;
  }

  const base = `https://wa.me/${digits}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function isOptimizableImageSrc(src?: string | null): boolean {
  if (!src) return false;
  if (src.startsWith("/")) return true;
  try {
    const url = new URL(src);
    return (
      url.hostname === "images.unsplash.com" ||
      url.hostname === "res.cloudinary.com"
    );
  } catch {
    return false;
  }
}
