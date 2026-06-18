export type QuestCategory = '아키텍처' | '성능' | '코드품질' | '테스트성' | '신뢰성' | '문서화' | '협업' | '보안' | '테스팅';
export type QuestStatus = 'pending' | 'accepted' | 'declined' | 'completed';

export interface Quest {
    id: string;
    relatedMilestoneId?: number;
    title: string;
    description: string;
    category: QuestCategory;
    xp: number;
    status: QuestStatus;
    createdBy: 'AI';
    expiresAt: string; // ISO date string
    createdAt: string;
}
