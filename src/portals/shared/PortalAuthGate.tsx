import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { ArrowLeft, ArrowUpRight, Lock, LogOut, ShieldAlert } from 'lucide-react';
import { HourglassLogo } from '@/src/components/brand/HourglassLogo';
import { auth, googleProvider } from '@/src/lib/firebase/client';
import { resolvePortalRole } from '@/src/lib/firebase/portalApi';
import type { PortalRole } from '@/src/lib/firebase/types';

interface PortalAuthGateProps {
  portalArea: 'staff' | 'college';
  portalTitle: string;
  portalSubtitle: string;
  children: (ctx: {
    actorEmail: string;
    role: PortalRole;
    onSignOut: () => Promise<void>;
  }) => ReactNode;
}

export function PortalAuthGate({
  portalArea,
  portalTitle,
  portalSubtitle,
  children,
}: PortalAuthGateProps) {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [roleLoading, setRoleLoading] = useState(false);
  const [role, setRole] = useState<PortalRole | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const checkRole = useCallback(async (currentUser: User | null) => {
    if (!currentUser || !currentUser.email) {
      setRole(null);
      setRoleLoading(false);
      return;
    }
    setRoleLoading(true);
    setErrorMsg(null);
    try {
      const resolved = await resolvePortalRole(currentUser.email);
      setRole(resolved);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to verify portal access role.');
      setRole(null);
    } finally {
      setRoleLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      void checkRole(u);
    });
    return unsub;
  }, [checkRole]);

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setRole(null);
    setErrorMsg(null);
  };

  const isAuthorized =
    role === 'admin' ||
    (portalArea === 'staff' && role === 'staff') ||
    (portalArea === 'college' && role === 'college');

  if (authReady && user?.email && !roleLoading && isAuthorized && role) {
    return (
      <>
        {children({
          actorEmail: user.email.toLowerCase(),
          role,
          onSignOut: handleSignOut,
        })}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#080714] text-white flex flex-col justify-between">
      <header className="border-b border-[#26214A] px-6 py-4 flex items-center justify-between">
        <Link to="/" aria-label="Zero Hour Hackathon 2027 home">
          <HourglassLogo compact />
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-[#B8B5CC] hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Public Website</span>
        </Link>
      </header>

      <main className="mx-auto w-full max-w-lg px-5 py-16">
        <div className="border border-[#26214A] bg-[#0E0C22] p-8 sm:p-10">
          <div className="flex items-center gap-2 font-mono text-xs text-[#C084FC]">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>RESTRICTED ORGANISER ACCESS</span>
          </div>
          <h1 className="mt-3 font-display text-2xl font-bold text-white">{portalTitle}</h1>
          <p className="mt-1.5 text-sm text-[#B8B5CC]">{portalSubtitle}</p>

          {!authReady || roleLoading ? (
            <div className="mt-8 py-8 text-center font-mono text-xs text-[#B8B5CC]">
              Verifying Google session &amp; organiser role...
            </div>
          ) : user ? (
            <div className="mt-7 space-y-5">
              <div className="border border-[#DC2626] bg-[#1C0A12] p-5 text-sm">
                <p className="font-mono text-xs font-semibold text-[#FCA5A5] flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>ACCESS RESTRICTED</span>
                </p>
                <p className="mt-2 text-xs leading-relaxed text-neutral-200">
                  Signed-in Google account{' '}
                  <span className="font-mono text-white">{user.email}</span> does not have{' '}
                  <code className="font-mono text-[#C084FC]">
                    {portalArea === 'staff' ? 'staff / admin' : 'college / admin'}
                  </code>{' '}
                  permissions in the organiser allowlist.
                </p>
                {errorMsg && (
                  <p className="mt-2 font-mono text-[11px] text-[#FCA5A5]">{errorMsg}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="flex w-full items-center justify-center gap-2 border border-[#26214A] bg-[#151230] px-4 py-3 text-xs font-semibold text-white hover:border-[#C084FC]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out &amp; Switch Google Account</span>
              </button>
            </div>
          ) : (
            <div className="mt-7 space-y-5">
              <p className="text-xs leading-relaxed text-[#B8B5CC]">
                Sign in with an authorised Google account registered by the event owner. Role
                membership is enforced directly by Firebase Security Rules.
              </p>

              {errorMsg && (
                <div
                  role="alert"
                  className="border border-[#DC2626] bg-[#1C0A12] px-4 py-3 text-xs text-white"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="button"
                disabled={signingIn}
                onClick={() => void handleGoogleSignIn()}
                className="zh-btn-primary flex w-full items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold disabled:opacity-50"
              >
                <span>{signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-[#26214A] px-6 py-4 text-center font-mono text-[11px] text-[#B8B5CC]">
        Firebase Auth &amp; Firestore Security Rules · Axiom Secure Crafts × Sri Vijay Vidyalaya College
      </footer>
    </div>
  );
}
