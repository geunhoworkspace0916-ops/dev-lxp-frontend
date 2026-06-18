import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { Header } from '../components/Header';
import { projectsApi } from '../api/projects';
import type { ProjectSettingResponse } from '../api/types';
import { useActiveProjectStore } from '../store/useActiveProjectStore';
import { useProjectStore } from '../store/useProjectStore';
import styles from './ProjectSettingsPage.module.css';

export const ProjectSettingsPage: React.FC = () => {
    const navigate = useNavigate();
    const { projects, loaded, fetchProjects } = useProjectStore();
    const { activeProjectId, setActiveProjectId } = useActiveProjectStore();

    const [setting, setSetting] = useState<ProjectSettingResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!loaded) {
            void fetchProjects();
        }
    }, [fetchProjects, loaded]);

    useEffect(() => {
        if (!activeProjectId) {
            setSetting(null);
            setError('');
            return;
        }

        let cancelled = false;

        const loadSetting = async () => {
            setLoading(true);
            setError('');
            try {
                const response = await projectsApi.getSetting(activeProjectId);
                if (!cancelled) {
                    setSetting(response);
                }
            } catch {
                if (!cancelled) {
                    setSetting(null);
                    setError('프로젝트 설정 정보를 불러오지 못했습니다.');
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadSetting();

        return () => {
            cancelled = true;
        };
    }, [activeProjectId]);

    const activeProject = projects.find((project) => Number(project.id) === activeProjectId) ?? null;

    return (
        <DashboardLayout activeTab="projectsettings" context="global">
            <div className={styles.pageInner}>
                <Header
                    title="프로젝트 설정 조회"
                    subtitle="현재 연결된 GitHub 저장소와 추적 브랜치 상태를 확인합니다."
                    extraControls={
                        <>
                            <button className={styles.secondaryBtn} onClick={() => navigate(-1)}>
                                이전으로
                            </button>
                            <button className={styles.primaryBtn} onClick={() => navigate('/my-projects')}>
                                프로젝트 목록
                            </button>
                        </>
                    }
                />

                <section className={styles.panel}>
                    <div className={styles.sectionHeader}>
                        <div>
                            <h2 className={styles.sectionTitle}>조회 대상 선택</h2>
                            <p className={styles.sectionDesc}>
                                설정을 확인할 프로젝트를 선택하세요.
                            </p>
                        </div>
                    </div>

                    {projects.length === 0 ? (
                        <div className={styles.emptyState}>
                            <p>표시할 프로젝트가 없습니다.</p>
                            <button className={styles.primaryBtn} onClick={() => navigate('/my-projects')}>
                                내 프로젝트로 이동
                            </button>
                        </div>
                    ) : (
                        <div className={styles.projectGrid}>
                            {projects.map((project) => (
                                <button
                                    key={project.id}
                                    type="button"
                                    className={`${styles.projectCard} ${Number(project.id) === activeProjectId ? styles.projectCardActive : ''}`}
                                    onClick={() => setActiveProjectId(Number(project.id))}
                                >
                                    <div className={styles.projectCardTop}>
                                        <strong>{project.name}</strong>
                                        <span className={styles.projectType}>{project.type}</span>
                                    </div>
                                    <p>{project.description || '설명이 없습니다.'}</p>
                                    <span className={styles.projectMeta}>
                                        {project.githubRepo || '저장소 정보 없음'}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </section>

                <section className={styles.panel}>
                    <div className={styles.sectionHeader}>
                        <div>
                            <h2 className={styles.sectionTitle}>설정 정보</h2>
                            <p className={styles.sectionDesc}>
                                {activeProject ? `${activeProject.name}의 백엔드 설정 값입니다.` : '프로젝트를 선택하면 설정 정보가 표시됩니다.'}
                            </p>
                        </div>
                        {activeProjectId && (
                            <button className={styles.secondaryBtn} onClick={() => navigate('/dashboard')}>
                                대시보드로 이동
                            </button>
                        )}
                    </div>

                    {!activeProjectId ? (
                        <p className={styles.stateMessage}>먼저 프로젝트를 선택해 주세요.</p>
                    ) : loading ? (
                        <p className={styles.stateMessage}>설정 정보를 불러오는 중입니다.</p>
                    ) : error ? (
                        <p className={styles.stateMessage}>{error}</p>
                    ) : setting ? (
                        <div className={styles.infoGrid}>
                            <div className={styles.infoCard}>
                                <span className={styles.infoLabel}>프로젝트 ID</span>
                                <strong>{setting.projectId}</strong>
                            </div>
                            <div className={styles.infoCard}>
                                <span className={styles.infoLabel}>프로젝트 상태</span>
                                <strong>{setting.projectStatus}</strong>
                            </div>
                            <div className={styles.infoCardWide}>
                                <span className={styles.infoLabel}>연결 저장소</span>
                                <strong>{setting.repositoryFullName}</strong>
                            </div>
                            <div className={styles.infoCard}>
                                <span className={styles.infoLabel}>추적 브랜치</span>
                                <strong>{setting.trackedBranch}</strong>
                            </div>
                            <div className={styles.infoCard}>
                                <span className={styles.infoLabel}>Repository ID</span>
                                <strong>{setting.installationRepositoryId}</strong>
                            </div>
                            <div className={styles.infoCardWide}>
                                <span className={styles.infoLabel}>GitHub App Installation ID</span>
                                <strong>{setting.gitHubAppInstallationId}</strong>
                            </div>
                        </div>
                    ) : (
                        <p className={styles.stateMessage}>표시할 설정 정보가 없습니다.</p>
                    )}
                </section>
            </div>
        </DashboardLayout>
    );
};
