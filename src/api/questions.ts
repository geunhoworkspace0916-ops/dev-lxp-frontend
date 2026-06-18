import { apiClient } from './client';
import type {
    AnswerCreateRequest,
    AnswerResponse,
    PageResponse,
    QuestionCreateRequest,
    QuestionUpdateRequest,
    QuestionDetailResponse,
    QuestionSummaryResponse,
} from './types';

export const questionsApi = {
    /** 질문 목록 조회 */
    list: (params?: { page?: number; size?: number }) => {
        const q = new URLSearchParams();
        if (params?.page) q.append('page', String(params.page));
        if (params?.size) q.append('size', String(params.size));
        const url = `/api/v1/questions${q.toString() ? `?${q.toString()}` : ''}`;
        return apiClient.get<PageResponse<QuestionSummaryResponse>>(url);
    },

    /** 내 질문 목록 조회 */
    listMy: () => apiClient.get<QuestionSummaryResponse[]>('/api/v1/questions/me'),

    /** 질문 상세 조회 */
    get: (questionId: number) =>
        apiClient.get<QuestionDetailResponse>(`/api/v1/questions/${questionId}`),

    /** 질문 생성 */
    create: (body: QuestionCreateRequest) =>
        apiClient.post<QuestionDetailResponse>('/api/v1/questions', body),

    /** 질문 수정 */
    update: (questionId: number, body: QuestionUpdateRequest) =>
        apiClient.put<QuestionDetailResponse>(`/api/v1/questions/${questionId}`, body),

    /** 질문 삭제 */
    delete: (questionId: number) =>
        apiClient.delete<void>(`/api/v1/questions/${questionId}`),

    /** 답변 등록 */
    addAnswer: (questionId: number, body: AnswerCreateRequest) =>
        apiClient.post<AnswerResponse>(`/api/v1/questions/${questionId}/answers`, body),
};
