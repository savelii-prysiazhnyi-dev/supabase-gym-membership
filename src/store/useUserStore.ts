import { create } from "zustand";
import type { SubscriptionRecord, UserProfile } from "@/types";

interface UserStoreState {
  currentUser: UserProfile | null;
  activeSubscription: SubscriptionRecord | null;
  setCurrentUser: (user: UserProfile | null) => void;
  setActiveSubscription: (subscription: SubscriptionRecord | null) => void;
  reset: () => void;
}

export const useUserStore = create<UserStoreState>((set) => ({
  currentUser: null,
  activeSubscription: null,
  setCurrentUser: (currentUser) => set({ currentUser }),
  setActiveSubscription: (activeSubscription) => set({ activeSubscription }),
  reset: () => set({ currentUser: null, activeSubscription: null }),
}));
