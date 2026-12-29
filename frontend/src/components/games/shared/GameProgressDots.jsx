export default function GameProgressDots({ total, currentIndex }) {
  return (
    <div className="flex gap-1.5 flex-wrap justify-center max-w-sm">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-1.5 w-4 rounded-full transition-colors ${
            i < currentIndex ? 'bg-[#00c3ff]' : i === currentIndex ? 'bg-white' : 'bg-[#a0a0a0]/30'
          }`}
        />
      ))}
    </div>
  );
}
