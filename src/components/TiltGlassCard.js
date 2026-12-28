"use client";

export default function TiltGlassCard({ image, onClick }) {
  return <button type="button" onClick={onClick} className="group block w-full cursor-pointer text-left">
    <div className="relative aspect-[4/4.6] overflow-hidden bg-[#eceae3]">
      <img src={image.src} alt={image.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.035]" loading="lazy" />
      <span className="absolute left-3 top-3 bg-[#f7f6f2]/90 px-3 py-2 text-[9px] uppercase tracking-[.16em]">{image.series}</span>
    </div>
    <div className="flex items-start justify-between gap-3 border-b border-[#e5e3dc] py-4">
      <div><h2 className="editorial-serif text-2xl">{image.title}</h2><p className="mt-1 text-xs text-[#77786e]">{image.note}</p></div>
      <span aria-hidden="true" className="pt-1 text-sm text-[#777b5a]">↗</span>
    </div>
  </button>;
}
