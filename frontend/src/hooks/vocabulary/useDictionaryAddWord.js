import { useState, useEffect } from "react";
import { vocabularyService } from "../../services/vocabularyService";

export const useDictionaryAddWord = (data, CurrentListId = "", ExtraFunction = () => { }) => {
    const [availableLists, setAvailableLists] = useState([]);
    const [ListsToPost, setListsToPost] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [statusMessage, setStatusMessage] = useState(null);

    useEffect(() => {
        const fetchLists = async () => {
            try {
                // Since this is in the main frontend, we can fetch the lists from vocabularyService or assuming they are passed down
                // Actually, the frontend already fetches lists via `useAllLists` or similar. Let's just fetch them.
                const lists = await vocabularyService.getLists();
                setAvailableLists(lists);
                if (CurrentListId && !ListsToPost.includes(CurrentListId)) {
                    setListsToPost([CurrentListId]);
                }
            } catch (error) {
                console.error("Error fetching lists:", error);
                setStatusMessage({ type: 'error', text: 'Error fetching lists' });
            } finally {
                setLoading(false);
            }
        };

        fetchLists();
    }, [CurrentListId]);

    const handleCheckboxChange = (listId) => {
        setListsToPost((prev) =>
            prev.includes(listId)
                ? prev.filter((id) => id !== listId)
                : [...prev, listId]
        );
    };

    const postData = async () => {
        if (ListsToPost.length === 0) return;
        setSaving(true);
        setStatusMessage(null);
        let successCount = 0;
        try {
            for (const listId of ListsToPost) {
                // Adjust for the backend expectancies
                const payload = {
                    ...data,
                    list_id: listId
                };
                await vocabularyService.createWord(listId, payload);
                successCount++;
            }
            
            setStatusMessage({ type: 'success', text: `Word saved to ${successCount} list(s)!` });
            setTimeout(() => {
                ExtraFunction();
            }, 1000);
            
        } catch (error) {
            console.error("Error saving word:", error);
            setStatusMessage({ type: 'error', text: 'Error saving word to some lists.' });
        } finally {
            setSaving(false);
        }
    };

    return {
        availableLists,
        ListsToPost,
        loading,
        saving,
        handleCheckboxChange,
        postData,
        statusMessage
    };
};
