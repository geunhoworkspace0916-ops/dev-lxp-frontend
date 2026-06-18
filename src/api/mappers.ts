// 백엔드 DTO ↔ 프론트 타입 간 변환 유틸.
// 백엔드 category 는 영문 enum ("ALGORITHM", "COLLABORATION" 등), 프론트는 한글 표시용이라 매핑 필요.

import type { Quest, QuestCategory, QuestStatus } from '../types/quest';
import type { QuestResponse } from './types';

const CATEGORY_EN_TO_KO: Record<string, QuestCategory> = {
    ARCHITECTURE:          '아키텍처',
    PERFORMANCE_READINESS: '성능',
    CODE_QUALITY:          '코드품질',
    TESTABILITY:           '테스트성',
    RELIABILITY:           '신뢰성',
    DOCUMENTATION:         '문서화',
    COLLABORATION:         '협업',
    SECURITY:              '보안',
    TESTING:               '테스팅',
};

const DEFAULT_CATEGORY: QuestCategory = '코드품질';

export function mapQuestCategory(raw: string | null | undefined): QuestCategory {
    if (!raw) return DEFAULT_CATEGORY;
    return CATEGORY_EN_TO_KO[raw] ?? DEFAULT_CATEGORY;
}

const ALLOWED_STATUS: QuestStatus[] = ['pending', 'accepted', 'declined', 'completed'];
export function mapQuestStatus(raw: string): QuestStatus {
    const lower = raw?.toLowerCase?.() as QuestStatus;
    return ALLOWED_STATUS.includes(lower) ? lower : 'pending';
}

export function mapQuest(dto: QuestResponse): Quest {
    return {
        id: String(dto.id),
        relatedMilestoneId: dto.relatedMilestoneId ?? undefined,
        title: dto.title,
        description: dto.description,
        category: mapQuestCategory(dto.category),
        xp: Number(dto.xp),
        status: mapQuestStatus(dto.status),
        createdBy: 'AI',
        expiresAt: dto.expiresAt,
        createdAt: dto.createdAt,
    };
}
