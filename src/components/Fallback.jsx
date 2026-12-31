import React from 'react';
import { Heart, RotateCw } from 'lucide-react';
import greeting from '../config/greeting';

/** Friendly no-WebGL page: the full letter, still delivered. */
export default function Fallback() {
  const lines = greeting.scenes.letter.lines;
  return (
    <div className="fallback" role="main">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-white/60 text-[#F0709A] shadow-[0_10px_25px_rgba(160,96,104,0.2)]">
          <Heart size={30} fill="currentColor" strokeWidth={0} />
        </div>
        <h1 className="m-0 font-heading text-[clamp(1.35rem,5.6vw,1.9rem)] font-semibold leading-tight text-[#59435F]">
          {greeting.ui.webglTitle}
        </h1>
        <p className="mx-auto mt-2 max-w-sm font-body text-[0.95rem] font-medium leading-relaxed text-[#59435F]/80">
          {greeting.ui.webglBody}
        </p>

        <div className="mt-5 rounded-3xl border-2 border-white/80 bg-white/65 p-5 text-left shadow-[0_20px_45px_rgba(160,96,104,0.2)]">
          {lines.map((line, i) => (
            <p
              key={i}
              className={[
                'font-body text-[0.92rem] leading-relaxed text-[#5a4460]',
                i === 0 ? 'mb-2 font-heading text-lg font-semibold text-[#59435F]' : 'mb-2',
                i === lines.length - 1 ? 'mb-0 text-right font-heading font-semibold text-[#c2577a]' : '',
              ].join(' ')}
            >
              {line}
            </p>
          ))}
        </div>

        <p className="mx-auto mt-5 max-w-sm font-heading text-[1.05rem] font-semibold leading-snug text-[#59435F]">
          {greeting.hug.finalMessage}
        </p>
        <button type="button" className="btn btn-plum mt-5" onClick={() => window.location.reload()}>
          <RotateCw size={18} strokeWidth={2.5} aria-hidden="true" />
          <span>{greeting.hug.again}</span>
        </button>
      </div>
    </div>
  );
}
