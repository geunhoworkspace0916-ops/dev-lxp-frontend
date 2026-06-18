import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MdEditor } from 'md-editor-rt';
import 'md-editor-rt/lib/style.css';
import { DashboardLayout } from '../components/DashboardLayout';
import { useTheme } from '../hooks/useTheme';
import { questionsApi } from '../api/questions';
import { imageApi } from '../api/image';
import { useUserStore } from '../store/useUserStore';
import styles from './QuestionWritePage.module.css';

export const QuestionWritePage: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const { theme } = useTheme();
    const nickname = useUserStore((state) => state.nickname);

    const questionId = Number(id);
    const isEditMode = Number.isFinite(questionId);

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [tags, setTags] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(isEditMode);
    const [forbidden, setForbidden] = useState(false);

    useEffect(() => {
        if (!isEditMode) return;

        let cancelled = false;

        const loadQuestion = async () => {
            setLoading(true);
            try {
                const response = await questionsApi.get(questionId);

                if (cancelled) {
                    return;
                }

                setTitle(response.title);
                setContent(response.content);
                setTags((response.tags ?? []).join(', '));
                setForbidden(Boolean(nickname) && response.author !== nickname);
            } catch {
                if (!cancelled) {
                    setForbidden(true);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadQuestion();

        return () => {
            cancelled = true;
        };
    }, [isEditMode, nickname, questionId]);

    const handleUploadImage = async (files: File[], callback: (urls: string[]) => void) => {
        try {
            const urls = await Promise.all(
                files.map(async (file) => {
                    const response = await imageApi.uploadTemp(file, 'POST');
                    return response.imageUrl;
                })
            );
            callback(urls);
        } catch (error) {
            console.error('이미지 업로드 실패:', error);
            alert('이미지 업로드에 실패했습니다.');
        }
    };

    const handleSubmit = async () => {
        if (!title.trim() || !content.trim()) {
            alert('제목과 내용을 입력해 주세요.');
            return;
        }

        const tagList = tags
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean);

        setSubmitting(true);
        try {
            if (isEditMode) {
                const response = await questionsApi.update(questionId, {
                    title: title.trim(),
                    content,
                    tags: tagList,
                });
                navigate(`/question-board/${response.id}`);
                return;
            }

            const response = await questionsApi.create({
                title: title.trim(),
                content,
                tags: tagList,
            });
            navigate(`/question-board/${response.id}`);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <DashboardLayout activeTab="questionboard" context="global">
                <div className={styles.writePageInner}>
                    <div className={styles.stateBox}>질문 정보를 불러오는 중입니다.</div>
                </div>
            </DashboardLayout>
        );
    }

    if (forbidden) {
        return (
            <DashboardLayout activeTab="questionboard" context="global">
                <div className={styles.writePageInner}>
                    <div className={styles.stateBox}>
                        이 질문을 수정할 권한이 없습니다.
                        <button
                            type="button"
                            className={styles.inlineAction}
                            onClick={() => navigate('/question-board')}
                        >
                            게시판으로 돌아가기
                        </button>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout activeTab="questionboard" context="global">
            <div className={styles.writePageInner}>
                <nav className={styles.topNav}>
                    <button className={styles.backBtn} onClick={() => navigate('/question-board')}>
                        질문 게시판으로 돌아가기
                    </button>
                </nav>

                <div className={styles.zenContainer}>
                    <div className={`${styles.titleArea} animate-fade-in stagger-1`}>
                        <div className={styles.pageMetaRow}>
                            <span className={styles.modeBadge}>{isEditMode ? '수정 모드' : '새 질문'}</span>
                            <span className={styles.modeHint}>
                                {isEditMode
                                    ? '질문 내용을 다듬고 다시 저장하세요.'
                                    : '핵심 문제와 재현 맥락을 함께 적으면 답변 품질이 좋아집니다.'}
                            </span>
                        </div>
                        <input
                            type="text"
                            className={styles.titleInput}
                            placeholder="질문 제목을 입력하세요"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            autoFocus
                        />
                        <div className={styles.tagsArea}>
                            <span className={styles.tagPrefix}>#</span>
                            <input
                                type="text"
                                className={styles.tagsInput}
                                placeholder="태그를 쉼표로 구분해 입력"
                                value={tags}
                                onChange={(event) => setTags(event.target.value)}
                            />
                        </div>
                    </div>

                    <div className={`${styles.editorWrapper} animate-fade-in stagger-2`}>
                        <MdEditor
                            modelValue={content}
                            onChange={setContent}
                            theme={theme}
                            language="en-US"
                            placeholder="문제 상황, 시도한 내용, 에러 메시지, 기대한 결과를 함께 적어 주세요."
                            style={{ height: '62vh' }}
                            onUploadImg={handleUploadImage}
                            toolbars={[
                                'bold',
                                'underline',
                                'italic',
                                '-',
                                'strikeThrough',
                                'title',
                                'quote',
                                'unorderedList',
                                'orderedList',
                                '-',
                                'codeRow',
                                'code',
                                'link',
                                'image',
                                'table',
                                'mermaid',
                                'katex',
                                '-',
                                'revoke',
                                'next',
                                '=',
                                'preview',
                                'catalog',
                            ]}
                        />
                    </div>

                    <div className={`${styles.writingTip} animate-fade-in stagger-3`}>
                        <span className={styles.tipIcon}>i</span>
                        <span>코드 블록과 실행 환경을 함께 적으면 재현 가능한 답변을 받기 쉽습니다.</span>
                    </div>

                    <div className={`${styles.bottomActions} animate-fade-in stagger-4`}>
                        <button className={styles.cancelAction} onClick={() => navigate('/question-board')}>
                            취소
                        </button>
                        <button
                            className={`${styles.submitAction} glass-card-shine`}
                            onClick={() => void handleSubmit()}
                            disabled={submitting}
                        >
                            {submitting
                                ? isEditMode ? '저장 중...' : '등록 중...'
                                : isEditMode ? '질문 수정 저장' : '질문 등록'}
                        </button>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};
