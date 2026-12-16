import React from 'react';

export default function ExamLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#071320] text-white font-sans relative overflow-hidden pb-16">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00c3ff]/5 blur-[120px] rounded-full pointer-events-none" />
      {children}
    </div>
  );
}
