import { useState, useCallback, useEffect } from 'react';
import { useVocabulary } from '../vocabulary/useVocabulary';
import { useAi } from '../common/useAi';
import { progressService } from '../../services/progressService';
import { gameStateService } from '../../services/gameStateService';

export const useWritingGame = () => {
    const { fetchWordsForGame, lists, fetchLists } = useVocabulary();
    const { correctWriting, loading: aiLoading } = useAi();

    const [loading, setLoading] = useState(false);
    const [showGame, setShowGame] = useState(false);
    const [selectedListId, setSelectedListId] = useState('');

    const [shuffledWords, setShuffledWords] = useState([]);
    const [index, setIndex] = useState(0);
    const [text, setText] = useState("");
    const [aiFeedback, setAiFeedback] = useState(null);
    const [aiError, setAiError] = useState(null);

    const loadLists = useCallback(async () => {
        if (lists.length === 0) await fetchLists();
    }, [lists.length, fetchLists]);

    useEffect(() => {
        loadLists();
    }, [loadLists]);

    const currentWords = [
        shuffledWords[index],
        shuffledWords[index + 1],
        shuffledWords[index + 2]
    ].filter(Boolean);

    const startGame = async (listId, savedState = null) => {
        setLoading(true);
        try {
            if (savedState) {
                setShuffledWords(savedState.shuffledWords || []);
                setIndex(savedState.index || 0);
                setText(savedState.text || "");
                setAiFeedback(savedState.aiFeedback || null);
                setShowGame(true);
                setTimeout(() => alert('Progress resumed from your last session.'), 100);
            } else {
                const words = await fetchWordsForGame(listId, 'writing');
                if (!words || words.length === 0) {
                    alert("No words available in this list to play.");
                    setLoading(false);
                    return;
                }

                setShuffledWords(words);
                setIndex(0);
                setText("");
                setAiFeedback(null);
                setShowGame(true);
            }
        } catch (error) {
            console.error("Error starting game", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCheck = async () => {
        if (!text.trim()) return;
        setAiError(null);

        const currentWords = [
            shuffledWords[index]?.name,
            shuffledWords[index + 1]?.name,
            shuffledWords[index + 2]?.name
        ].filter(Boolean);

        try {
            const result = await correctWriting({
                userText: text,
                targetWords: currentWords,
            });

            if (result.status === true) {
                setAiFeedback(result.response);
            }
            else if (result.corrected_text) {
                setAiFeedback(result);
            }
            else {
                setAiError(result.message || "Error processing correction");
            }
        } catch (error) {
            setAiError(error.response?.data?.detail || "Failed to connect to AI teacher.");
        }
    };

    const saveProgress = async (wordsBatch) => {
        try {
            const items = wordsBatch.map(w => ({
                word_id: w.id,
                game: 'writing',
                is_correct: true // If they wrote something and continued, we mark as reviewed/correct
            }));
            await progressService.saveBulkProgress(items);
        } catch (error) {
            console.error("Failed to save writing progress", error);
        }
    };

    const nextLevel = async (skipValidation = false) => {
        if (!skipValidation) {
            if (!aiFeedback) {
                alert("Please check your grammar first by clicking 'Check Grammar'.");
                return;
            }

            if (!aiFeedback.words_used_correctly) {
                alert("You must use all the required words correctly (in any of their forms) before continuing.");
                return;
            }

            if (text.length < 5) {
                alert("Please write a longer sentence before continuing.");
                return;
            }
        }

        const currentWordsBatch = shuffledWords.slice(index, index + 3);
        // Only save progress if they actually wrote something and it's not totally empty when skipping,
        // or just always save progress since they skipped. We'll always save it.
        await saveProgress(currentWordsBatch);

        setText("");
        setAiFeedback(null);
        setAiError(null);

        if (index + 3 < shuffledWords.length) {
            setIndex(index + 3);
        } else {
            gameStateService.deleteGameState('writing', selectedListId).catch(console.error);
            alert("Game Over! Session finished.");
            setShowGame(false);
        }
    };

    const skipLevel = async () => {
        await nextLevel(true);
    };

    const quitGame = async () => {
        if (showGame && shuffledWords.length > 0) {
            const stateData = {
                shuffledWords, index, text, aiFeedback
            };
            try {
                await gameStateService.saveGameState(selectedListId, 'writing', stateData);
            } catch (err) {
                console.error('Failed to save game state:', err);
            }
        }
        setShowGame(false);
    };

    return {
        lists, loading, showGame, shuffledWords, index, text, setText,
        selectedListId, setSelectedListId, aiFeedback, aiError, aiLoading,
        loadLists, startGame, handleCheck, nextLevel, skipLevel, quitGame, currentWords
    };
};
