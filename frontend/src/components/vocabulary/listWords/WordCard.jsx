import { CiPlay1 } from 'react-icons/ci';
import { FaImage } from 'react-icons/fa';
import { MdOutlineModeEdit, MdDeleteOutline, MdOutlineDriveFileMove } from 'react-icons/md';

export default function WordCard({
  word,
  isOwner,
  onOpenDetail,
  onPlaySound,
  onEdit,
  onMove,
  onDelete
}) {
  return (
    <div className="group bg-[#0e0c1d]/60 backdrop-blur-[10px] border border-[#00c3ff]/20 rounded-[20px] w-full max-w-[350px] p-6 flex flex-col shadow-[0_5px_15px_rgba(0,0,0,0.3)] transition-all duration-[400ms] ease-[cubic-bezier(0.175,0.885,0.32,1.275)] hover:-translate-y-2 hover:bg-[#0e0c1d]/80 hover:border-[#00c3ff] hover:shadow-[0_10px_25px_rgba(0,195,255,0.3)] h-full">
      <div className="flex justify-between items-start mb-4 border-b border-[#00c3ff]/20 pb-3 flex-shrink-0">
        <h3
          onClick={() => onOpenDetail(word)}
          className="text-[1.5rem] font-bold text-white transition-colors duration-300 group-hover:text-[#00c3ff] cursor-pointer"
        >
          {word.name}
        </h3>
        <div className="flex flex-wrap gap-1 justify-end max-w-[40%]">
          {word.word_types?.map((type, idx) => (
            <span
              key={idx}
              className="text-[9px] uppercase font-bold px-2 py-1 bg-[#00c3ff]/10 text-[#00c3ff] border border-[#00c3ff]/30 rounded-md"
            >
              {type}
            </span>
          ))}
        </div>
      </div>

      <div className="flex-grow flex flex-col">
        {word.image ? (
          <img
            src={word.image}
            alt={word.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="text-[#a0a0a0]/30 flex flex-col items-center">
            <FaImage size={24} className="mb-1" />
            <span className="text-xs italic">No Image</span>
          </div>
        )}

        {word.meaning && (
          <p
            className="mt-4 text-[#a0a0a0] mb-4 text-[0.95rem] leading-[1.4] line-clamp-3"
            title={word.meaning}
          >
            {word.meaning}
          </p>
        )}
      </div>

      <div className="mt-auto flex justify-end gap-3 pt-4 border-t border-[#00c3ff]/10 flex-shrink-0">
        <button
          onClick={() => onPlaySound(word.name)}
          className="text-[#a0a0a0] hover:text-[#00c3ff] transition-colors"
          title="Listen"
        >
          <CiPlay1 size={22} />
        </button>
        {isOwner && (
          <>
            <button
              onClick={() => onEdit(word.id)}
              className="text-[#a0a0a0] hover:text-[#00c3ff] transition-colors"
              title="Edit"
            >
              <MdOutlineModeEdit size={22} />
            </button>
            <button
              onClick={() => onMove(word)}
              className="text-[#a0a0a0] hover:text-[#00c3ff] transition-colors"
              title="Move/Copy"
            >
              <MdOutlineDriveFileMove size={22} />
            </button>
            <button
              onClick={() => onDelete(word)}
              className="text-[#a0a0a0] hover:text-white transition-colors"
              title="Delete"
            >
              <MdDeleteOutline size={22} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
