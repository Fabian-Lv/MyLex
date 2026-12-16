import React, { useState, useEffect } from 'react';

export default function MultipleChoiceExercise({ exercise, onComplete }) {
    const [selectedOption, setSelectedOption] = useState(null);
    const [status, setStatus] = useState("idle");
    const [firstWrongOption, setFirstWrongOption] = useState("");

    useEffect(() => {
        setSelectedOption(null);
        setStatus("idle");
        setFirstWrongOption("");
    }, [exercise]);

    const handleSelect = (option) => {
        if (status === 'success' || (status === 'error' && selectedOption === exercise.expected_answer)) return; // Bloquear si ya terminó
        setSelectedOption(option);
        
        const isCorrect = option === exercise.expected_answer;
        
        if (isCorrect) {
            setStatus("success");
        } else {
            if (!firstWrongOption) setFirstWrongOption(option);
            setStatus("error");
            // Permitir que el usuario intente de nuevo seleccionando otra opción
        }
    };

    const handleShowAnswer = () => {
        if (!firstWrongOption) setFirstWrongOption(selectedOption || "(revealed)");
        setSelectedOption(exercise.expected_answer);
        setStatus("error");
    };

    const isFinished = status === 'success' || (status === 'error' && selectedOption === exercise.expected_answer);

    return (
        <div className="w-full text-center">
            <p className="text-sm md:text-base mb-8 text-[#c0c0c0]">
                {exercise.instruction}
            </p>
            
            <div className="text-lg md:text-xl font-medium leading-relaxed mb-10 flex flex-wrap justify-center items-center gap-2">
                <span>{exercise.sentence_parts[0]}</span>
                <span className={`px-4 py-1 rounded-md border-b-2 font-bold ${
                    status === 'success' ? 'text-green-400 border-green-500 bg-green-500/10' :
                    status === 'error' && selectedOption === exercise.expected_answer ? 'text-red-400 border-red-500 bg-red-500/10' :
                    status === 'error' && selectedOption ? 'text-red-400 border-red-500 bg-red-500/10' :
                    selectedOption ? 'text-[#00c3ff] border-[#00c3ff] bg-[#00c3ff]/10' :
                    'text-transparent border-dashed border-[#a0a0a0] min-w-[3rem]'
                }`}>
                    {selectedOption || "___"}
                </span>
                <span>{exercise.sentence_parts[1]}</span>
            </div>

            <div className="flex flex-wrap justify-center gap-4 max-w-2xl mx-auto">
                {exercise.options.map((option, index) => {
                    const isSelected = selectedOption === option;
                    const isCorrect = isSelected && status === 'success';
                    const isWrong = isSelected && status === 'error' && option !== exercise.expected_answer;
                    const isRevealedCorrect = option === exercise.expected_answer && status === 'error' && selectedOption === exercise.expected_answer;
                    
                    let buttonClass = 'bg-[#071320] border-[#00c3ff]/30 text-[#a0a0a0] hover:border-[#00c3ff] hover:text-[#00c3ff]';
                    
                    if (isCorrect || isRevealedCorrect) {
                        buttonClass = 'bg-green-500/20 border-green-500 text-green-400 shadow-[0_0_15px_rgba(34,197,94,0.3)]';
                    } else if (isWrong) {
                        buttonClass = 'bg-red-500/20 border-red-500 text-red-400 animate-[shake_0.5s_ease-in-out]';
                    } else if (isSelected) {
                        buttonClass = 'bg-[#00c3ff]/20 border-[#00c3ff] text-[#00c3ff]';
                    }

                    return (
                        <button
                            key={index}
                            onClick={() => handleSelect(option)}
                            disabled={isFinished}
                            className={`p-4 min-w-[120px] rounded-xl border-2 font-bold text-lg transition-all ${buttonClass}`}
                        >
                            {option}
                        </button>
                    );
                })}
            </div>
            
            {!isFinished && (
                <div className="mt-8 flex justify-center">
                    <button
                        onClick={handleShowAnswer}
                        disabled={status === 'success' || (status === 'error' && selectedOption === exercise.expected_answer)}
                        className="px-8 py-3 text-xs bg-transparent hover:bg-white/5 border border-white/20 rounded-full font-bold uppercase tracking-widest text-[#a0a0a0] transition-all disabled:opacity-50"
                    >
                        Show Answer
                    </button>
                </div>
            )}

            {isFinished && (
                <div className="mt-10 p-6 bg-[#00c3ff]/5 border border-[#00c3ff]/20 rounded-2xl text-left animate-[fadeIn_0.5s_ease-in-out]">
                    <h4 className="text-[#00c3ff] font-bold uppercase tracking-widest text-xs mb-2">Explanation</h4>
                    <p className="text-[#e0e0e0] text-sm leading-relaxed mb-6">
                        {exercise.explanation || "No explanation provided for this exercise."}
                    </p>
                    <div className="flex justify-center">
                        <button
                            onClick={() => onComplete(status === 'success' && !firstWrongOption, firstWrongOption || selectedOption)}
                            className="px-10 py-3 bg-[#00c3ff] text-black font-bold uppercase tracking-widest rounded-full hover:scale-105 hover:shadow-[0_0_20px_rgba(0,195,255,0.4)] transition-all"
                        >
                            Continue
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
