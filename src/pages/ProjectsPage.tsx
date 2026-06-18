import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { Header } from '../components/Header';
import { ProjectCreationModal } from '../components/ProjectCreationModal';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import { ProjectInviteModal } from '../components/ProjectInviteModal';
import { useProjectStore } from '../store/useProjectStore';
import { useActiveProjectStore } from '../store/useActiveProjectStore';
import { questionsApi } from '../api/questions';
import type { ProjectCreateRequest, QuestionSummaryResponse } from '../api/types';
import styles from './ProjectsPage.module.css';

export const ProjectsPage: React.FC = () => {
    const navigate = useNavigate();
    const { projects, fetchProjects, createProject, removeProject } = useProjectStore();
    const setActiveProjectId = useActiveProjectStore((s) => s.setActiveProjectId);

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
    const [inviteTarget, setInviteTarget] = useState<{ id: number; name: string } | null>(null);
    const [miniBoard, setMiniBoard] = useState<QuestionSummaryResponse[]>([]);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        void fetchProjects();
        (async () => {
            try {
                const page = await questionsApi.list({ page: 1, size: 3 });
                setMiniBoard(page.content);
            } catch {
                setMiniBoard([]);
            }
        })();
    }, [fetchProjects]);

    const handleCreateProject = async (req: ProjectCreateRequest) => {
        await createProject(req);
        setIsCreateModalOpen(false);
    };

    const handleDeleteClick = (e: React.MouseEvent, id: string, name: string) => {
        e.stopPropagation();
        setDeleteTarget({ id, name });
    };

    const handleInviteClick = (e: React.MouseEvent, id: string, name: string) => {
        e.stopPropagation();
        setInviteTarget({ id: Number(id), name });
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        try {
            await removeProject(deleteTarget.id);
            setDeleteTarget(null);
        } catch (error) {
            console.error('Failed to delete project:', error);
            alert('프로젝트 삭제 중 오류가 발생했습니다.');
        } finally {
            setIsDeleting(false);
        }
    };

    const openProject = (id: string) => {
        setActiveProjectId(Number(id));
        navigate('/dashboard');
    };

    return (
        <DashboardLayout activeTab="projects" context="global">
            <div className={styles.lobbyInner}>
                <Header
                    title="메인 로비 🏛️"
                    subtitle="진행 중인 프로젝트를 관리하고, 다른 개발자들과 교류해 보세요."
                    extraControls={
                        <button className={styles.addBtnHeader} onClick={() => setIsCreateModalOpen(true)}>
                            + 새 프로젝트
                        </button>
                    }
                />

                <div className={styles.lobbyContent}>

                    <section className={styles.projectsSection}>
                        <h2 className={styles.sectionTitle}>내 프로젝트 (My Projects)</h2>

                        {projects.length > 0 ? (
                            <div className={styles.projectGrid}>
                                {projects.map((p) => (
                                    <div
                                        key={p.id}
                                        className={`${styles.projectCard} animate-fade-in`}
                                        onClick={() => openProject(p.id)}
                                    >
                                        <div className={styles.projectCardHeader}>
                                            <h3 className={styles.projectName}>
                                                <span className={`${styles.projectTypeBadge} ${p.type === 'team' ? styles.teamBadge : styles.personalBadge}`}>
                                                    {p.type === 'team' ? '👥 팀' : '👤 개인'}
                                                </span>
                                                {p.name}
                                            </h3>
                                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                <button 
                                                    className={styles.deleteBtn}
                                                    style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', borderColor: 'rgba(59, 130, 246, 0.2)', color: '#3b82f6' }}
                                                    onClick={(e) => handleInviteClick(e, p.id, p.name)}
                                                    aria-label="팀원 초대"
                                                >
                                                    <span className={styles.deleteIcon} style={{ fontSize: '15px' }}>➕</span>
                                                </button>
                                                <button 
                                                    className={styles.deleteBtn}
                                                    onClick={(e) => handleDeleteClick(e, p.id, p.name)}
                                                    aria-label="프로젝트 삭제"
                                                >
                                                    <span className={styles.deleteIcon}>🗑️</span>
                                                </button>
                                            </div>
                                        </div>
                                        <p className={styles.projectDesc}>{p.description}</p>
                                        <div className={styles.projectInfo}>
                                            <span>📅 {p.startDate} ~ {p.endDate}</span>
                                        </div>
                                        <div className={styles.projectStacks}>
                                            {p.stacks.slice(0, 3).map((s) => (
                                                <span key={s} className={styles.stackTag}>{s.toUpperCase()}</span>
                                            ))}
                                            {p.stacks.length > 3 && <span className={styles.stackTag}>+{p.stacks.length - 3}</span>}
                                        </div>
                                    </div>
                                ))}

                                <div className={styles.addProjectCard} onClick={() => setIsCreateModalOpen(true)}>
                                    <div className={styles.addIcon}>+</div>
                                    <div className={styles.addText}>새 프로젝트 추가</div>
                                </div>
                            </div>
                        ) : (
                            <div className={styles.emptyState}>
                                <div className={styles.emptyIcon}>📂</div>
                                <h3>진행 중인 프로젝트가 없습니다.</h3>
                                <p>새로운 프로젝트를 생성하고 여정을 시작하세요!</p>
                                <button className={styles.emptyPulseBtn} onClick={() => setIsCreateModalOpen(true)}>
                                    + 새 프로젝트 생성
                                </button>
                            </div>
                        )}
                    </section>

                    <section className={styles.boardSectionFull}>
                        <div className={styles.sectionHeaderRow}>
                            <h2 className={styles.sectionTitle}>질문 게시판 💬</h2>
                            <button className={styles.moreBtn} onClick={() => navigate('/question-board')}>더보기 &gt;</button>
                        </div>
                        <div className={styles.boardList}>
                            {miniBoard.map((q) => (
                                <div key={q.id} className={styles.boardItem} onClick={() => navigate(`/question-board/${q.id}`)}>
                                    <span className={styles.qTitle}>Q. {q.title}</span>
                                    <div className={styles.qMeta}>
                                        <span className={styles.qAuthor}>by {q.author}</span>
                                        <span className={styles.qReplies}>답변 {q.replies}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                </div>
            </div>

            {isCreateModalOpen && (
                <ProjectCreationModal
                    onClose={() => setIsCreateModalOpen(false)}
                    onCreate={handleCreateProject}
                />
            )}

            {deleteTarget && (
                <DeleteConfirmModal
                    projectName={deleteTarget.name}
                    onClose={() => setDeleteTarget(null)}
                    onConfirm={handleConfirmDelete}
                    isSubmitting={isDeleting}
                />
            )}

            {inviteTarget && (
                <ProjectInviteModal
                    projectId={inviteTarget.id}
                    projectName={inviteTarget.name}
                    onClose={() => setInviteTarget(null)}
                />
            )}
        </DashboardLayout>
    );
};
