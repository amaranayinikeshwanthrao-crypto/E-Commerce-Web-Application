import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  X,
  User,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  LogIn,
  UserPlus
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { login, register, demoAccounts, quickSwitchAccount } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('alex@example.com');
  const [password, setPassword] = useState<string>('password123');
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    try {
      setIsSubmitting(true);
      if (mode === 'login') {
        const ok = await login(email.trim());
        if (ok) onClose();
      } else {
        if (!name.trim()) {
          showToast('error', 'Name Required', 'Please provide your full name');
          return;
        }
        const ok = await register(name.trim(), email.trim(), role);
        if (ok) onClose();
      }
    } catch (err: any) {
      showToast('error', 'Authentication Error', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectDemo = async (demoEmail: string, demoRole: 'admin' | 'user') => {
    setIsSubmitting(true);
    await quickSwitchAccount(demoRole);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div
      id="auth-modal-overlay"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in"
      onClick={onClose}
    >
      <div
        id="auth-modal-container"
        className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative text-white my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-900"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Tab switch */}
        <div className="flex border-b border-zinc-800 mb-6">
          <button
            onClick={() => setMode('login')}
            className={`flex-1 pb-3 text-xs font-bold border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
              mode === 'login'
                ? 'border-orange-500 text-orange-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
          <button
            onClick={() => setMode('register')}
            className={`flex-1 pb-3 text-xs font-bold border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
              mode === 'register'
                ? 'border-orange-500 text-orange-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Register Account</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {mode === 'register' && (
            <div>
              <label className="block font-semibold text-zinc-400 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Marcus Vance"
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-white focus:border-orange-500 focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block font-semibold text-zinc-400 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-white focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-zinc-400 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2.5 text-white focus:border-orange-500 focus:outline-none"
            />
          </div>

          {mode === 'register' && (
            <div>
              <label className="block font-semibold text-zinc-400 mb-1">Account Role</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('user')}
                  className={`p-2.5 rounded-xl border text-center font-bold text-xs ${
                    role === 'user'
                      ? 'bg-orange-500/10 border-orange-500 text-orange-400'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                  }`}
                >
                  Customer
                </button>
                <button
                  type="button"
                  onClick={() => setRole('admin')}
                  className={`p-2.5 rounded-xl border text-center font-bold text-xs ${
                    role === 'admin'
                      ? 'bg-amber-500/10 border-amber-500 text-amber-300'
                      : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                  }`}
                >
                  Store Admin
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-zinc-950 font-bold text-xs shadow-lg shadow-orange-500/20 transition-all mt-4 disabled:opacity-50"
          >
            {isSubmitting ? 'Authenticating...' : mode === 'login' ? 'Sign In to Account' : 'Create Account'}
          </button>
        </form>

        {/* 1-Click Fast Demo Accounts Section */}
        <div className="mt-6 pt-5 border-t border-zinc-800/80">
          <div className="flex items-center gap-1.5 text-zinc-400 text-[11px] font-bold uppercase tracking-wider mb-2.5">
            <Sparkles className="w-3 h-3 text-orange-400" />
            <span>Instant Demo Logins</span>
          </div>

          <div className="space-y-2">
            <button
              onClick={() => handleSelectDemo('admin@store.com', 'admin')}
              className="w-full p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-850 border border-amber-500/30 flex items-center justify-between text-left transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold text-xs">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-zinc-100 group-hover:text-amber-300">
                    Sarah Chen (Store Admin)
                  </p>
                  <p className="text-[10px] text-zinc-400">admin@store.com • Full Catalog & Orders Access</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-amber-300" />
            </button>

            <button
              onClick={() => handleSelectDemo('alex@example.com', 'user')}
              className="w-full p-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 flex items-center justify-between text-left transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold text-xs">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-zinc-100 group-hover:text-orange-400">
                    Alex Rivera (Customer)
                  </p>
                  <p className="text-[10px] text-zinc-400">alex@example.com • Active Orders & Cart</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-orange-400" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
