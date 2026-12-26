import api from './api';

export const getImageSearchErrorMessage = (error) => {
    if (error?.response?.status === 429) {
        return 'Too many image searches. Please wait a moment and try again.';
    }
    const detail = error?.response?.data?.detail;
    if (typeof detail === 'string' && detail.trim()) {
        return detail;
    }
    return 'Unable to load images from Pixabay right now. You can paste an image URL manually.';
};

export const imagesService = {
    search: async (imageQuery, page = 1, perPage = 10) => {
        try {
            const response = await api.get('/api/images/search', {
                params: {
                    q: imageQuery,
                    page,
                    per_page: perPage
                }
            });
            return response.data;
        } catch (error) {
            console.error("Error fetching images from backend:", error);
            throw error;
        }
    }
};
