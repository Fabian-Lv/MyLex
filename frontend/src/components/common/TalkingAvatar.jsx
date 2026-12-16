import React, { useEffect, useState } from 'react';
import talkingSvgUrl from '../../assets/icons/talking.svg';

let cachedTalkingSvgMarkup = null;

export default function TalkingAvatar({ isTalking = false, className = 'w-16 h-16' }) {
  const [svgMarkup, setSvgMarkup] = useState(cachedTalkingSvgMarkup || '');

  useEffect(() => {
    if (cachedTalkingSvgMarkup) return;
    let active = true;
    fetch(talkingSvgUrl)
      .then((res) => res.text())
      .then((text) => {
        // Ensure embedded SVG scales cleanly to its container
        const sized = text.replace(
          /<svg([^>]*)>/i,
          '<svg$1 style="width:100%;height:100%;display:block;">'
        );
        cachedTalkingSvgMarkup = sized;
        if (active) setSvgMarkup(sized);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-2xl border border-[#00c3ff]/40 shadow-[0_0_16px_rgba(0,195,255,0.2)] ${
        isTalking ? 'talking-svg-active' : 'talking-svg-paused'
      } ${className}`}
      aria-label="AI Partner"
    >
      <style>{`
        .talking-svg-paused svg,
        .talking-svg-paused svg * {
          animation-play-state: paused !important;
        }
        .talking-svg-active svg,
        .talking-svg-active svg * {
          animation-play-state: running !important;
        }
      `}</style>
      {svgMarkup ? (
        <div
          className="w-full h-full"
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
      ) : (
        <img
          src={talkingSvgUrl}
          alt="AI Partner"
          className="w-full h-full object-contain"
        />
      )}
    </div>
  );
}
