import { create } from 'zustand';
import { api } from '@/lib/api';

interface User {
    id: string;
    email: string;
    name: string;
    // add other fields
}

interface AuthState {
    user: User | null;
    isLoading: boolean;
    login: (data: any) => Promise<void>;
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isLoading: true,
    login: async (credentials) => {
        const { data } = await api.post('/auth/login', credentials);
        set({ user: data.user });
    },
    logout: async () => {
        await api.post('/auth/logout');
        set({ user: null });
    },
    checkAuth: async () => {
        try {
            set({ isLoading: true });
            const { data } = await api.get('/auth/me');
            set({ user: data.user, isLoading: false });
        } catch (e) {
            set({ user: null, isLoading: false });
        }
    },
}));
