마일스톤 -> 이거는 로드맵으로 이름을 바꾸고 구조를
"""
전체 구조

구조는 2층이다.

1층: Phase

프로젝트의 큰 단계를 나타낸다.

예:

핵심 흐름 성립
처리 결과 제공
안정화

즉, 프로젝트가 지금 어느 수준까지 왔는지를 보여주는 상위 단위다.

2층: Milestone

각 Phase 안에서 구체적으로 달성되어야 하는 상태를 나타낸다.

예:

push를 받으면 내부 작업 단위가 생성된다
분석 결과를 조회할 수 있다
실패 상황에서도 정상적으로 처리 상태가 남는다

즉, Phase는 큰 챕터고, Milestone은 그 챕터를 끝냈다고 말할 수 있는 체크포인트다.

왜 이렇게 나누는가

너의 시스템은 단순 TODO 리스트가 아니라:

프로젝트 생성 시 AI가 초안 계획 생성
유저가 구현
매 push마다 현재 어느 마일스톤까지 왔는지 판정
위험하면 퀘스트로 리팩토링 유도

이 흐름이다.

그래서 계획도 아래처럼 되어야 한다.

Phase: 큰 방향
Milestone: push로 검증 가능한 상태

즉, “작업 목록”보다 상태 중심이어야 한다.

Phase는 어떤 역할인가

Phase는 현재 단계의 목적과 종료 기준을 담는다.

예를 들어:

{
  "id": 1,
  "phaseOrder": 1,
  "phaseName": "핵심 흐름 성립",
  "phaseObjective": "유저의 push가 시스템 내부의 처리 가능한 작업 단위로 전환되도록 한다.",
  "phaseOutcome": "push 수신부터 내부 job 생성까지 가능한 상태",
  "phaseScope": [
    "이벤트 수신",
    "기본 맥락 검증",
    "내부 작업 단위 생성"
  ],
  "exitCriteria": "핵심 마일스톤 3개 중 2개 이상 ACHIEVED",
  "milestoneIds": [101, 102, 103]
}

이걸 풀어 말하면:

id: DB 식별자
phaseOrder: 몇 번째 단계인지
phaseName: 이 단계의 이름
phaseObjective: 왜 이 단계를 하는지
phaseOutcome: 끝나면 어떤 상태가 되는지
phaseScope: 이 단계에서 다룰 범위
exitCriteria: 이 단계를 끝났다고 보는 기준
milestoneIds: 이 단계에 속한 마일스톤들

즉, Phase는
**“이번 단계에서 무엇을 목표로 어디까지 도달해야 하는가”**를 정의한다.

Milestone은 어떤 역할인가

Milestone은 push로 달성 여부를 판단할 수 있는 상태 명세다.

예를 들어:

{
  "id": 101,
  "phaseId": 1,
  "milestoneName": "push 수신 후 내부 작업 단위 생성",
  "milestoneIntent": "외부 이벤트를 내부에서 추적 가능한 작업 단위로 전환하기 위함",
  "triggerCondition": "유효한 GitHub push 이벤트 수신",
  "expectedState": "repository 및 installation 맥락 검증 후 AnalysisJob이 생성된다.",
  "observableEvidence": [
    "webhook handler 또는 controller 존재",
    "job entity/model 존재",
    "push payload 처리 로직 존재",
    "관련 테스트 또는 실행 흔적 존재"
  ],
  "completionRule": "핵심 증거 3개 이상 확인 + 흐름 연결 코드 존재",
  "status": "NOT_STARTED"
}

이걸 풀어 말하면:

id: 마일스톤 식별자
phaseId: 어느 페이즈 소속인지
milestoneName: 짧은 이름
milestoneIntent: 왜 필요한지
triggerCondition: 어떤 상황을 기준으로 보는지
expectedState: 달성됐을 때 시스템이 어떤 상태여야 하는지
observableEvidence: 코드/테스트/구조상 어떤 흔적이 보여야 하는지
completionRule: 어떤 조건이면 달성으로 판정하는지
status: 현재 상태

즉, Milestone은
**“이 push들로 인해 실제로 무엇이 가능해졌는가”**를 기록하는 단위다.

핵심은 “작업”이 아니라 “상태”라는 점

예를 들어:

나쁜 예
webhook 구현
queue 연결
결과 API 작성

이건 그냥 작업명이다.

좋은 예
유효한 push 이벤트 수신 시 내부 작업 단위가 생성된다
처리 결과를 사용자 요청으로 조회할 수 있다
실패 상황에서도 처리 상태가 추적 가능하다

이건 상태다.

너 시스템은 push를 분석해서 판정해야 하니까,
작업명보다 상태 명세가 훨씬 중요하다.

각 필드가 왜 필요한가
Phase 쪽
id

DB 식별용이다.

phaseOrder

화면이나 로직에서 몇 번째 단계인지 보여주기 위함이다.

phaseName

사용자에게 현재 단계가 무엇인지 직관적으로 보여준다.

phaseObjective

이 단계의 존재 이유를 설명한다.

phaseOutcome

끝났을 때 어떤 성장 상태가 되는지 정의한다.

phaseScope

AI가 너무 넓거나 엉뚱하게 뽑지 않도록 현재 단계 범위를 고정한다.

exitCriteria

Phase 종료 조건이다.
결국 마일스톤 달성 여부를 통해 판단한다.

milestoneIds

하위 마일스톤 연결용이다.

Milestone 쪽
id

DB 식별용이다.

phaseId

어느 Phase 소속인지 알기 위함이다.

milestoneName

짧게 보여주기 위한 제목이다.

milestoneIntent

왜 필요한지 설명해서 AI 판단 품질을 올린다.

triggerCondition

언제 이 마일스톤을 평가할지 기준을 준다.

expectedState

가장 중요한 필드다.
“달성된 상태”를 명확히 정의한다.

observableEvidence

AI가 push를 보고 어떤 흔적을 근거로 삼을지 알려준다.

completionRule

증거가 어느 정도 모이면 달성이라고 볼지 정한다.

status

현재 달성 상태 저장용이다.

이 구조가 실제로 어떻게 돌아가냐

흐름은 이렇다.

1. 프로젝트 생성

유저가 입력:

프로젝트 이름
설명
목표
기술 스택
2. AI가 Phase + Milestone 생성

이 입력을 바탕으로

4~6개의 Phase
각 Phase당 몇 개의 Milestone
을 만든다.
3. 유저가 개발하고 push

코드를 계속 올린다.

4. 매 push마다 Milestone 검증

AI가 바뀐 코드와 흔적을 보고:

어떤 마일스톤이 진행 중인지
어떤 마일스톤이 달성됐는지
판정한다.
5. Phase 상태 갱신

하위 마일스톤이 충분히 달성되면
그 Phase를 완료 상태로 본다.

즉, Phase는 직접 검증하지 않고, Milestone을 통해 간접 검증한다.

관계를 한 문장으로 요약하면
Phase

“프로젝트의 성장 단계”

Milestone

“그 성장 단계 안에서 push로 증명 가능한 상태”

즉,

Phase는 큰 목표, Milestone은 그것을 판정하는 근거 상태

다.
"""
이렇게 하면 좀 더 내용도 많고 나타낼 수 있는 방법 도 다양해서 보기 괜찮을듯

