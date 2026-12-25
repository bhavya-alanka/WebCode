import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  GraduationCap,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  PieChart,
  Wallet,
  ArrowRight,
} from 'lucide-react';
import {
  BUTTON_PRESS_PROPS,
  EASE_FINTECH,
  cardEntranceVariants,
  pageTransitionVariants,
  staggerContainerVariants,
  validationErrorVariants,
} from '../utils/motion';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FEATURE_ITEMS = [
  {
    icon: ShieldCheck,
    iconColor: 'text-emerald-400',
    title: 'Private & Isolated Accounts',
    description: 'Secured with salted password hashing and HTTP-only session cookies.',
  },
  {
    icon: PieChart,
    iconColor: 'text-blue-300',
    title: 'Instant Spending Analytics',
    description: 'Track category breakdowns and 6-month spending trends automatically.',
  },
  {
    icon: Wallet,
    iconColor: 'text-amber-300',
    title: 'Custom Monthly Budgets',
    description: 'Set your INR target limit and monitor remaining budget every day.',
  },
];

export default function AuthScreen({ onLogin, onRegister }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = mode === 'register';

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setServerError('');
  };

  const validate = () => {
    const errors = {};
    if (isRegister) {
      const trimmedName = name.trim();
      if (trimmedName.length < 2 || trimmedName.length > 60) {
        errors.name = 'Full name must be between 2 and 60 characters.';
      }
    }

    const trimmedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (isRegister) {
      if (password.length < 8) {
        errors.password = 'Password must be at least 8 characters.';
      } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        errors.password = 'Password must include at least one letter and one number.';
      }
    } else if (!password) {
      errors.password = 'Please enter your password.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (isRegister) {
        await onRegister({ name: name.trim(), email: email.trim().toLowerCase(), password });
      } else {
        await onLogin({ email: email.trim().toLowerCase(), password });
      }
    } catch (error) {
      setServerError(error.message || 'Authentication failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="flex min-h-screen bg-slate-50 text-slate-900"
    >
      {/* Left Brand Panel (Desktop) */}
      <div className="hidden w-1/2 flex-col justify-between bg-[#0B1F3A] p-12 text-white lg:flex">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE_FINTECH }}
          className="flex items-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300 ring-1 ring-blue-400/30">
            <GraduationCap className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <span className="font-display text-xl font-bold tracking-tight">ScholarSpend</span>
            <p className="text-xs text-blue-200/75">Student Personal Finance</p>
          </div>
        </motion.div>

        <div className="max-w-md space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06, ease: EASE_FINTECH }}
          >
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight">
              Take control of your monthly student budget in INR.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Your own private workspace to log daily hostel, mess, travel, and study expenses—with
              real-time analytics and isolated per-account storage.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainerVariants}
            initial="initial"
            animate="animate"
            className="space-y-4"
          >
            {FEATURE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  variants={cardEntranceVariants}
                  whileHover={{ x: 4, transition: { duration: 0.16, ease: EASE_FINTECH } }}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/6 p-4"
                >
                  <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${item.iconColor}`} aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold">{item.title}</p>
                    <p className="mt-0.5 text-xs text-slate-300">{item.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        <p className="text-xs text-slate-400">
          ScholarSpend Multi-User Edition • SQLite & Express Security
        </p>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          {/* Mobile Brand Header */}
          <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1F3A] text-blue-300">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="font-display text-xl font-bold text-slate-900">ScholarSpend</span>
              <p className="text-xs text-slate-500">Student Expense Tracker</p>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, ease: EASE_FINTECH }}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            {/* Mode Switcher */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 rounded-xl bg-slate-100 p-1"
            >
              {[
                { id: 'login', label: 'Sign In' },
                { id: 'register', label: 'Create Account' },
              ].map((tab) => {
                const selected = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => switchMode(tab.id)}
                    className={`relative rounded-lg py-2 text-sm font-semibold transition-colors ${
                      selected ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="auth-mode-pill"
                        transition={{ duration: 0.22, ease: EASE_FINTECH }}
                        className="absolute inset-0 rounded-lg bg-white shadow-xs"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: EASE_FINTECH }}
                className="mt-6"
              >
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {isRegister ? 'Create your student account' : 'Welcome back'}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {isRegister
                    ? 'Register to save your expenses securely in your personal workspace.'
                    : 'Sign in to access your expenses, monthly budget, and analytics.'}
                </p>
              </motion.div>
            </AnimatePresence>

            <AnimatePresence>
              {serverError && (
                <motion.div
                  key="server-error"
                  variants={validationErrorVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  role="alert"
                  className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                >
                  {serverError}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              <AnimatePresence initial={false}>
                {isRegister && (
                  <motion.div
                    key="auth-name-field"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: EASE_FINTECH }}
                  >
                    <label htmlFor="auth-name" className="block text-sm font-semibold text-slate-700">
                      Full Name <span className="text-rose-600">*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <User
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-name"
                        type="text"
                        autoComplete="name"
                        placeholder="e.g. Aarav Sharma"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: '' }));
                        }}
                        aria-invalid={Boolean(fieldErrors.name)}
                        className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm text-slate-900 transition focus:outline-none focus:ring-2 ${
                          fieldErrors.name
                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                            : 'border-slate-200 focus:border-[#0F4C81] focus:ring-blue-100'
                        }`}
                      />
                    </div>
                    <AnimatePresence>
                      {fieldErrors.name && (
                        <motion.p
                          variants={validationErrorVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          role="alert"
                          className="mt-1 text-xs font-medium text-rose-600"
                        >
                          {fieldErrors.name}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label htmlFor="auth-email" className="block text-sm font-semibold text-slate-700">
                  Email Address <span className="text-rose-600">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    placeholder="student@university.edu"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                    }}
                    aria-invalid={Boolean(fieldErrors.email)}
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm text-slate-900 transition focus:outline-none focus:ring-2 ${
                      fieldErrors.email
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                        : 'border-slate-200 focus:border-[#0F4C81] focus:ring-blue-100'
                    }`}
                  />
                </div>
                <AnimatePresence>
                  {fieldErrors.email && (
                    <motion.p
                      variants={validationErrorVariants}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      role="alert"
                      className="mt-1 text-xs font-medium text-rose-600"
                    >
                      {fieldErrors.email}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Password <span className="text-rose-600">*</span>
                </label>
                <div className="relative mt-1.5">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    placeholder={isRegister ? 'Min 8 chars (letters & numbers)' : 'Enter password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
                    }}
                    aria-invalid={Boolean(fieldErrors.password)}
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-10 text-sm text-slate-900 transition focus:outline-none focus:ring-2 ${
                      fieldErrors.password
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                        : 'border-slate-200 focus:border-[#0F4C81] focus:ring-blue-100'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <AnimatePresence>
                  {fieldErrors.password && (
                    <motion.p
                      variants={validationErrorVariants}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      role="alert"
                      className="mt-1 text-xs font-medium text-rose-600"
                    >
                      {fieldErrors.password}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <motion.button
                type="submit"
                disabled={isSubmitting}
                {...BUTTON_PRESS_PROPS}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#132F54] focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting
                  ? isRegister
                    ? 'Creating Account...'
                    : 'Signing In...'
                  : isRegister
                    ? 'Create Account'
                    : 'Sign In'}
                {!isSubmitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
