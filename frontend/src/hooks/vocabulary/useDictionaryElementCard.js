import { useState, useEffect } from "react";
import { imagesService, getImageSearchErrorMessage } from "../../services/imagesService";
import { selectBestVoice } from "../../utils/ttsVoice";

// Helper for TTS language mapping
const getSpeechCode = (langCode) => {
    const map = {
        'en': 'en-US',
        'es': 'es-ES',
        'fr': 'fr-FR',
        'de': 'de-DE',
        'it': 'it-IT',
        'pt': 'pt-BR'
    };
    return map[langCode] || 'en-US';
};

export const useDictionaryElementCard = ({
    propSelectedObjects,
    propSetSelectedObjects,
    propUserLists
}) => {
    const SelectedObjects = propSelectedObjects || [];
    const setSelectedObjects = propSetSelectedObjects || (() => { });
    const UserLists = propUserLists || [];

    const [AddWordB, setAddWordB] = useState(false);
    const [Index, setIndex] = useState(0);
    const [imageQuery, setImageQuery] = useState("");
    const [showSearch, setShowSearch] = useState(false);
    const [globalAudioLang, setGlobalAudioLang] = useState("en");
    const [cardAudioLang, setCardAudioLang] = useState("");

    const [imageResults, setImageResults] = useState([]);
    const [isSearchingImages, setIsSearchingImages] = useState(false);
    const [imageError, setImageError] = useState("");

    useEffect(() => {
        if (typeof localStorage !== 'undefined') {
            const storedAudioLang = localStorage.getItem('mylex_dict_audioLang');
            if (storedAudioLang) {
                setGlobalAudioLang(storedAudioLang);
            }
        }
        
        if (typeof window !== 'undefined' && window.speechSynthesis) {
            window.speechSynthesis.getVoices();
            window.speechSynthesis.onvoiceschanged = () => {
                window.speechSynthesis.getVoices();
            };
        }
    }, []);

    const searchImages = async (query) => {
        setIsSearchingImages(true);
        setImageError("");
        try {
            const data = await imagesService.search(query, 1);
            setImageResults(data.items || []);
        } catch (error) {
            console.error("Error searching images:", error);
            setImageError(getImageSearchErrorMessage(error));
            setImageResults([]);
        } finally {
            setIsSearchingImages(false);
        }
    };

    const clearResults = () => {
        setImageResults([]);
        setImageError("");
    };

    useEffect(() => {
        if (SelectedObjects.length > 0) {
            const newIndex = SelectedObjects.length - 1;
            setIndex(newIndex);
            setImageQuery(SelectedObjects[newIndex]?.name || "");
            setShowSearch(false);
        }
    }, [SelectedObjects.length]);

    useEffect(() => {
        setImageQuery(SelectedObjects[Index]?.name || "");
        clearResults();
        setShowSearch(false);
    }, [Index, SelectedObjects]);

    const handleClose = () => setSelectedObjects([]);
    
    const closeTab = (e, i) => {
        e.stopPropagation();
        const newObjs = [...SelectedObjects];
        newObjs.splice(i, 1);

        if (newObjs.length === 0) {
            setSelectedObjects([]);
        } else {
            setSelectedObjects(newObjs);
            if (Index === i) {
                setIndex(Math.max(0, i - 1));
            } else if (Index > i) {
                setIndex(Index - 1);
            }
        }
    };

    const handleImageSearch = async (e) => {
        e?.preventDefault();
        if (!imageQuery.trim()) return;
        await searchImages(imageQuery);
    };

    const handleSelectImage = (imgOrResult) => {
        const imgUrl = typeof imgOrResult === 'string' ? imgOrResult : imgOrResult?.link;
        const pixabayId = typeof imgOrResult === 'object' ? (imgOrResult?.pixabay_id ?? null) : null;
        const imagePageUrl = typeof imgOrResult === 'object' ? (imgOrResult?.page_url ?? null) : null;
        const newObjs = [...SelectedObjects];
        newObjs[Index] = {
            ...newObjs[Index],
            image: imgUrl,
            pixabay_id: pixabayId,
            image_page_url: imagePageUrl
        };
        setSelectedObjects(newObjs);
        clearResults();
    };

    const handleRemoveImage = () => {
        const newObjs = [...SelectedObjects];
        newObjs[Index] = { ...newObjs[Index], image: null };
        setSelectedObjects(newObjs);
        setImageQuery(SelectedObjects[Index]?.name || "");
    };

    const playSound = (text, wordLang) => {
        const utterance = new SpeechSynthesisUtterance(text);
        const code = getSpeechCode(cardAudioLang || wordLang || globalAudioLang || 'en');
        utterance.lang = code;

        const voices = window.speechSynthesis.getVoices();
        const voice = selectBestVoice(voices, code);
        if (voice) {
            utterance.voice = voice;
            window.speechSynthesis.speak(utterance);
            return;
        }

        const fallbackLang = cardAudioLang || wordLang || globalAudioLang || 'en';
        const fallbackCode = fallbackLang.split('-')[0];

        if (fallbackCode === 'en' || fallbackCode === 'es') {
            window.speechSynthesis.speak(utterance);
            return;
        }

        // Just use fallback standard window synth if all else fails
        window.speechSynthesis.speak(utterance);
    };

    return {
        SelectedObjects,
        UserLists,
        AddWordB,
        setAddWordB,
        Index,
        setIndex,
        imageQuery,
        setImageQuery,
        showSearch,
        setShowSearch,
        imageResults,
        isSearchingImages,
        imageError,
        handleClose,
        closeTab,
        handleImageSearch,
        handleSelectImage,
        handleRemoveImage,
        playSound,
        cardAudioLang,
        setCardAudioLang,
        globalAudioLang
    };
};
