import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout';
import { Header } from '../components/Header';
import { questionsApi } from '../api/questions';
import type { QuestionSummaryResponse } from '../api/types';
import styles from './QuestionBoardPage.module.css';

type QuestionScope = 'all' | 'mine';

function formatDate(value: string): string {
    if (!value) return '';
    return value.length >= 10 ? value.slice(0, 10) : value;
}

export const QuestionBoardPage: React.FC = () => {
    const navigate = useNavigate();
    const [questions, setQuestions] = useState<QuestionSummaryResponse[]>([]);
    const [scope, setScope] = useState<QuestionScope>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalQuestions, setTotalQuestions] = useState(0);

    useEffect(() => {
        let cancelled = false;

        const loadQuestions = async () => {
            setLoading(true);
            try {
                if (scope === 'mine') {
                    const list = await questionsApi.listMy();

                    if (!cancelled) {
                        setQuestions(list);
                        setTotalPages(1);
                        setTotalQuestions(list.length);
                    }
                    return;
                }

                const page = await questionsApi.list({ page: currentPage, size: 8 });

                if (!cancelled) {
                    setQuestions(page.content);
                    setTotalPages(Math.max(page.totalPages, 1));
                    setTotalQuestions(page.totalElements);
                }
            } catch {
                if (!cancelled) {
                    setQuestions([]);
                    setTotalPages(1);
                    setTotalQuestions(0);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadQuestions();

        return () => {
            cancelled = true;
        };
    }, [scope, currentPage]);

    const keyword = searchQuery.trim().toLowerCase();
    const filteredQuestions = keyword
        ? questions.filter((question) =>
            question.title.toLowerCase().includes(keyword) ||
            question.author.toLowerCase().includes(keyword) ||
            (question.tags ?? []).some((tag) => tag.toLowerCase().includes(keyword)),
        )
        : questions;

    return (
        <DashboardLayout activeTab="questionboard" context="global">
            <div className={styles.boardPageInner}>
                <Header
                    title="질문 게시판"
                    subtitle="막힌 지점을 빠르게 공유하고, 다른 사람의 관점까지 받아보세요."
                    extraControls={
                        <>
                            <button className={styles.backBtn} onClick={() => navigate(-1)}>
                                이전으로
                            </button>
                            <button
                                className={styles.newPostBtn}
                                onClick={() => navigate('/question-board/write')}
                            >
                                질문 작성
                            </button>
                        </>
                    }
                />

                <div className={styles.content}>
                    <div className={styles.toolbar}>
                        <div className={styles.scopeTabs}>
                            <button
                                type="button"
                                className={`${styles.scopeTab} ${scope === 'all' ? styles.scopeTabActive : ''}`}
                                onClick={() => {
                                    setScope('all');
                                    setCurrentPage(1);
                                }}
                            >
                                전체 글
                            </button>
                            <button
                                type="button"
                                className={`${styles.scopeTab} ${scope === 'mine' ? styles.scopeTabActive : ''}`}
                                onClick={() => {
                                    setScope('mine');
                                    setCurrentPage(1);
                                }}
                            >
                                내 글
                            </button>
                        </div>
                        <p className={styles.scopeSummary}>
                            {scope === 'mine'
                                ? '내가 작성한 질문만 표시합니다.'
                                : `전체 질문 ${totalQuestions}개를 페이지별로 표시합니다.`}
                        </p>
                    </div>

                    <div className={styles.searchBar}>
                        <span className={styles.searchIcon}>⌕</span>
                        <input
                            type="text"
                            placeholder="제목, 작성자, 태그로 검색"
                            className={styles.searchInput}
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                className={styles.searchClearBtn}
                                onClick={() => setSearchQuery('')}
                                title="검색어 지우기"
                            >
                                x
                            </button>
                        )}
                    </div>

                    {searchQuery.trim() && (
                        <p className={styles.searchResultCount}>
                            &quot;{searchQuery}&quot; 검색 결과 {filteredQuestions.length}건
                        </p>
                    )}

                    <div className={styles.postList}>
                        <div className={styles.listHeader}>
                            <span className={styles.colId}>No.</span>
                            <span className={styles.colTitle}>제목</span>
                            <span className={styles.colAuthor}>작성자</span>
                            <span className={styles.colDate}>작성일</span>
                            <span className={styles.colViews}>조회/답변</span>
                        </div>

                        {loading ? (
                            <p className={styles.stateMessage}>목록을 불러오는 중입니다.</p>
                        ) : (
                            <>
                                {filteredQuestions.map((question) => (
                                    <Link
                                        key={question.id}
                                        to={`/question-board/${question.id}`}
                                        className={`${styles.postLink} animate-fade-in`}
                                    >
                                        <div className={styles.postItem}>
                                            <span className={styles.colId}>{question.id}</span>
                                            <div className={styles.colTitle}>
                                                <span className={styles.postTitleText}>{question.title}</span>
                                                <div className={styles.tags}>
                                                    {(question.tags ?? []).map((tag) => (
                                                        <span key={tag} className={styles.tag}>
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                            <span className={styles.colAuthor}>{question.author}</span>
                                            <span className={styles.colDate}>{formatDate(question.createdAt)}</span>
                                            <span className={styles.colViews}>
                                                조회 {question.views} / 답변 {question.replies}
                                            </span>
                                        </div>
                                    </Link>
                                ))}

                                {filteredQuestions.length === 0 && (
                                    <p className={styles.stateMessage}>
                                        {searchQuery.trim()
                                            ? '검색 결과가 없습니다.'
                                            : scope === 'mine'
                                                ? '작성한 질문이 없습니다.'
                                                : '등록된 질문이 없습니다.'}
                                    </p>
                                )}
                            </>
                        )}
                    </div>

                    {scope === 'all' && totalPages > 1 && (
                        <div className={styles.pagination}>
                            <button
                                type="button"
                                className={styles.pageBtn}
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                            >
                                ← 이전
                            </button>
                            <span className={styles.pageInfo}>
                                {currentPage} / {totalPages} 페이지
                            </span>
                            <button
                                type="button"
                                className={styles.pageBtn}
                                disabled={currentPage >= totalPages}
                                onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                            >
                                다음 →
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};
