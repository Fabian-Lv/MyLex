import { describe, it, expect, vi, beforeEach } from 'vitest';
import { imagesService, getImageSearchErrorMessage } from '../../src/services/imagesService';
import api from '../../src/services/api';

vi.mock('../../src/services/api', () => ({
    default: {
        get: vi.fn(),
    },
}));

describe('imagesService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('calls /api/images/search with query, page, and per_page', async () => {
        const mockData = {
            items: [{ link: 'https://pixabay.com/get/apple_640.jpg', title: 'apple' }],
            total: 1,
        };
        api.get.mockResolvedValue({ data: mockData });

        const result = await imagesService.search('apple', 2, 10);

        expect(api.get).toHaveBeenCalledWith('/api/images/search', {
            params: {
                q: 'apple',
                page: 2,
                per_page: 10,
            },
        });
        expect(result).toEqual(mockData);
    });
});

describe('getImageSearchErrorMessage', () => {
    it('returns rate limit message on 429', () => {
        expect(getImageSearchErrorMessage({ response: { status: 429 } })).toContain('Too many image searches');
    });

    it('returns backend detail when provided', () => {
        expect(
            getImageSearchErrorMessage({ response: { status: 503, data: { detail: 'Pixabay rate limit exceeded.' } } })
        ).toBe('Pixabay rate limit exceeded.');
    });

    it('returns fallback message when no detail is available', () => {
        expect(getImageSearchErrorMessage(new Error('Network Error'))).toContain('Unable to load images from Pixabay');
    });
});
