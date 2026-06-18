export interface MockAnswer {
    id: number;
    author: string;
    date: string;
    best: boolean;
    content: string;
}

export interface MockQuestion {
    id: number;
    title: string;
    author: string;
    date: string;
    replies: number;
    views: number;
    tags: string[];
    content: string;
    answers: MockAnswer[];
}

export const mockQuestions: MockQuestion[] = [
    {
        id: 1,
        title: 'React 비동기 처리시에 Suspense 적용 어떻게 하시나요?',
        author: 'junior_dev',
        date: '2026-04-15',
        replies: 3,
        views: 142,
        tags: ['React', 'Frontend', 'Async'],
        content: `
## 현재 상황
프로포타입에서 데이터를 페칭할 때 유저 경험을 개선하기 위해 Suspense를 적극 도입하려고 합니다. 
현재는 \`isLoading\` 상태를 직접 관리하며 스켈레톤을 보여주고 있는데요, 
전환 과정에서 몇 가지 의문점이 생겨 질문 드립니다.

### 궁금한 점
1. **에러 핸들링**: ErrorBoundary와 함께 사용할 때 가장 권장되는 베스트 프랙티스는 무엇인가요?
2. **중첩된 Suspense**: 여러 API를 병렬로 호출할 때 개별 Suspense와 최상단 Suspense 중 무엇을 더 권장하시나요?

아래는 제가 테스트 중인 코드의 일부입니다.

\`\`\`tsx
<ErrorBoundary fallback={<ErrorPage />}>
  <Suspense fallback={<Skeleton />}>
    <UserProfile />
    <Suspense fallback={<ListSkeleton />}>
      <PostList />
    </Suspense>
  </Suspense>
</ErrorBoundary>
\`\`\`

조언 부탁드립니다!
        `,
        answers: [
            {
                id: 101,
                author: 'senior_choi',
                date: '2026-04-16',
                best: true,
                content: `
Suspense 도입은 아주 좋은 선택입니다! 제가 실무에서 적용하며 느낀 점들을 공유해 드릴게요.

1. **ErrorBoundary 설계**: 보통 비즈니스 로직 단위로 감싸는 것이 좋습니다. 페이지 전체가 에러로 덮이지 않도록 도메인 영역별로 구분해 보세요.
2. **병렬 페칭**: React Query의 \`useSuspenseQueries\`를 사용하시면 데이터 병렬 처리가 훨씬 수월해집니다.

추가로, 스켈레톤 디자인 시에 레이아웃 쉬프트(Layout Shift)에 유의하시길 권장합니다.
                `
            },
            {
                id: 102,
                author: 'fast_coder',
                date: '2026-04-16',
                best: false,
                content: '개인적으로는 Waterfall 현상을 방지하기 위해 가능한 최상단에서 한 번에 처리하는 것을 선호합니다.'
            },
            {
                id: 103,
                author: 'dev_lee',
                date: '2026-04-17',
                best: false,
                content: 'Suspense를 쓰면 코드가 훨씬 간결해지더라고요. 적극 추천합니다!'
            }
        ]
    },
    {
        id: 2,
        title: 'JPA N+1 문제 해결 방안 조언 구합니다.',
        author: 'backend_master',
        date: '2026-04-14',
        replies: 5,
        views: 301,
        tags: ['Spring', 'Backend', 'JPA'],
        content: `
## 질문
실무에서 JPA를 사용하다 보면 N+1 문제가 정말 자주 발생하는데요.
Fetch Join 외에 Batch Size 조절이나 다른 해결 방안 중 어떤 것을 선호하시나요?
        `,
        answers: [
            {
                id: 201,
                author: 'java_king',
                date: '2026-04-14',
                best: true,
                content: '기본적으로는 Fetch Join을 사용하고, ToMany 관계가 여러 개일 때는 Batch Size를 100~500 정도로 설정하는 것이 가장 무난합니다.'
            }
        ]
    },
    {
        id: 3,
        title: '디자인 시스템 구축 시 토큰 관리에 대해',
        author: 'ui_designer',
        date: '2026-04-12',
        replies: 1,
        views: 89,
        tags: ['Design', 'UI/UX', 'Tokens'],
        content: `
## 디자인 토큰 관리
Figma와 코드 간의 싱크를 맞추기 위해 어떤 도구를 사용하시나요?
Style Dictionary나 다른 플러그인 추천 부탁드립니다.
        `,
        answers: [
            {
                id: 301,
                author: 'frontend_wiz',
                date: '2026-04-13',
                best: true,
                content: '저희 팀은 Token Studio와 Style Dictionary 조합을 사용 중인데 매우 만족스럽습니다.'
            }
        ]
    },
    {
        id: 4,
        title: 'Next.js 14 App Router 마이그레이션 경험 공유해주세요',
        author: 'next_lover',
        date: '2026-04-10',
        replies: 12,
        views: 520,
        tags: ['Next.js', 'Frontend', 'AppRouter'],
        content: `
## 마이그레이션 중
Pages Router에서 App Router로 넘어가려니 서버 컴포넌트 개념이 생각보다 헷갈리네요.
혹시 마이그레이션하면서 겪었던 큰 삽질이나 팁이 있다면 공유 부탁드립니다!
        `,
        answers: []
    }
];
