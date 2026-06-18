import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MdCatalog, MdPreview } from 'md-editor-rt';
import 'md-editor-rt/lib/preview.css';
import { DashboardLayout } from '../components/DashboardLayout';
import { useTheme } from '../hooks/useTheme';
import { questionsApi } from '../api/questions';
import type { QuestionDetailResponse } from '../api/types';
import { useUserStore } from '../store/useUserStore';
import styles from './QuestionDetailPage.module.css';

function formatDate(value: string): string {
    if (!value) return '';
    return value.length >= 10 ? value.slice(0, 10) : value;
}

export const QuestionDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { theme } = useTheme();
    const nickname = useUserStore((state) => state.nickname);

    const [questionData, setQuestionData] = useState<QuestionDetailResponse | null>(null);
    const [answerContent, setAnswerContent] = useState('');
    const [loading, setLoading] = useState(true);
    const [submittingAnswer, setSubmittingAnswer] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const questionId = Number(id);

    const loadQuestion = async () => {
        if (!Number.isFinite(questionId)) {
            setQuestionData(null);
            setLoading(false);
            return;
        }

        setLoading(true);
        try {
            const response = await questionsApi.get(questionId);
            setQuestionData(response);
        } catch {
            setQuestionData(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadQuestion();
    }, [questionId]);

    const submitAnswer = async () => {
        if (!questionData) return;
        if (!answerContent.trim()) {
            alert('답변 내용을 입력해 주세요.');
            return;
        }

        setSubmittingAnswer(true);
        try {
            await questionsApi.addAnswer(questionData.id, { content: answerContent.trim() });
            setAnswerContent('');
            await loadQuestion();
        } finally {
            setSubmittingAnswer(false);
        }
    };

    const handleDelete = async () => {
        if (!questionData) return;
        if (!window.confirm('이 질문을 삭제할까요?')) return;

        setDeleting(true);
        try {
            await questionsApi.delete(questionData.id);
            navigate('/question-board');
        } finally {
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <DashboardLayout activeTab="questionboard" context="global">
                <div className={styles.detailPageInner}>
                    <p className={styles.stateMessage}>질문을 불러오는 중입니다.</p>
                </div>
            </DashboardLayout>
        );
    }

    if (!questionData) {
        return (
            <DashboardLayout activeTab="questionboard" context="global">
                <div className={styles.detailPageInner}>
                    <p className={styles.stateMessage}>질문을 찾을 수 없습니다.</p>
                </div>
            </DashboardLayout>
        );
    }

    const previewId = `preview-question-${questionData.id}`;
    const isAuthor = Boolean(nickname) && questionData.author === nickname;

    return (
        <DashboardLayout activeTab="questionboard" context="global">
            <div className={styles.detailPageInner}>
                <nav className={styles.topNav}>
                    <button className={styles.backBtn} onClick={() => navigate('/question-board')}>
                        목록으로 돌아가기
                    </button>
                    {isAuthor && (
                        <div className={styles.topActions}>
                            <button
                                type="button"
                                className={styles.secondaryAction}
                                onClick={() => navigate(`/question-board/${questionData.id}/edit`)}
                            >
                                수정
                            </button>
                            <button
                                type="button"
                                className={styles.dangerAction}
                                onClick={() => void handleDelete()}
                                disabled={deleting}
                            >
                                {deleting ? '삭제 중...' : '삭제'}
                            </button>
                        </div>
                    )}
                </nav>

                <div className={styles.questionHeader}>
                    <div className={styles.headerTopRow}>
                        <h1 className={styles.title}>{questionData.title}</h1>
                        {isAuthor && <span className={styles.authorBadge}>내가 작성한 글</span>}
                    </div>
                    <div className={styles.tags}>
                        {(questionData.tags ?? []).map((tag) => (
                            <span key={tag} className={styles.tag}>
                                {tag}
                            </span>
                        ))}
                    </div>
                    <div className={styles.metaInfo}>
                        <div className={styles.authorBox}>
                            <div className={styles.avatar}>{(questionData.author || '?')[0].toUpperCase()}</div>
                            <span>{questionData.author}</span>
                        </div>
                        <span>{formatDate(questionData.createdAt)}</span>
                        <span>조회 {questionData.views}</span>
                    </div>
                </div>

                <div className={styles.mainLayout}>
                    <div className={styles.contentBody}>
                        <MdPreview
                            editorId={previewId}
                            modelValue={questionData.content}
                            theme={theme}
                        />
                    </div>

                    <aside className={styles.sidebar}>
                        <div className={styles.stickySidebar}>
                            <div className={styles.sidebarCard}>
                                <div className={styles.sidebarTitle}>목차</div>
                                <MdCatalog
                                    editorId={previewId}
                                    scrollElement={typeof window !== 'undefined' ? document.documentElement : undefined}
                                />
                            </div>
                        </div>
                    </aside>
                </div>

                <div className={styles.answersSection}>
                    <h3 className={styles.answersHeader}>
                        답변 <span className={styles.answerCount}>{questionData.answers.length}</span>
                    </h3>
                    {questionData.answers.length > 0 ? (
                        questionData.answers.map((answer) => (
                            <div key={answer.id} className={styles.answerItem}>
                                <div className={styles.answerMeta}>
                                    <div className={styles.answerAuthor}>
                                        <div className={styles.avatar}>{(answer.author || '?')[0].toUpperCase()}</div>
                                        <strong>{answer.author}</strong>
                                        {answer.best && <span className={styles.bestBadge}>Best</span>}
                                    </div>
                                    <span>{formatDate(answer.createdAt)}</span>
                                </div>
                                <MdPreview
                                    editorId={`ans-${answer.id}`}
                                    modelValue={answer.content}
                                    theme={theme}
                                />
                            </div>
                        ))
                    ) : (
                        <div className={styles.emptyAnswers}>
                            아직 등록된 답변이 없습니다. 첫 번째 답변을 남겨 보세요.
                        </div>
                    )}

                    <div className={styles.answerComposer}>
                        <textarea
                            value={answerContent}
                            onChange={(event) => setAnswerContent(event.target.value)}
                            placeholder="답변 내용을 입력하세요. 마크다운 문법을 사용할 수 있습니다."
                            className={styles.answerTextarea}
                        />
                        <div className={styles.answerActions}>
                            <button
                                type="button"
                                className={styles.primaryAction}
                                onClick={() => void submitAnswer()}
                                disabled={submittingAnswer}
                            >
                                {submittingAnswer ? '등록 중...' : '답변 등록'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};
