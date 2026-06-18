// 백엔드 응답 DTO와 1:1 매핑되는 타입 정의
// 날짜는 서버가 LocalDate/LocalDateTime → 문자열("yyyy-MM-dd" 또는 "yyyy-MM-ddTHH:mm:ss")로 직렬화

/** 공통 예외 응답 */
export interface GlobalExceptionResponse {
    errorCode: number;
    errorMessage: string;
    httpStatus: string;
}

export interface AccessTokenReissueResponse {
    accessToken: string;
    accessTokenExpiredAt: string; // LocalDateTime
    refreshTokenExpiredAt: string;
    /** 프로필 설정을 아직 완료하지 않은 유저 */
    needsProfileSetup: boolean;
    /** GitHub App 설치가 이미 연동된 유저 */
    githubInstalled: boolean;
}

export interface MyInfoResponse {
    nickname: string;
    serviceNickname?: string; // compatibility
    level: number;
    xp: number;
    maxXp: number;
    topPercentage: number;
    totalExp: number;
    bio: string;
    goal: string;
    position: string;
    techStacks: string[];
}

export interface UserProfileUpdateRequest {
    userServiceNickname?: string | null;
    bio?: string | null;
    goal?: string | null;
    position?: string | null;
    techStacks?: string[] | null;
}

export interface UpdateUserInfoResponse {
    serviceNickname: string;
    bio?: string;
    goal: string;
    position: string;
    techStacks: string[];
    profileComplete: boolean;
    updateDate: string;
}

export interface UserProfileThumbnail {
    userId: number;
    serviceNickname: string;
    oauthType: string;
    oauthNickname: string;
}

export interface ProjectThumbnailResponse {
    projectId: number;
    id: number; // alias for projectId
    title: string;
    name: string; // alias for title
    type: string;
    role: string;
    description: string;
    startDate: string;
    endDate: string;
    techStack?: string[];
    stacks?: string[];
    githubRepo?: string;
    githubBranch?: string;
    teamMembers?: string[];
}

/** 사용자가 받은 프로젝트 초대 정보 */
export interface ProjectInviteStatusResponse {
    id: number; // ProjectMember PK
    from: string;
    projectName: string;
    status: string; // INVITED / ACCEPTED / DECLINED
}

/** 프론트엔드 호환성을 위한 별칭 */
export type InviteStatusResponse = ProjectInviteStatusResponse;

export interface ProjectCreateRequest {
    name: string;
    description: string;
    goal: string;
    startDate: string; // yyyy-MM-dd
    endDate: string;
    role: string;
    stacks: string[];
    teamMemberIds: number[];
    installationRepositoryId: number;
    trackedBranch: string;
}

export interface ProjectCreateResponse {
    projectId: number;
    title: string;
    description: string;
    installationRepositoryId: number;
    repositoryFullName: string;
    trackedBranch: string;
    invitedMemberIds: number[];
    createdAt: string;
}

export interface ProjectSettingResponse {
    projectId: number;
    gitHubAppInstallationId: number;
    installationRepositoryId: number;
    trackedBranch: string;
    repositoryFullName: string;
    projectStatus: string;
}

/** 프로젝트 멤버 초대 요청 */
export interface ProjectInviteRequest {
    projectId: number;
    friendIds: number[];
}

/** 프로젝트 초대 처리 결과 */
export interface ProjectInviteResponse {
    projectMemberId: number;
    invitedUserId: number;
    status: 'INVITED' | 'ACCEPTED' | 'DECLINED';
}

/** 프로젝트 초대 응답 요청 */
export interface ProjectInviteResponseRequest {
    inviteId: number;
    accepted: boolean;
}

export interface QuestResponse {
    id: number;
    relatedMilestoneId?: number;
    title: string;
    description: string;
    category: string;
    xp: number;
    status: string;
    createdBy: string;
    expiresAt: string;
    createdAt: string;
    hint?: string;
    aiGenerationReason?: string;
    progressStatus: 'ACTIVE' | 'COMPLETED' | 'EXPIRED' | 'ARCHIVED';
    approvalStatus: 'REQUEST_PENDING' | 'REQUEST_REJECT' | 'REQUEST_ACCEPT' | 'CLEARED';
    rewardExp: number;
}

/** 프론트엔드 호환성을 위한 별칭 */
export type QuestResponseDto = QuestResponse;

export interface RankingResponse {
    rank: number;
    userId: number;
    serviceNickname: string;
    level: number;
    totalExp: number;
}

