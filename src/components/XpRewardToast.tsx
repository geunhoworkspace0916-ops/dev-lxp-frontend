import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './XpRewardToast.module.css';

interface XpRewardToastProps {
    xp: number;
    show: boolean;
    onComplete: () => void;
}

export const XpRewardToast: React.FC<XpRewardToastProps> = ({ xp, show, onComplete }) => {
    useEffect(() => {
        if (show) {
            const timer = setTimeout(() => {
                onComplete();
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [show, onComplete]);

    return (
        <AnimatePresence>
            {show && (
                <motion.div 
                    className={styles.toast}
                    initial={{ opacity: 0, y: 50, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 1.1 }}
                >
                    <div className={styles.icon}>✨</div>
                    <div className={styles.content}>
                        <span className={styles.xpText}>+{xp} XP</span>
                        <span className={styles.message}>퀘스트 달성!</span>
                    </div>
                    <div className={styles.sparkleContainer}>
                        {[...Array(5)].map((_, i) => (
                            <motion.div 
                                key={i}
                                className={styles.sparkle}
                                animate={{ 
                                    scale: [0, 1, 0],
                                    x: [0, (i - 2) * 20],
                                    y: [0, -40]
                                }}
                                transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                            />
                        ))}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
