import { useState, useCallback } from 'react';
import api from '../../services/api';

export const useWriting = () => {
    const [documents, setDocuments] = useState([]);
    const [currentDoc, setCurrentDoc] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchDocuments = useCallback(async () => {
        setLoading(true);
        try {
            const response = await api.get('/api/writing/');
            setDocuments(response.data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.detail || 'Error fetching documents');
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchDocument = useCallback(async (id) => {
        setLoading(true);
        try {
            const response = await api.get(`/api/writing/${id}`);
            setCurrentDoc(response.data);
            setError(null);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.detail || 'Error fetching document');
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    const createDocument = async (docData) => {
        setLoading(true);
        try {
            const response = await api.post('/api/writing/', docData);
            setDocuments(prev => [...prev, response.data]);
            setError(null);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.detail || 'Error creating document');
            return null;
        } finally {
            setLoading(false);
        }
    };

    const updateDocument = async (id, docData) => {
        setLoading(true);
        try {
            const response = await api.put(`/api/writing/${id}`, docData);
            setCurrentDoc(response.data);
            setDocuments(prev => prev.map(doc => doc.id === id ? response.data : doc));
            setError(null);
            return response.data;
        } catch (err) {
            setError(err.response?.data?.detail || 'Error updating document');
            return null;
        } finally {
            setLoading(false);
        }
    };

    const deleteDocument = async (id) => {
        setLoading(true);
        try {
            await api.delete(`/api/writing/${id}`);
            setDocuments(prev => prev.filter(doc => doc.id !== id));
            setError(null);
            return true;
        } catch (err) {
            setError(err.response?.data?.detail || 'Error deleting document');
            return false;
        } finally {
            setLoading(false);
        }
    };

    const howToSay = async (text, sourceLanguage, targetLanguage, useAi = true) => {
        try {
            const response = await api.post('/api/writing/how-to-say', {
                text,
                source_language: sourceLanguage,
                target_language: targetLanguage,
                use_ai: useAi
            });
            return response.data;
        } catch (err) {
            throw err;
        }
    };

    return {
        documents,
        currentDoc,
        loading,
        error,
        fetchDocuments,
        fetchDocument,
        createDocument,
        updateDocument,
        deleteDocument,
        howToSay,
        setCurrentDoc
    };
};
