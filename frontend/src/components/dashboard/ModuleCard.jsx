import React from 'react';

const cardClassName = "group relative bg-[#0e0c1d]/60 backdrop-blur-[10px] border border-[#00c3ff]/20 rounded-[20px] w-full max-w-[320px] md:max-w-none lg:max-w-[320px] h-auto min-h-[320px] flex flex-col items-center overflow-hidden cursor-pointer shadow-[0_5px_15px_rgba(0,0,0,0.3)] transition-all duration-[400ms] ease-[cubic-bezier(0.175,0.885,0.32,1.275)] hover:-translate-y-2.5 hover:bg-[#0e0c1d]/80 hover:border-[#00c3ff]";

export default function ModuleCard({ card, navigate, loading, lists, words }) {
  const openCard = () => {
    if (typeof card.onClick === "function") {
      card.onClick();
    } else {
      navigate(card.onClick);
    }
  };

  if (card.title === "Your Lists") {
    return (
      <div
        onClick={openCard}
        className={`${cardClassName} hover:shadow-[0_10px_25px_rgba(0,195,255,0.2)]`}
      >
        <div
          className="w-full h-[180px] flex justify-center items-center p-[15px]"
          style={{ background: 'radial-gradient(circle at center, rgba(0,195,255,0.1) 0%, transparent 70%)' }}
        >
          <div className="flex items-center gap-6 drop-shadow-[0_5px_10px_rgba(0,0,0,0.5)] transition-transform duration-300 group-hover:scale-110">
            <div className="text-center">
              <p className="text-5xl font-extrabold text-white mb-1">{loading ? '...' : lists.length}</p>
              <p className="text-sm text-[#00c3ff] font-bold uppercase tracking-widest drop-shadow-[0_0_5px_rgba(0,195,255,0.5)]">Lists</p>
            </div>
            <div className="w-px h-16 bg-[#00c3ff]/30"></div>
            <div className="text-center">
              <p className="text-5xl font-extrabold text-[#00c3ff] mb-1">{loading ? '...' : words.length}</p>
              <p className="text-sm text-[#a0a0a0] font-bold uppercase tracking-widest">Words</p>
            </div>
          </div>
        </div>
        <div className="p-[15px] text-center w-full grow flex flex-col justify-start">
          <h3 className="text-white text-[1.3rem] font-bold mb-2 transition-colors duration-300 group-hover:text-[#00c3ff]">
            {card.title}
          </h3>
          <p className="text-[#a0a0a0] text-[0.88rem] leading-[1.4]">
            {card.description}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={openCard}
      className={`${cardClassName} hover:shadow-[0_10px_25px_rgba(0,195,255,0.3)]`}
    >
      <div
        className="w-full h-[180px] flex justify-center items-center p-[15px]"
        style={{ background: 'radial-gradient(circle at center, rgba(0,195,255,0.1) 0%, transparent 70%)' }}
      >
        <img
          src={card.img}
          alt={card.title}
          className="w-24 h-24 rounded-[20px] object-contain drop-shadow-[0_5px_10px_rgba(0,0,0,0.5)] transition-transform duration-300 group-hover:scale-110"
        />
      </div>
      <div className="p-[15px] text-center w-full grow flex flex-col justify-start">
        <h3 className="text-white text-[1.3rem] font-bold mb-2 transition-colors duration-300 group-hover:text-[#00c3ff]">
          {card.title}
        </h3>
        <p className="text-[#a0a0a0] text-[0.88rem] leading-[1.4]">
          {card.description}
        </p>
      </div>
    </div>
  );
}
