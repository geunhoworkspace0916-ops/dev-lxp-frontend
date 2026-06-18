import { create } from 'zustand';
import type { FriendInviteResponse } from '../api/types';
import { friendsApi } from '../api/friends';
import { projectsApi } from '../api/projects';

export interface Invite {
    id: number;
    from: string;
    projectName: string;
    status: 'pending' | 'accepted' | 'declined';
}

export interface Friend {
    id: number;
    name: string;
    status: 'online' | 'offline';
    lastSeen?: string;
}

interface SocialState {
    isDrawerOpen: boolean;
    invites: Invite[];
    friendReceivedInvites: FriendInviteResponse[];
    friendSentInvites: FriendInviteResponse[];
    friends: Friend[];
    loaded: boolean;

    toggleDrawer: () => void;
    setDrawerOpen: (open: boolean) => void;

    fetchFriends: () => Promise<void>;
    fetchInvites: () => Promise<void>;
    acceptInvite: (id: number) => Promise<void>;
    declineInvite: (id: number) => Promise<void>;
    acceptFriendInvite: (id: number) => Promise<void>;
    declineFriendInvite: (id: number) => Promise<void>;
    cancelFriendInvite: (id: number) => Promise<void>;
    addFriend: (friendId: number) => Promise<void>;
    removeFriend: (id: number) => Promise<void>;
    updateFriend: (id: number, name: string) => void;
}

export const useSocialStore = create<SocialState>((set, get) => ({
    isDrawerOpen: false,
    invites: [],
    friendReceivedInvites: [],
    friendSentInvites: [],
    friends: [],
    loaded: false,

    toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),
    setDrawerOpen: (open) => set({ isDrawerOpen: open }),

    fetchFriends: async () => {
        try {
            const list = await friendsApi.list({ silent: true });
            set({
                friends: list.map((friend) => ({
                    id: friend.id,
                    name: friend.serviceNickname,
                    status: (friend.status === 'online' ? 'online' : 'offline') as Friend['status'],
                    lastSeen: friend.lastSeen,
                })),
                loaded: true,
            });
        } catch {
            set({ friends: [], loaded: true });
        }
    },

    fetchInvites: async () => {
        try {
            const [projectInvites, friendInviteSummary] = await Promise.all([
                projectsApi.listMyInvites({ silent: true }),
                friendsApi.listInvites({ silent: true }),
            ]);

            const statusMap: Record<string, Invite['status']> = {
                INVITED: 'pending',
                ACCEPTED: 'accepted',
                DECLINED: 'declined',
            };

            set({
                invites: projectInvites
                    .filter((invite) => invite.status === 'INVITED')
                    .map((invite) => ({
                        id: invite.id,
                        from: invite.from,
                        projectName: invite.projectName ?? '프로젝트',
                        status: statusMap[invite.status] ?? 'pending',
                    })),
                friendReceivedInvites: friendInviteSummary.receivedInviteList ?? [],
                friendSentInvites: friendInviteSummary.inviteRequestList ?? [],
            });
        } catch {
            set({
                invites: [],
                friendReceivedInvites: [],
                friendSentInvites: [],
            });
        }
    },

    acceptInvite: async (id) => {
        await projectsApi.respondInvite({ inviteId: id, accepted: true });
        await Promise.all([get().fetchInvites(), get().fetchFriends()]);
    },

    declineInvite: async (id) => {
        await projectsApi.respondInvite({ inviteId: id, accepted: false });
        await get().fetchInvites();
    },

    acceptFriendInvite: async (id) => {
        await friendsApi.accept(id);
        await Promise.all([get().fetchInvites(), get().fetchFriends()]);
    },

    declineFriendInvite: async (id) => {
        await friendsApi.decline(id);
        await get().fetchInvites();
    },

    cancelFriendInvite: async (id) => {
        await friendsApi.cancel(id);
        await get().fetchInvites();
    },

    addFriend: async (friendId) => {
        await friendsApi.request(friendId);
        await get().fetchInvites();
    },

    removeFriend: async (id) => {
        // The backend does not expose a friend-delete API yet.
        set((state) => ({
            friends: state.friends.filter((friend) => friend.id !== id),
        }));
    },

    updateFriend: (id, name) =>
        set((state) => ({
            friends: state.friends.map((friend) =>
                friend.id === id ? { ...friend, name } : friend,
            ),
        })),
}));
