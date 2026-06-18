# Dev LXP

개발자 맞춤형 학습 경험 플랫폼 **Dev LXP**의 프론트엔드 포트폴리오 정리본입니다.

본 프로젝트는 예비 개발자의 올바른 코딩 습관 형성과 지속적인 학습 몰입을 지원하기 위한 데이터 기반 학습 경험 플랫폼(LMS/LXP)입니다. 사용자는 GitHub 기반 프로젝트 활동을 바탕으로 AI 분석 리포트, 로드맵, 퀘스트, 랭킹, 질문 게시판 등의 기능을 통해 자신의 개발 학습 과정을 확인할 수 있습니다.

> 이 저장소는 산학협력 팀 프로젝트 전체 코드 중, 제가 담당한 **프론트엔드 화면 구현 · 랜딩페이지 구현 · 서비스 기획 · QA** 경험을 포트폴리오 목적으로 정리한 저장소입니다. (백엔드 코드 및 운영 환경 설정은 포함하지 않습니다.)

## Service

- 배포 링크: https://dev-xp-fe.vercel.app

## My Role

- 랜딩페이지 구현
- 사용자 화면 구현
- 서비스 기획 참여
- 테스트 및 QA
- Notion 기반 회의 내용 및 테스트 결과 정리

## Tech Stack

**Frontend**
- React, TypeScript, Vite, CSS Modules

**Routing / State**
- React Router, Zustand

**Interaction**
- GSAP, Scroll Interaction, Responsive Web UI

**Collaboration / QA**
- GitHub, Notion, 사용자 플로우 테스트, 화면 QA, 반응형 검증

## Main Contributions

### Landing Page
- 서비스의 핵심 가치와 주요 기능을 소개하는 랜딩페이지 구현
- GSAP 기반 스크롤 인터랙션 적용
- 데스크톱·모바일 환경을 고려한 반응형 레이아웃 구성

### User Pages
- 로그인, 온보딩, 프로젝트 관리, 대시보드 등 주요 사용자 화면 구현 참여
- 기존 React 컴포넌트 구조에 맞춰 UI 구성
- 사용자 플로우에 맞는 화면 이동과 상태 반영 흐름 검증

### Service Planning
- 예비 개발자의 학습 흐름을 고려한 사용자 시나리오 논의
- 온보딩, 프로젝트 생성, 대시보드, AI 리포트 등 주요 기능의 화면 구성 논의 참여

### QA
- 주요 사용자 플로우 기준 기능 테스트 수행
- 화면 깨짐, 버튼 동작, 페이지 이동, 반응형 레이아웃 점검
- 시크릿 모드에서 쿠키 저장 제한으로 GitHub 로그인 연동이 실패하는 문제를 발견하고 공유

## Getting Started

```bash
npm install
npm run dev
```

환경 변수는 `.env`에 백엔드 API 주소를 설정합니다.

```bash
VITE_API_BASE_URL=<backend-api-url>
```

## Notes

- 본 저장소는 포트폴리오 공개를 목적으로 정리한 **프론트엔드 중심** 저장소입니다.
- 원본 팀 프로젝트의 백엔드 코드, 운영 환경변수, 배포 설정 등은 포함하지 않습니다.
