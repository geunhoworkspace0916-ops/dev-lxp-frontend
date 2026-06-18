import React from 'react';
import styles from './DeleteConfirmModal.module.css';

interface DeleteConfirmModalProps {
    projectName: string;
    onClose: () => void;
    onConfirm: () => void;
    isSubmitting?: boolean;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
    projectName,
    onClose,
    onConfirm,
    isSubmitting = false
}) => {
    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.iconWrapper}>
                    <span className={styles.warningIcon}>🗑️</span>
                </div>
                
                <h2 className={styles.title}>프로젝트 삭제 확인</h2>
                
                <div className={styles.projectInfo}>
                    <span className={styles.projectName}>{projectName}</span>
                </div>

                <div className={styles.warningList}>
                    <div className={styles.warningItem}>
                        <span className={styles.dot}>•</span>
                        <p>이 프로젝트는 목록에서 <strong>영구적으로 제거</strong>됩니다.</p>
                    </div>
                    <div className={styles.warningItem}>
                        <span className={styles.dot}>•</span>
                        <p>진행 중인 <strong>퀘스트와 로드맵 데이터</strong>에 더 이상 접근할 수 없습니다.</p>
                    </div>
                    <div className={styles.warningItem}>
                        <span className={styles.dot}>•</span>
                        <p>데이터는 서버에 안전하게 보관되지만(Soft-delete), <strong>사용자 화면에서는 복구가 불가능</strong>합니다.</p>
                    </div>
                </div>

                <p className={styles.finalCheck}>정말로 삭제를 진행하시겠습니까?</p>

                <div className={styles.footer}>
                    <button className={styles.cancelBtn} onClick={onClose} disabled={isSubmitting}>
                        취소
                    </button>
                    <button 
                        className={styles.deleteBtn} 
                        onClick={onConfirm} 
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? '삭제 중...' : '프로젝트 삭제 실행'}
                    </button>
                </div>
            </div>
        </div>
    );
};