추가로
프로젝트에서 퀘스트랑 마일스톤은 다른것임
마일스톤은 페이즈 달성을 향한 스텝이라 치면 퀘스트는 마일스톤 혹은 페이즈 진행중 나중에 유지보수가 힘들거나 좀 더 깔끔하고 효율적인 구조로 만들 수 있도록 유도하는 느낌

퀘스트로직은
AI가 퀘스트 생성 -> 사용자가 수락/거절 -> 퀘스트 진행 후 푸시 -> 분석시 퀘스트 완료인지 확인 후 완료면 자동 달성임
따라서 퀘스트 관련된 기능을 몇가지 추가해야할 거같으며, 퀘스트는 카테고리가 없음 아니면 퀘스트에 마스터 대시보드 내 성장데이터 분석 차트(6각차트)에 관련되게 퀘스트 생성을 유도하고 그것에 맞게 카테고리화 ㄱㄴ
+ 퀘스트 수동 완료는 불가능 단순 퀘스트 수락/거절 밖에 없음 하지만 만료일을 주어서 압박 ㄱㄴ

만약 위에 방식대로 로드맵을 채용할거면 네비게이션바에서 퀘스트추가 하고 퀘스트 관련 기능들은 여기로 옮기는게 좋을거 같음

마스터 대시보드 -> 프로젝트 마일스톤에서 프로젝트 로드맵으로 바꾸고 가장 앞단 마일스톤으로 보여주면 될듯 ㅇㅇ