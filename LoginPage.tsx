import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, User, Lock, Eye, EyeOff, LogIn, AlertCircle, Sparkles } from 'lucide-react';

interface LoginPageProps {
  onLogin: (username: string, password: string) => string | null;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('يرجى إدخال اسم المستخدم وكلمة المرور');
      return;
    }
    setIsLoading(true);
    setError('');

    // Simulate loading
    await new Promise(resolve => setTimeout(resolve, 800));

    const result = onLogin(username, password);
    if (result) {
      setError(result);
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-dark-600 flex items-center justify-center p-4 relative overflow-hidden" dir="rtl">
      {/* Animated Background */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Large glow circles */}
        <motion.div
          animate={{
            x: [0, 100, -50, 0],
            y: [0, -80, 60, 0],
            scale: [1, 1.3, 0.8, 1],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-gold-500/5 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            x: [0, -100, 50, 0],
            y: [0, 80, -60, 0],
            scale: [1, 0.8, 1.3, 1],
          }}
          transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-gold-600/5 rounded-full blur-3xl"
        />

        {/* Floating particles */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0, 0.4, 0],
              y: [window.innerHeight, -50],
              x: [Math.random() * 20 - 10],
            }}
            transition={{
              duration: 8 + Math.random() * 8,
              repeat: Infinity,
              delay: Math.random() * 5,
              ease: 'linear',
            }}
            className="absolute w-1 h-1 rounded-full bg-gold-400"
            style={{ left: `${Math.random() * 100}%`, bottom: '-10px' }}
          />
        ))}

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(253,216,53,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(253,216,53,0.3) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative w-full max-w-md"
      >
        {/* Card Glow */}
        <div className="absolute -inset-1 bg-gradient-to-b from-gold-500/20 via-gold-500/5 to-transparent rounded-3xl blur-xl" />

        <div className="relative bg-dark-400/90 backdrop-blur-2xl rounded-2xl sm:rounded-3xl border border-gold-500/20 shadow-2xl overflow-hidden">
          {/* Top Decoration Line */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="h-1 bg-gradient-to-l from-gold-400 via-gold-500 to-gold-600 origin-right"
          />

          {/* Header */}
          <div className="pt-8 sm:pt-12 pb-4 sm:pb-6 px-6 sm:px-10 text-center">
            {/* Logo */}
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-6">
              {/* Pulsing rings */}
              <motion.div
                animate={{ scale: [1, 1.6, 1], opacity: [0.2, 0, 0.2] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-0 rounded-2xl border-2 border-gold-400/20"
              />
              <motion.div
                animate={{ scale: [1, 2, 1], opacity: [0.15, 0, 0.15] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                className="absolute inset-0 rounded-2xl border border-gold-400/10"
              />

              {/* Main Icon */}
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-2xl shadow-gold-500/40"
              >
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Palette className="text-dark-600" size={36} />
                </motion.div>
              </motion.div>

              {/* Sparkle */}
              <motion.div
                animate={{ rotate: [0, 360], scale: [0.8, 1.2, 0.8] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -top-2 -right-2"
              >
                <Sparkles size={20} className="text-gold-400" />
              </motion.div>
            </div>

            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-2xl sm:text-3xl font-bold text-gold-400 mb-1"
            >
              شركة الألوان
            </motion.h1>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-gray-500 text-sm"
            >
              النظام المحاسبي المتكامل
            </motion.p>
          </div>

          {/* Login Form */}
          <motion.form
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            onSubmit={handleSubmit}
            className="px-6 sm:px-10 pb-8 sm:pb-10 space-y-4 sm:space-y-5"
          >
            {/* Welcome Text */}
            <div className="text-center mb-6">
              <p className="text-white text-base sm:text-lg font-medium">تسجيل الدخول</p>
              <p className="text-gray-500 text-xs mt-1">أدخل بياناتك للوصول إلى النظام</p>
            </div>

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: 'auto' }}
                  exit={{ opacity: 0, y: -10, height: 0 }}
                  className="flex items-center gap-3 p-3 sm:p-4 bg-red-500/10 border border-red-500/20 rounded-xl"
                >
                  <motion.div
                    animate={{ rotate: [0, -10, 10, -10, 0] }}
                    transition={{ duration: 0.5 }}
                  >
                    <AlertCircle size={18} className="text-red-400 shrink-0" />
                  </motion.div>
                  <p className="text-red-400 text-sm">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Username Field */}
            <div className="space-y-2">
              <label className="text-sm text-gray-400 mr-1">اسم المستخدم</label>
              <div className={`relative group transition-all duration-300 ${focusedField === 'username' ? 'transform scale-[1.02]' : ''}`}>
                <div className={`absolute inset-0 rounded-xl transition-all duration-300 ${focusedField === 'username' ? 'bg-gradient-to-l from-gold-500/20 to-gold-600/10 blur-sm' : ''}`} />
                <div className="relative">
                  <div className={`absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300 ${focusedField === 'username' ? 'bg-gold-500/20 text-gold-400' : 'bg-dark-200 text-gray-500'}`}>
                    <User size={16} />
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    onFocus={() => setFocusedField('username')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="أدخل اسم المستخدم"
                    className={`w-full bg-dark-300 border rounded-xl pr-14 pl-4 py-3.5 text-white placeholder-gray-600 focus:outline-none transition-all duration-300 ${focusedField === 'username' ? 'border-gold-500/50 shadow-lg shadow-gold-500/10' : 'border-gold-500/10 hover:border-gold-500/20'}`}
                    autoComplete="username"
                  />
                </div>
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label className="text-sm text-gray-400 mr-1">كلمة المرور</label>
              <div className={`relative group transition-all duration-300 ${focusedField === 'password' ? 'transform scale-[1.02]' : ''}`}>
                <div className={`absolute inset-0 rounded-xl transition-all duration-300 ${focusedField === 'password' ? 'bg-gradient-to-l from-gold-500/20 to-gold-600/10 blur-sm' : ''}`} />
                <div className="relative">
                  <div className={`absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300 ${focusedField === 'password' ? 'bg-gold-500/20 text-gold-400' : 'bg-dark-200 text-gray-500'}`}>
                    <Lock size={16} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="أدخل كلمة المرور"
                    className={`w-full bg-dark-300 border rounded-xl pr-14 pl-12 py-3.5 text-white placeholder-gray-600 focus:outline-none transition-all duration-300 ${focusedField === 'password' ? 'border-gold-500/50 shadow-lg shadow-gold-500/10' : 'border-gold-500/10 hover:border-gold-500/20'}`}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gold-400 transition-colors p-1"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Login Button */}
            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: isLoading ? 1 : 1.02, y: isLoading ? 0 : -2 }}
              whileTap={{ scale: isLoading ? 1 : 0.98 }}
              className={`w-full py-4 rounded-xl font-bold text-base flex items-center justify-center gap-3 transition-all duration-300 shadow-xl mt-2 ${
                isLoading
                  ? 'bg-dark-300 text-gray-500 cursor-wait shadow-none'
                  : 'bg-gradient-to-l from-gold-400 via-gold-500 to-gold-600 text-dark-600 shadow-gold-500/40 hover:shadow-gold-500/60'
              }`}
            >
              {isLoading ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-gray-500 border-t-gold-400 rounded-full"
                  />
                  <span>جاري تسجيل الدخول...</span>
                </>
              ) : (
                <>
                  <LogIn size={20} />
                  <span>تسجيل الدخول</span>
                </>
              )}
            </motion.button>

            {/* Security Note */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="mt-4 flex items-center justify-center gap-2 text-gray-600 text-xs"
            >
              <Lock size={12} />
              <span>تسجيل الدخول محمي ومشفر</span>
            </motion.div>
          </motion.form>

          {/* Footer */}
          <div className="px-6 sm:px-10 pb-6 text-center">
            <p className="text-gray-600 text-xs">© 2024 شركة الألوان - النظام المحاسبي v2.0</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
