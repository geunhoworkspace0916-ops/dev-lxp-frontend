import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';

import { AppBootstrap } from './components/AppBootstrap';
import { ProtectedRoute } from './components/ProtectedRoute';
import { RequireGithubInstall } from './components/RequireGithubInstall';
import { RequireAnalysisReady } from './components/RequireAnalysisReady';
import { GlobalEffects } from './components/GlobalEffects';

/* Pages */
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { GithubAppInstallPage } from './pages/GithubAppInstallPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { ProfileSetupPage } from './pages/ProfileSetupPage';
import { MainDashboard } from './pages/MainDashboard';
import { AiReportPage } from './pages/AiReportPage';
import { SettingsPage } from './pages/SettingsPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { QuestionBoardPage } from './pages/QuestionBoardPage';
import { QuestionWritePage } from './pages/QuestionWritePage';
import { QuestionDetailPage } from './pages/QuestionDetailPage';
import { MyProjectsPage } from './pages/MyProjectsPage';
import { LearningLibraryPage } from './pages/LearningLibraryPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { QuestPage } from './pages/QuestPage';
import { RankingPage } from './pages/RankingPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProjectSettingsPage } from './pages/ProjectSettingsPage';

// 레이아웃 라우트: 인증 + GitHub App 설치 확인
// 이 그룹 내 라우트 간 이동 시 가드가 언마운트되지 않아 API 재호출 없음
const GithubProtectedLayout: React.FC = () => (
    <ProtectedRoute>
        <RequireGithubInstall>
            <GlobalEffects />
            <Outlet />
        </RequireGithubInstall>
    </ProtectedRoute>
);

// 레이아웃 라우트: 인증 + GitHub 설치 + 프로젝트 분석 완료 확인
// /dashboard, /roadmap, /quest, /report 간 이동 시 가드 상태가 유지되어 퀘스트가 즉시 로딩됨
const ProjectReadyLayout: React.FC = () => (
    <RequireAnalysisReady>
        <Outlet />
    </RequireAnalysisReady>
);

const App: React.FC = () => {
    return (
        <BrowserRouter>
            <AppBootstrap>
                <Routes>
                    {/* Public routes */}
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/signup" element={<SignUpPage />} />
                    {/* OAuth 콜백 랜딩 — reissue 자체 필요 하므로 auth 확인 후 내부에서 처리 */}
                    <Route path="/install-app" element={<GithubAppInstallPage />} />
                    {/* 인증만 필요, GitHub 설치 확인 건너뜀 */}
                    <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />
                    <Route path="/setup-profile" element={<ProtectedRoute><ProfileSetupPage /></ProtectedRoute>} />

                    {/* 인증 + GitHub 설치 필요한 모든 라우트 */}
                    <Route element={<GithubProtectedLayout />}>
                        {/* 프로젝트 비의존 페이지 */}
                        <Route path="/settings" element={<SettingsPage />} />
                        <Route path="/projects" element={<ProjectsPage />} />
                        <Route path="/my-projects" element={<MyProjectsPage />} />
                        <Route path="/question-board" element={<QuestionBoardPage />} />
                        <Route path="/question-board/write" element={<QuestionWritePage />} />
                        <Route path="/question-board/:id/edit" element={<QuestionWritePage />} />
                        <Route path="/question-board/:id" element={<QuestionDetailPage />} />
                        <Route path="/notifications" element={<NotificationsPage />} />
                        <Route path="/project-settings" element={<ProjectSettingsPage />} />
                        <Route path="/library" element={<LearningLibraryPage />} />
                        <Route path="/ranking" element={<RankingPage />} />

                        {/* 프로젝트 분석 완료 여부와 상관없이 접근 가능한 메인 페이지 */}
                        <Route path="/dashboard" element={<MainDashboard />} />

                        {/* 프로젝트 분석 완료도 필요한 페이지 — 이 그룹 내 이동 시 RequireAnalysisReady 유지 */}
                        <Route element={<ProjectReadyLayout />}>
                            <Route path="/report" element={<AiReportPage />} />
                            <Route path="/roadmap" element={<RoadmapPage />} />
                            <Route path="/quest" element={<QuestPage />} />
                        </Route>
                    </Route>

                    {/* Legacy redirect */}
                    <Route path="/curriculum" element={<Navigate to="/roadmap" replace />} />

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/my-projects" replace />} />
                </Routes>
            </AppBootstrap>
        </BrowserRouter>
    );
};

export default App;
