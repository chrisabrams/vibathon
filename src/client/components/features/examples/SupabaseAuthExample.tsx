import { useState, useEffect } from 'react';
import { User, LogIn, LogOut, UserPlus, Mail, Loader2, Info } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/client/lib/supabase';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';
import type { User as SupabaseUser } from '@supabase/supabase-js';

type AuthMode = 'signin' | 'signup' | 'forgot';

interface DemoUser {
  id: string;
  email: string;
  created_at: string;
  app_metadata: { provider: string };
  confirmed_at: string;
}

const DEMO_USER: DemoUser = {
  id: 'demo-user-12345',
  email: 'demo@example.com',
  created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
  app_metadata: { provider: 'email' },
  confirmed_at: new Date(Date.now() - 86400000 * 7).toISOString(),
};

export function SupabaseAuthExample() {
  const configured = isSupabaseConfigured();
  const [user, setUser] = useState<SupabaseUser | DemoUser | null>(null);
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(configured);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      return;
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [configured]);

  const handleSignUp = async () => {
    setSubmitting(true);
    setMessage(null);

    if (!configured) {
      // Demo mode: simulate signup
      setTimeout(() => {
        setMessage({ type: 'success', text: 'Demo: Check your email for the confirmation link!' });
        setSubmitting(false);
      }, 500);
      return;
    }

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) throw error;
      setMessage({ type: 'success', text: 'Check your email for the confirmation link!' });
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Sign up failed' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignIn = async () => {
    setSubmitting(true);
    setMessage(null);

    if (!configured) {
      // Demo mode: simulate login
      setTimeout(() => {
        const demoUser: DemoUser = {
          ...DEMO_USER,
          email: email || DEMO_USER.email,
        };
        setUser(demoUser);
        setSubmitting(false);
      }, 500);
      return;
    }

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Sign in failed' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setSubmitting(true);
    setMessage(null);

    if (!configured) {
      // Demo mode: simulate password reset
      setTimeout(() => {
        setMessage({ type: 'success', text: 'Demo: Check your email for the reset link!' });
        setSubmitting(false);
      }, 500);
      return;
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });

      if (error) throw error;
      setMessage({ type: 'success', text: 'Check your email for the reset link!' });
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Reset failed' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    if (!configured) {
      // Demo mode: clear demo user
      setUser(null);
      setEmail('');
      setPassword('');
      return;
    }

    await supabase.auth.signOut();
    setEmail('');
    setPassword('');
  };

  const handleOAuthSignIn = async (provider: 'google' | 'github') => {
    if (!configured) {
      // Demo mode: simulate OAuth login
      setSubmitting(true);
      setTimeout(() => {
        const demoUser: DemoUser = {
          ...DEMO_USER,
          email: `demo.${provider}@example.com`,
          app_metadata: { provider },
        };
        setUser(demoUser);
        setSubmitting(false);
      }, 500);
      return;
    }

    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: window.location.origin,
      },
    });
  };

  const DemoBanner = () => (
    <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-md mb-4">
      <div className="flex items-start gap-3">
        <Info className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <p className="font-medium text-blue-500">Demo Mode</p>
          <p className="text-xs text-muted-foreground">
            Try the auth flows locally. Add Supabase credentials for real authentication.
          </p>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Authentication</CardTitle>
          <CardDescription>Sign up, login, and session management with Supabase Auth</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!configured && <DemoBanner />}

          {user ? (
            // Logged in state
            <div className="space-y-4">
              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-md">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-500/20 rounded-full">
                    <User className="h-5 w-5 text-green-500" />
                  </div>
                  <div>
                    <p className="font-medium">Signed in as</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-muted/30 rounded-md space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Session Info</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-muted-foreground">User ID:</span>
                    <p className="font-mono truncate">{user.id}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Created:</span>
                    <p>{new Date(user.created_at).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Provider:</span>
                    <p>{user.app_metadata.provider || 'email'}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Confirmed:</span>
                    <p>{user.confirmed_at ? 'Yes' : 'No'}</p>
                  </div>
                </div>
              </div>

              <Button onClick={handleSignOut} variant="outline" className="w-full">
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          ) : (
            // Auth forms
            <div className="space-y-4">
              {/* Mode Tabs */}
              <div className="flex gap-1 p-1 bg-muted rounded-md">
                <button
                  onClick={() => setMode('signin')}
                  className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-colors ${
                    mode === 'signin' ? 'bg-background shadow' : 'hover:bg-background/50'
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => setMode('signup')}
                  className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-colors ${
                    mode === 'signup' ? 'bg-background shadow' : 'hover:bg-background/50'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              {/* Form */}
              <div className="space-y-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>

                {mode !== 'forgot' && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Password</label>
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>
                )}

                {/* Message */}
                {message && (
                  <div
                    className={`p-3 rounded-md ${
                      message.type === 'success'
                        ? 'bg-green-500/10 border border-green-500/20 text-green-500'
                        : 'bg-destructive/10 border border-destructive/20 text-destructive'
                    }`}
                  >
                    <p className="text-sm">{message.text}</p>
                  </div>
                )}

                {/* Submit Button */}
                {mode === 'signin' && (
                  <Button onClick={handleSignIn} disabled={submitting} className="w-full">
                    {submitting ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <LogIn className="h-4 w-4 mr-2" />
                    )}
                    Sign In
                  </Button>
                )}

                {mode === 'signup' && (
                  <Button onClick={handleSignUp} disabled={submitting} className="w-full">
                    {submitting ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <UserPlus className="h-4 w-4 mr-2" />
                    )}
                    Sign Up
                  </Button>
                )}

                {mode === 'forgot' && (
                  <Button onClick={handleForgotPassword} disabled={submitting} className="w-full">
                    {submitting ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Mail className="h-4 w-4 mr-2" />
                    )}
                    Send Reset Link
                  </Button>
                )}

                {/* Forgot Password Link */}
                {mode === 'signin' && (
                  <button
                    onClick={() => setMode('forgot')}
                    className="text-xs text-muted-foreground hover:text-primary"
                  >
                    Forgot password?
                  </button>
                )}

                {mode === 'forgot' && (
                  <button
                    onClick={() => setMode('signin')}
                    className="text-xs text-muted-foreground hover:text-primary"
                  >
                    Back to sign in
                  </button>
                )}
              </div>

              {/* OAuth Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-background px-2 text-muted-foreground">or continue with</span>
                </div>
              </div>

              {/* OAuth Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={() => handleOAuthSignIn('google')}>
                  Google
                </Button>
                <Button variant="outline" onClick={() => handleOAuthSignIn('github')}>
                  GitHub
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Supabase Auth</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Sign up with email
await supabase.auth.signUp({ email, password });

// Sign in with email
await supabase.auth.signInWithPassword({ email, password });

// OAuth (Google, GitHub, etc.)
await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: { redirectTo: window.location.origin }
});

// Listen for auth changes
supabase.auth.onAuthStateChange((event, session) => {
  setUser(session?.user ?? null);
});

// Sign out
await supabase.auth.signOut();`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
