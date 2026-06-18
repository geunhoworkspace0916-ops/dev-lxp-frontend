import { apiClient } from './client';
import type { ImageUploadResponse } from './types';

export const imageApi = {
    /**
     * 이미지 임시 업로드
     * @param file 업로드할 파일 객체
     * @param targetType 'PROFILE' | 'POST'
     */
    uploadTemp: (file: File, targetType: 'PROFILE' | 'POST') => {
        const formData = new FormData();
        formData.append('file', file);
        return apiClient.post<ImageUploadResponse>(
            `/api/v1/images/temp?targetType=${targetType}`,
            formData
        );
    },
};
