import React, { useState, useEffect } from 'react';

export default function TransformationExercise({ exercise, onComplete }) {
    const [answer, setAnswer] = useState("");
    const [status, setStatus] = useState("idle"); // idle, success, error
    const [shake, setShake] = useState(false);

    const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
    const [lastWrongAnswer, setLastWrongAnswer] = useState("");

    useEffect(() => {
        setAnswer("");
        setStatus("idle");
        setIsAnswerRevealed(false);
        setLastWrongAnswer("");
    }, [exercise]);

    const handleCheck = () => {
        if (!answer.trim() || isFinished) return;

        // Validar si la respuesta contiene la palabra clave esperada
        const isCorrect = answer.toLowerCase().includes(exercise.expected_answer.toLowerCase());
        
        if (isCorrect) {
            setStatus("success");
        } else {
            if (!lastWrongAnswer) setLastWrongAnswer(answer);
            setStatus("error");
            setShake(true);
            setTimeout(() => setShake(false), 500);
        }
    };

    const handleShowAnswer = () => {
        if (!lastWrongAnswer) setLastWrongAnswer(answer || "(revealed)");
        setAnswer(exercise.expected_answer);
        setStatus("error");
        setIsAnswerRevealed(true);
    };

    const isFinished = status === 'success' || (status === 'error' && isAnswerRevealed);

    return (
        <div className="w-full">
            <p className="text-sm md:text-base text-center mb-6 text-[#c0c0c0]">
                {exercise.instruction} <strong className="text-[#00c3ff] uppercase tracking-wider">{exercise.word_name}</strong>
            </p>
            
            {exercise.context_sentence && (
                <div className="bg-[#071320]/50 border border-[#ffffff10] rounded-xl p-4 mb-6 text-center">
                    <p className="italic text-gray-300">"{exercise.context_sentence}"</p>
                </div>
            )}

            <div className="flex flex-col gap-4">
                <input
                    type="text"
                    value={answer}
                    onChange={(e) => {
                        if (!isFinished) {
                            setAnswer(e.target.value);
                            setStatus("idle");
                        }
                    }}
                    disabled={isFinished}
                    placeholder="Type your answer..."
                    className={`w-full bg-[#071320] border ${status === 'error' && isAnswerRevealed ? 'border-red-500 text-red-500' : status === 'error' ? 'border-red-500' : status === 'success' ? 'border-green-500' : 'border-[#00c3ff]/30'} rounded-xl p-4 text-white text-lg focus:outline-none focus:border-[#00c3ff] transition-all ${shake ? 'animate-[shake_0.5s_ease-in-out]' : ''}`}
                    onKeyDown={(e) => e.key === 'Enter' && handleCheck()}
                />
                
                {status === 'error' && !isAnswerRevealed && <p className="text-red-400 text-xs text-center">Incorrect answer. Try again!</p>}
                {status === 'success' && <p className="text-green-400 text-xs text-center">Correct!</p>}

                {!isFinished && (
                    <div className="flex gap-4 mt-4">
                        <button
                            onClick={handleShowAnswer}
                            disabled={status === 'success'}
                            className="w-1/3 py-4 text-xs bg-transparent hover:bg-white/5 border border-white/20 rounded-full font-bold uppercase tracking-widest text-[#a0a0a0] transition-all disabled:opacity-50"
                        >
                            Show Answer
                        </button>
                        <button
                            onClick={handleCheck}
                            disabled={!answer.trim()}
                            className="w-2/3 py-4 bg-[#00c3ff]/10 hover:bg-[#00c3ff]/20 border border-[#00c3ff]/50 rounded-full font-bold uppercase tracking-widest text-[#00c3ff] transition-all disabled:opacity-50"
                        >
                            Check
                        </button>
                    </div>
                )}

                {isFinished && (
                    <div className="mt-6 p-6 bg-[#00c3ff]/5 border border-[#00c3ff]/20 rounded-2xl text-left animate-[fadeIn_0.5s_ease-in-out]">
                        <h4 className="text-[#00c3ff] font-bold uppercase tracking-widest text-xs mb-2">Explanation</h4>
                        <p className="text-[#e0e0e0] text-sm leading-relaxed mb-6">
                            {exercise.explanation || "No explanation provided for this exercise."}
                        </p>
                        <div className="flex justify-center">
                            <button
                                onClick={() => onComplete(status === 'success' && !lastWrongAnswer, lastWrongAnswer || answer)}
                                className="px-10 py-3 bg-[#00c3ff] text-black font-bold uppercase tracking-widest rounded-full hover:scale-105 hover:shadow-[0_0_20px_rgba(0,195,255,0.4)] transition-all"
                            >
                                Continue
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
