import React, { useState } from 'react';
import { MdEditor } from 'md-editor-rt';
import 'md-editor-rt/lib/style.css';
import { useTheme } from '../hooks/useTheme';
import { imageApi } from '../api/image';
import styles from './QuestionEditorModal.module.css';

interface QuestionEditorModalProps {
    onClose: () => void;
    onSubmit: (data: { title: string; content: string; tags: string[] }) => void;
}

export const QuestionEditorModal: React.FC<QuestionEditorModalProps> = ({ onClose, onSubmit }) => {
    const { theme } = useTheme();
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [tags, setTags] = useState('');
    const [hasConfirmed, setHasConfirmed] = useState(false);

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

    const handleSumbit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !content.trim()) return alert('제목과 내용을 입력해 주세요.');
        
        onSubmit({
            title,
            content,
            tags: tags.split(',').map(t => t.trim()).filter(Boolean)
        });
    };

    // 1단계: 안내 팝업
    if (!hasConfirmed) {
        return (
            <div className={styles.overlay} onClick={onClose}>
                <div className={`${styles.modalContainer} ${styles.guideModal}`} onClick={e => e.stopPropagation()}>
                    <header className={styles.header}>
                        <h2>커뮤니티 이용 안내 📢</h2>
                        <button className={styles.closeBtn} onClick={onClose}>&times;</button>
                    </header>
                    <div className={styles.scrollContent}>
                        <div className={styles.guideHero}>
                            <div className={styles.guideHeroIcon}>🛡️</div>
                            <h3>DevXP 커뮤니티는 함께 성장하는 공간입니다</h3>
                            <p>모두에게 유익한 정보를 나누기 위해 아래 사항을 꼭 확인해 주세요.</p>
                        </div>
                        
                        <div className={styles.guideGridLarge}>
                            <div className={styles.guideCard}>
                                <span className={styles.cardIcon}>🔍</span>
                                <h4>질문 전 먼저 검색해 보세요</h4>
                                <p>유사한 질문과 답변이 이미 등록되어 있을 수 있습니다. 검색을 통해 더 빠른 해답을 얻으세요.</p>
                            </div>
                            <div className={styles.guideCard}>
                                <span className={styles.cardIcon}>✨</span>
                                <h4>명확한 제목을 작성해 주세요</h4>
                                <p>질문 내용을 한눈에 파악할 수 있는 제목은 더 정확한 답변을 받는 데 도움이 됩니다.</p>
                            </div>
                            <div className={styles.guideCard}>
                                <span className={styles.cardIcon}>💻</span>
                                <h4>코드 블록을 적극 활용하세요</h4>
                                <p>전문 에디터의 코드 삽입 기능을 사용하여 정확한 문법 강조와 함께 코드를 공유해 주세요.</p>
                            </div>
                            <div className={styles.guideCard}>
                                <span className={styles.cardIcon}>🤝</span>
                                <h4>서로를 배려하고 존중해 주세요</h4>
                                <p>건전한 비판은 환영하지만, 비방이나 혐오 표현은 절대 금지됩니다.</p>
                            </div>
                        </div>
                    </div>
                    <footer className={styles.footer}>
                        <button className={styles.cancelBtn} onClick={onClose}>작성 취소</button>
                        <button className={styles.submitBtn} onClick={() => setHasConfirmed(true)}>확인했습니다</button>
                    </footer>
                </div>
            </div>
        );
    }

    // 2단계: 실제 에디터
    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modalContainer} onClick={e => e.stopPropagation()}>
                <header className={styles.header}>
                    <h2>새로운 질문 작성 💬</h2>
                    <button className={styles.closeBtn} onClick={onClose}>&times;</button>
                </header>

                <div className={styles.scrollContent}>
                    <div className={styles.form}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>제목</label>
                            <input 
                                type="text" 
                                className={styles.input} 
                                placeholder="무엇이 궁금하신가요?"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                autoFocus
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>태그 (쉼표로 구분)</label>
                            <input 
                                type="text" 
                                className={styles.input} 
                                placeholder="예: React, TypeScript, Error"
                                value={tags}
                                onChange={e => setTags(e.target.value)}
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>본문</label>
                            <div className={styles.editorWrapper}>
                                <MdEditor 
                                    modelValue={content} 
                                    onChange={setContent} 
                                    theme={theme}
                                    language="en-US"
                                    placeholder="질문 내용을 상세히 작성해 주세요..."
                                    className={styles.professionalEditor}
                                    onUploadImg={handleUploadImage}
                                    toolbars={[
                                        'bold',
                                        'underline',
                                        'italic',
                                        '-',
                                        'strikeThrough',
                                        'title',
                                        'sub',
                                        'sup',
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
                                        'catalog'
                                    ]}
                                    style={{ height: '550px' }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <footer className={styles.footer}>
                    <button className={styles.cancelBtn} onClick={onClose}>취소</button>
                    <button className={styles.submitBtn} onClick={handleSumbit}>질문 등록하기</button>
                </footer>
            </div>
        </div>
    );
};
