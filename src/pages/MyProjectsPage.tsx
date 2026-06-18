import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { Header } from '../components/Header';
import { ProjectCreationModal } from '../components/ProjectCreationModal';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import { ProjectInviteModal } from '../components/ProjectInviteModal';
import { useProjectStore } from '../store/useProjectStore';
import { useActiveProjectStore } from '../store/useActiveProjectStore';
import type { ProjectCreateRequest } from '../api/types';
import styles from './ProjectsPage.module.css';

export const MyProjectsPage: React.FC = () => {
    const navigate = useNavigate();
    const { projects, fetchProjects, createProject, removeProject } = useProjectStore();
    const setActiveProjectId = useActiveProjectStore((s) => s.setActiveProjectId);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
    const [inviteTarget, setInviteTarget] = useState<{ id: number; name: string } | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        void fetchProjects();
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
        <DashboardLayout activeTab="myprojects" context="global">
            <div className={styles.lobbyInner}>
                <Header
                    title="내 프로젝트 📂"
                    subtitle="생성했거나 참여 중인 모든 프로젝트를 조회하고 관리하세요."
                    extraControls={
                        <button className={styles.addBtnHeader} onClick={() => setIsCreateModalOpen(true)}>
                            + 새 프로젝트
                        </button>
                    }
                />

                <div className={styles.lobbyContent}>
                    <section className={styles.projectsSection} style={{ borderRight: 'none', paddingRight: 0 }}>
                        <h2 className={styles.sectionTitle}>전체 프로젝트 목록</h2>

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

                                {/* 새 프로젝트 추가 카드 */}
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
