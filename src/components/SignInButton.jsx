import { useAuth } from '@/lib/AuthContext';

export default function SignInButton() {
  const { signInWithGoogle, loading, user } = useAuth();

  // If already signed in, don’t show the button
  if (user) return null;

  return (
    <button
      onClick={signInWithGoogle}
      disabled={loading}
      className="btn btn-primary"
    >
      {loading ? 'Signing in…' : 'Sign in with Google'}
    </button>
  );
}
