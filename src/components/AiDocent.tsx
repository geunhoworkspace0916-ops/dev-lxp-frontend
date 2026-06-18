import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './AiDocent.module.css';

interface Message {
    id: number;
    sender: 'ai' | 'user';
    text: string;
}

export const AiDocent: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { id: 1, sender: 'ai', text: '안녕하세요! 당신의 학습을 돕는 AI 도슨트입니다. 🎓' },
        { id: 2, sender: 'ai', text: '강의 내용 중 궁금한 점이 있으신가요? 무엇이든 물어보세요!' }
    ]);
    const [inputValue, setInputValue] = useState('');

    const handleSend = () => {
        if (!inputValue.trim()) return;
        
        const userMsg: Message = { id: Date.now(), sender: 'user', text: inputValue };
        setMessages(prev => [...prev, userMsg]);
        setInputValue('');

        // Fake AI response
        setTimeout(() => {
            const aiMsg: Message = { 
                id: Date.now() + 1, 
                sender: 'ai', 
                text: '현재 강의 내용을 분석 중입니다... 잠시만 기다려주세요. (데모 답변: 해당 부분은 정보보안의 3요소인 기밀성, 무결성, 가용성에 대한 설명입니다.)' 
            };
            setMessages(prev => [...prev, aiMsg]);
        }, 1000);
    };

    return (
        <div className={styles.docentWrapper}>
            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        className={styles.chatPanel}
                    >
                        <div className={styles.chatHeader}>
                            <div className={styles.aiAvatar}>
                                <div className={styles.pulse}></div>
                                🤖
                            </div>
                            <div className={styles.headerInfo}>
                                <h4>AI 학습 도슨트</h4>
                                <span>현재 강의 어시스턴트 활성화 중</span>
                            </div>
                            <button className={styles.closePanel} onClick={() => setIsOpen(false)}>×</button>
                        </div>

                        <div className={styles.messageList}>
                            {messages.map(msg => (
                                <div key={msg.id} className={`${styles.messageItem} ${msg.sender === 'ai' ? styles.aiMsg : styles.userMsg}`}>
                                    <div className={styles.bubble}>{msg.text}</div>
                                </div>
                            ))}
                        </div>

                        <div className={styles.quickActions}>
                            <button onClick={() => setInputValue('강의 내용 3줄 요약해줘')}>📝 요약</button>
                            <button onClick={() => setInputValue('핵심 키워드 알려줘')}>🔑 키워드</button>
                            <button onClick={() => setInputValue('관련 참고 자료 찾아줘')}>📚 참고자료</button>
                        </div>

                        <div className={styles.inputArea}>
                            <input 
                                type="text" 
                                placeholder="질문을 입력하세요..." 
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            />
                            <button className={styles.sendBtn} onClick={handleSend}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className={styles.floatingBtn}
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className={styles.glowEffect}></div>
                <span className={styles.btnIcon}>🤖</span>
                {!isOpen && <span className={styles.btnLabel}>AI 도슨트</span>}
            </motion.button>
        </div>
    );
};
