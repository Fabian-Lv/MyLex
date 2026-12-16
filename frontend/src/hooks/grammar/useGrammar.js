import { useState, useCallback, useEffect } from 'react';
import { grammarService } from '../../services/grammarService';
import { useVocabulary } from '../vocabulary/useVocabulary';

export const useGrammar = () => {
    const { lists, fetchLists } = useVocabulary();
    const [topics, setTopics] = useState([]);
    const [loadingTopics, setLoadingTopics] = useState(false);
    
    // Config state
    const [selectedLanguage, setSelectedLanguage] = useState('en');
    const [selectedTopicIds, setSelectedTopicIds] = useState([]);
    const [selectedListIds, setSelectedListIds] = useState([]);
    const [selectedMode, setSelectedMode] = useState('no_ai'); // 'no_ai' | 'ai'
    
    // Practice state
    const [exercises, setExercises] = useState([]);
    const [loadingExercises, setLoadingExercises] = useState(false);
    const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);

    const loadLists = useCallback(async () => {
        try {
            if (lists.length === 0) await fetchLists();
        } catch (error) {
            console.error("Failed to load vocabulary lists in useGrammar:", error);
        }
    }, [lists.length, fetchLists]);

    const loadTopics = useCallback(async (lang) => {
        setLoadingTopics(true);
        try {
            const response = await grammarService.getTopics(lang);
            setTopics(response.topics || []);
        } catch (error) {
            console.error("Failed to load grammar topics:", error);
            setTopics([]);
        } finally {
            setLoadingTopics(false);
        }
    }, []);

    useEffect(() => {
        loadLists();
    }, [loadLists]);

    useEffect(() => {
        loadTopics(selectedLanguage);
    }, [selectedLanguage, loadTopics]);

    const startPractice = async () => {
        console.log("startPractice called with:", { selectedListIds, selectedTopicIds, selectedLanguage, selectedMode });
        if (selectedTopicIds.length === 0) {
            console.log("No topic selected, returning.");
            return;
        }
        setLoadingExercises(true);
        try {
            console.log("Calling grammarService.generateExercises...");
            const data = await grammarService.generateExercises(selectedListIds, selectedTopicIds, selectedLanguage, selectedMode);
            console.log("Received data from backend:", data);
            setExercises(data.exercises || []);
            setCurrentExerciseIndex(0);
        } catch (error) {
            console.error("Error generating exercises:", error);
            if (error.response?.status === 429) {
                alert(error.response.data.detail || "You have reached your daily AI exercise limit.");
            } else {
                alert("Error generating exercises. Please try again.");
            }
            setExercises([]);
        } finally {
            setLoadingExercises(false);
        }
    };

    const resetPractice = () => {
        setExercises([]);
        setCurrentExerciseIndex(0);
    };

    const nextExercise = () => {
        if (currentExerciseIndex < exercises.length - 1) {
            setCurrentExerciseIndex(prev => prev + 1);
        }
    };

    const toggleTopicId = (id) => {
        setSelectedTopicIds(prev => 
            prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
        );
    };

    const toggleListId = (id) => {
        setSelectedListIds(prev => 
            prev.includes(id) ? prev.filter(l => l !== id) : [...prev, id]
        );
    };

    return {
        lists,
        topics,
        loadingTopics,
        selectedLanguage,
        setSelectedLanguage,
        selectedTopicIds,
        setSelectedTopicIds,
        toggleTopicId,
        selectedListIds,
        setSelectedListIds,
        toggleListId,
        selectedMode,
        setSelectedMode,
        exercises,
        loadingExercises,
        currentExerciseIndex,
        startPractice,
        resetPractice,
        nextExercise
    };
};