export interface Scope {
    projectId: number;
    userId: number;
    repositoryFullName: string;
    branchName: string;
    beforeCommitHash: string;
    afterCommitHash: string;
}

export interface ProjectAnalysisOverviewResponse {
    schemaVersion: string;
    generatedAt: string;
    createdAt?: string; // compatibility
    scope: Scope;
    headline: string;
    summary: string;
}

export interface ProjectAnalysisHighlightsResponse {
    strengths: string[];
    risks: string[];
}

export interface Advice {
    id: string;
    priority: string;
    category: string;
    title: string;
    body: string;
    recommendedAction: string;
    expectedImpact: string;
}

export type AdviceItem = Advice; // compatibility

export interface ProjectAnalysisAdviceResponse {
    advice: Advice[];
}

export interface Category {
    key: string;
    label: string;
    score: number;
    reason: string;
    evidence: string[];
}

export type ScorecardCategory = Category; // compatibility

export interface Overall {
    score: number;
    grade: string;
    confidence: string;
}

export type ScorecardOverall = Overall; // compatibility

export interface Scorecard {
    overall: Overall;
    categories: Category[];
}

export interface ProjectAnalysisScorecardResponse {
    scorecard: Scorecard;
}

export interface ProjectPhaseDto {
    id: number;
    phaseOrder: number;
    phaseName: string;
    phaseObjective: string;
    phaseOutcome: string;
    phaseScope: string[];
    exitCriteria: string;
    milestoneIds: number[];
    status: 'not_started' | 'in_progress' | 'completed';
}

export interface ProjectMilestoneDto {
    id: number;
    phaseId: number;
    milestoneName: string;
    milestoneIntent: string;
    triggerCondition: string;
    expectedState: string;
    observableEvidence: string[];
    completionRule: string;
    status: 'NOT_STARTED' | 'IN_PROGRESS' | 'ACHIEVED';
}

export interface ProjectRoadMapResponse {
    overallProgress: number;
    phases: ProjectPhaseDto[];
    milestones: ProjectMilestoneDto[];
}

export interface AnalysisReadyResponse {
    ready: boolean;
}

export interface PageResponse<T> {
    content: T[];
    totalPages: number;
    totalElements: number;
    size: number;
    number: number;
    numberOfElements: number;
    first: boolean;
    last: boolean;
    empty: boolean;
}

export interface QuestionSummaryResponse {
    id: number;
    title: string;
    author: string;
    createdAt: string;
    replies: number;
    views: number;
    tags: string[];
}

export interface AnswerResponse {
    id: number;
    author: string;
    createdAt: string;
    best: boolean;
    content: string;
}

export interface QuestionDetailResponse {
    id: number;
    title: string;
    author: string;
    createdAt: string;
    content: string;
    tags: string[];
    views: number;
    answers: AnswerResponse[];
}

export interface QuestionCreateRequest {
    title: string;
    content: string;
    tags: string[];
}

export interface QuestionUpdateRequest {
    title?: string;
    content?: string;
    tags?: string[];
}

export interface AnswerCreateRequest {
    content: string;
}

export interface FriendResponse {
    id: number;
    serviceNickname: string;
    oauthNickname: string;
    status?: string; // compatibility
    lastSeen?: string; // compatibility
}

export interface FriendInviteResponse {
    id: number;
    from: string;
    projectName?: string;
    status: string; // pending, accepted, declined
}

export interface FriendInviteStatusResponse {
    inviteRequestList: FriendInviteResponse[];
    receivedInviteList: FriendInviteResponse[];
}

export interface LearningRecommendationResponse {
    id: number;
    type: string;
    title: string;
    description: string;
    source: string;
    duration: string;
    url?: string;
    thumbnailUrl?: string;
}

export interface InstallationsAvailableResponse {
    installed: boolean;
    installUrl: string;
}

export interface RepositoryResponse {
    repositoryId: number;
    repositoryFullName: string;
    isPrivate: boolean;
}

export interface BranchItem {
    name: string;
    protectedBranch: boolean;
}

export interface RepositoryBranchesResponse {
    installationId: number;
    repositoryId: number;
    repositoryFullName: string;
    branches: BranchItem[];
}

export interface NotificationResponse {
    id: number;
    type: string;
    message: string;
    read: boolean;
    createdAt: string;
    linkId: string | number;
}

export interface MarkNotificationsReadRequest {
    ids: number[];
}

export interface ImageUploadResponse {
    imageId: number;
    imageUrl: string;
}
