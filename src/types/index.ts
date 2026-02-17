export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  status: 'pending' | 'approved';
  created_at: string;
}

export interface Prediction {
  id: string;
  title: string;
  league: string;
  match_date: string;
  tip: string;
  odds: string;
  type: 'free' | 'vip';
  result: 'win' | 'loss' | null;
  is_history: boolean;
  created_at: string;
}

export interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}
