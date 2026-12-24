import api from './api';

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
