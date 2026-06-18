import { create } from 'zustand';
import { userApi } from '../api/user';
import type { UpdateUserInfoResponse } from '../api/types';

const PROFILE_STORAGE_KEY = 'userProfileDetails';

interface PersistedProfileDetails {
    bio: string;
    goal: string;
    position: string;
    techStacks: string[];
    profileImageUrl: string;
}

function loadPersistedProfileDetails(): PersistedProfileDetails {
    try {
        const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
        if (!raw) {
            return {
                bio: '',
                goal: '',
                position: '',
                techStacks: [],
                profileImageUrl: '',
            };
        }

        const parsed = JSON.parse(raw) as Partial<PersistedProfileDetails>;
        return {
            bio: typeof parsed.bio === 'string' ? parsed.bio : '',
            goal: typeof parsed.goal === 'string' ? parsed.goal : '',
            position: typeof parsed.position === 'string' ? parsed.position : '',
            techStacks: Array.isArray(parsed.techStacks) ? parsed.techStacks.filter((item): item is string => typeof item === 'string') : [],
            profileImageUrl: typeof parsed.profileImageUrl === 'string' ? parsed.profileImageUrl : '',
        };
    } catch {
        return {
            bio: '',
            goal: '',
            position: '',
            techStacks: [],
            profileImageUrl: '',
        };
    }
}

function persistProfileDetails(details: PersistedProfileDetails) {
    try {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(details));
    } catch {
        // ignore
    }
}

function clearPersistedProfileDetails() {
    try {
        localStorage.removeItem(PROFILE_STORAGE_KEY);
    } catch {
        // ignore
    }
}

const persistedProfile = loadPersistedProfileDetails();

interface UserState {
    nickname: string;
    level: number;
    xp: number;
    maxXp: number;
    topPercentage: number;
    totalExp: number;
    bio: string;
    goal: string;
    position: string;
    techStacks: string[];
    profileImageUrl: string;
    loaded: boolean;

    fetchMe: (options?: any) => Promise<void>;
    applyProfileUpdate: (response: UpdateUserInfoResponse) => void;
    setProfileImageUrl: (url: string) => void;
    addXp: (amount: number) => { leveledUp: boolean };
    reset: () => void;
}

const initialState = {
    nickname: '',
    level: 0,
    xp: 0,
    maxXp: 0,
    topPercentage: 0,
    totalExp: 0,
    bio: persistedProfile.bio,
    goal: persistedProfile.goal,
    position: persistedProfile.position,
    techStacks: persistedProfile.techStacks,
    profileImageUrl: persistedProfile.profileImageUrl,
    loaded: false,
};

export const useUserStore = create<UserState>((set, get) => ({
    ...initialState,

    fetchMe: async (options?: any) => {
        try {
            const response = await userApi.getMyInfo(options);
            set((state) => ({
                ...state,
                nickname: response.nickname || state.nickname,
                level: response.level,
                xp: response.xp,
                maxXp: response.maxXp,
                topPercentage: response.topPercentage,
                totalExp: response.totalExp,
                loaded: true,
            }));
        } catch (error) {
            console.error('User info fetch failed:', error);
            set({ loaded: true });
        }
    },

    applyProfileUpdate: (response) => {
        set((state) => {
            const nextProfile = {
                bio: response.bio || '',
                goal: response.goal || '',
                position: response.position || '',
                techStacks: response.techStacks || [],
                profileImageUrl: state.profileImageUrl,
            };

            persistProfileDetails(nextProfile);

            return {
                ...state,
                nickname: response.serviceNickname || state.nickname,
                bio: nextProfile.bio,
                goal: nextProfile.goal,
                position: nextProfile.position,
                techStacks: nextProfile.techStacks,
            };
        });
    },

    setProfileImageUrl: (url) => {
        set((state) => {
            persistProfileDetails({
                bio: state.bio,
                goal: state.goal,
                position: state.position,
                techStacks: state.techStacks,
                profileImageUrl: url,
            });

            return { profileImageUrl: url };
        });
    },

    addXp: (amount) => {
        const state = get();
        let newXp = state.xp + amount;
        let newLevel = state.level;
        let newMaxXp = state.maxXp;
        let leveledUp = false;

        if (newMaxXp > 0 && newXp >= newMaxXp) {
            newXp -= newMaxXp;
            newLevel += 1;
            newMaxXp = Math.floor(newMaxXp * 1.15);
            leveledUp = true;
        }

        set({ xp: newXp, level: newLevel, maxXp: newMaxXp });
        return { leveledUp };
    },

    reset: () => {
        clearPersistedProfileDetails();
        set({
            ...initialState,
            bio: '',
            goal: '',
            position: '',
            techStacks: [],
            profileImageUrl: '',
        });
    },
}));
