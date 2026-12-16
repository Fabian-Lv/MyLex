import React, { useState, useEffect, useMemo } from 'react';

const PAIR_COLORS = [
    'bg-cyan-500/20 border-cyan-400 text-cyan-300',
    'bg-emerald-500/20 border-emerald-400 text-emerald-300',
    'bg-violet-500/20 border-violet-400 text-violet-300',
    'bg-amber-500/20 border-amber-400 text-amber-300',
];

export default function MatchingExercise({ exercise, onComplete }) {
    const pairs = exercise?.pairs || [];

    const shuffledRight = useMemo(() => {
        const items = pairs.map((p, idx) => ({ idx, text: p.right }));
        for (let i = items.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [items[i], items[j]] = [items[j], items[i]];
        }
        return items;
    }, [exercise]);

    const [selectedLeft, setSelectedLeft] = useState(null);
    const [matchedIndices, setMatchedIndices] = useState([]);
    const [wrongPair, setWrongPair] = useState(null);
    const [mistakesList, setMistakesList] = useState([]);

    useEffect(() => {
        setSelectedLeft(null);
        setMatchedIndices([]);
        setWrongPair(null);
        setMistakesList([]);
    }, [exercise]);

    const handleRightClick = (rightIdx) => {
        if (selectedLeft === null || matchedIndices.includes(rightIdx)) return;

        if (selectedLeft === rightIdx) {
            setMatchedIndices((prev) => [...prev, rightIdx]);
            setSelectedLeft(null);
            setWrongPair(null);
        } else {
            const leftText = pairs[selectedLeft]?.left || '';
            const rightText = pairs[rightIdx]?.right || '';
            const mistakeStr = `${leftText} → ${rightText}`;
            setMistakesList((prev) => (prev.includes(mistakeStr) ? prev : [...prev, mistakeStr]));
            setWrongPair({ left: selectedLeft, right: rightIdx });
            setTimeout(() => {
                setWrongPair(null);
                setSelectedLeft(null);
            }, 600);
        }
    };

    const hadMistake = mistakesList.length > 0;
    const isFinished = pairs.length > 0 && matchedIndices.length === pairs.length;

    return (
        <div className="w-full text-center">
            <p className="text-sm md:text-base mb-2 text-[#c0c0c0]">
                {exercise.instruction}
            </p>
            <p className="text-xs text-[#00c3ff]/80 mb-8 uppercase tracking-widest font-bold">
                Click an item on the left, then click its match on the right
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto text-left">
                {/* Left column */}
                <div className="space-y-3">
                    {pairs.map((pair, idx) => {
                        const matchOrder = matchedIndices.indexOf(idx);
                        const isMatched = matchOrder !== -1;
                        const isSelected = selectedLeft === idx;
                        const isWrong = wrongPair?.left === idx;

                        let cls = 'bg-[#071320] border-[#00c3ff]/30 text-white hover:border-[#00c3ff]';
                        if (isMatched) {
                            cls = PAIR_COLORS[matchOrder % PAIR_COLORS.length];
                        } else if (isWrong) {
                            cls = 'bg-red-500/20 border-red-500 text-red-300';
                        } else if (isSelected) {
                            cls = 'bg-[#00c3ff]/20 border-[#00c3ff] text-[#00c3ff] shadow-[0_0_12px_rgba(0,195,255,0.3)]';
                        }

                        return (
                            <button
                                key={idx}
                                type="button"
                                disabled={isMatched}
                                onClick={() => setSelectedLeft(idx)}
                                className={`w-full p-4 rounded-xl border-2 font-semibold text-sm md:text-base transition-all text-left cursor-pointer disabled:cursor-default ${cls}`}
                            >
                                {pair.left}
                            </button>
                        );
                    })}
                </div>

                {/* Right column */}
                <div className="space-y-3">
                    {shuffledRight.map((item) => {
                        const matchOrder = matchedIndices.indexOf(item.idx);
                        const isMatched = matchOrder !== -1;
                        const isWrong = wrongPair?.right === item.idx;

                        let cls = 'bg-[#071320] border-[#00c3ff]/30 text-[#d0d0d0] hover:border-[#00c3ff] hover:text-white';
                        if (isMatched) {
                            cls = PAIR_COLORS[matchOrder % PAIR_COLORS.length];
                        } else if (isWrong) {
                            cls = 'bg-red-500/20 border-red-500 text-red-300';
                        }

                        return (
                            <button
                                key={item.idx}
                                type="button"
                                disabled={isMatched || selectedLeft === null}
                                onClick={() => handleRightClick(item.idx)}
                                className={`w-full p-4 rounded-xl border-2 font-medium text-sm md:text-base transition-all text-left cursor-pointer disabled:cursor-default ${cls}`}
                            >
                                {item.text}
                            </button>
                        );
                    })}
                </div>
            </div>

            {isFinished && (
                <div className="mt-8 space-y-4">
                    <div className={`p-4 rounded-xl border text-sm text-left max-w-2xl mx-auto ${
                        hadMistake
                            ? 'bg-amber-500/10 border-amber-500/40 text-amber-200'
                            : 'bg-green-500/10 border-green-500/40 text-green-300'
                    }`}>
                        <p className="font-bold mb-1">
                            {hadMistake ? 'All pairs matched (with some retries).' : 'Perfect match!'}
                        </p>
                        {exercise.explanation && <p className="text-xs md:text-sm text-slate-300">{exercise.explanation}</p>}
                    </div>

                    <button
                        type="button"
                        onClick={() => onComplete(!hadMistake, hadMistake ? mistakesList.join(' | ') : 'matched')}
                        className="px-8 py-3 bg-[#00c3ff] hover:bg-cyan-400 text-[#071320] font-black rounded-full uppercase tracking-widest text-sm transition-all shadow-[0_0_15px_rgba(0,195,255,0.4)]"
                    >
                        Continue
                    </button>
                </div>
            )}
        </div>
    );
}
