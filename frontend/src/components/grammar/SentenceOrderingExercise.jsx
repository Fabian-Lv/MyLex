import React, { useState, useEffect, useMemo } from 'react';

export default function SentenceOrderingExercise({ exercise, onComplete }) {
    const tokens = useMemo(() => {
        const list = (exercise?.words || []).map((word, idx) => ({ id: `${idx}_${word}`, word }));
        for (let i = list.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [list[i], list[j]] = [list[j], list[i]];
        }
        return list;
    }, [exercise]);

    const [selectedIds, setSelectedIds] = useState([]);
    const [status, setStatus] = useState('idle'); // 'idle' | 'success' | 'error'
    const [firstWrongAttempt, setFirstWrongAttempt] = useState('');

    useEffect(() => {
        setSelectedIds([]);
        setStatus('idle');
        setFirstWrongAttempt('');
    }, [exercise]);

    const selectedTokens = selectedIds.map((id) => tokens.find((t) => t.id === id)).filter(Boolean);
    const availableTokens = tokens.filter((t) => !selectedIds.includes(t.id));

    const builtSentence = selectedTokens.map((t) => t.word).join(' ');
    const isFinished = status === 'success' || status === 'revealed';

    const handleAddToken = (id) => {
        if (isFinished) return;
        setStatus('idle');
        setSelectedIds((prev) => [...prev, id]);
    };

    const handleRemoveToken = (id) => {
        if (isFinished) return;
        setStatus('idle');
        setSelectedIds((prev) => prev.filter((item) => item !== id));
    };

    const handleCheck = () => {
        const expected = (exercise.expected_answer || '').trim();
        if (builtSentence.trim().toLowerCase() === expected.toLowerCase()) {
            setStatus('success');
        } else {
            if (!firstWrongAttempt) setFirstWrongAttempt(builtSentence);
            setStatus('error');
        }
    };

    const handleReveal = () => {
        if (!firstWrongAttempt) setFirstWrongAttempt(builtSentence || '(revealed)');
        setStatus('revealed');
    };

    return (
        <div className="w-full text-center">
            <p className="text-sm md:text-base mb-6 text-[#c0c0c0]">
                {exercise.instruction}
            </p>

            {/* Sentence construction zone */}
            <div className={`min-h-[84px] p-4 rounded-2xl border-2 mb-6 flex flex-wrap items-center justify-center gap-2 transition-all ${
                status === 'success'
                    ? 'bg-green-500/10 border-green-500'
                    : status === 'error'
                    ? 'bg-red-500/10 border-red-500'
                    : status === 'revealed'
                    ? 'bg-amber-500/10 border-amber-500'
                    : 'bg-[#071320] border-[#00c3ff]/30'
            }`}>
                {status === 'revealed' ? (
                    <span className="text-amber-300 font-bold text-lg">{exercise.expected_answer}</span>
                ) : selectedTokens.length === 0 ? (
                    <span className="text-sm text-[#a0a0a0]/60 italic">Click words below to build the sentence...</span>
                ) : (
                    selectedTokens.map((token) => (
                        <button
                            key={token.id}
                            type="button"
                            onClick={() => handleRemoveToken(token.id)}
                            disabled={isFinished}
                            className="px-3.5 py-2 rounded-xl bg-[#00c3ff]/20 border border-[#00c3ff] text-white font-bold text-sm md:text-base hover:bg-[#00c3ff]/30 transition-all cursor-pointer"
                        >
                            {token.word}
                        </button>
                    ))
                )}
            </div>

            {/* Word bank */}
            {!isFinished && (
                <div className="flex flex-wrap justify-center gap-2.5 max-w-2xl mx-auto mb-8">
                    {availableTokens.map((token) => (
                        <button
                            key={token.id}
                            type="button"
                            onClick={() => handleAddToken(token.id)}
                            className="px-4 py-2 rounded-xl bg-[#0e0c1d] border border-[#00c3ff]/30 text-[#d0d0d0] hover:border-[#00c3ff] hover:text-white font-semibold text-sm md:text-base transition-all cursor-pointer"
                        >
                            {token.word}
                        </button>
                    ))}
                </div>
            )}

            {status === 'error' && (
                <p className="text-red-400 text-sm font-bold mb-4">
                    Not quite right. Try rearranging the words or reveal the answer.
                </p>
            )}

            {!isFinished ? (
                <div className="flex flex-wrap justify-center gap-3">
                    <button
                        type="button"
                        onClick={() => { setSelectedIds([]); setStatus('idle'); }}
                        disabled={selectedIds.length === 0}
                        className="px-5 py-2.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold uppercase tracking-wider disabled:opacity-40"
                    >
                        Clear
                    </button>
                    <button
                        type="button"
                        onClick={handleCheck}
                        disabled={availableTokens.length > 0}
                        className="px-7 py-2.5 rounded-full bg-[#00c3ff] hover:bg-cyan-400 text-[#071320] text-xs font-black uppercase tracking-wider disabled:opacity-40 shadow-[0_0_15px_rgba(0,195,255,0.3)]"
                    >
                        Check Answer
                    </button>
                    <button
                        type="button"
                        onClick={handleReveal}
                        className="px-5 py-2.5 rounded-full border border-white/20 text-[#a0a0a0] hover:text-white text-xs font-bold uppercase tracking-wider"
                    >
                        Show Answer
                    </button>
                </div>
            ) : (
                <div className="mt-6 space-y-4">
                    {exercise.explanation && (
                        <div className={`p-4 rounded-xl border text-sm text-left max-w-2xl mx-auto ${
                            status === 'success' && !firstWrongAttempt
                                ? 'bg-green-500/10 border-green-500/40 text-green-300'
                                : 'bg-amber-500/10 border-amber-500/40 text-amber-200'
                        }`}>
                            <p className="font-bold mb-1">
                                {status === 'success' && !firstWrongAttempt ? 'Correct!' : 'Explanation:'}
                            </p>
                            <p className="text-xs md:text-sm text-slate-300">{exercise.explanation}</p>
                        </div>
                    )}
                    <button
                        type="button"
                        onClick={() => onComplete(status === 'success' && !firstWrongAttempt, firstWrongAttempt || builtSentence)}
                        className="px-8 py-3 bg-[#00c3ff] hover:bg-cyan-400 text-[#071320] font-black rounded-full uppercase tracking-widest text-sm transition-all shadow-[0_0_15px_rgba(0,195,255,0.4)]"
                    >
                        Continue
                    </button>
                </div>
            )}
        </div>
    );
}
