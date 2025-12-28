import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GraduationCap, Mail, ArrowRight, User, Lock } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

/**
 * Registration Page Component
 * 
 * Purpose: Allow new users to create an account
 * 
 * Flow:
 * 1. User fills in required fields (name, email, password, role)
 * 2. Frontend validates input (basic client-side validation)
 * 3. POST request sent to backend: /api/auth/register
 * 4. Backend creates user in MongoDB (password is hashed with bcrypt)
 * 5. Backend returns access token and refresh token
 * 6. Tokens are stored in localStorage
 * 7. User is redirected to home page (already logged in)
 * 
 * Fields:
 * - name: Full name of the user
 * - email: Email address (must be unique)
 * - password: Password (hashed on server)
 * - role: Either "student" or "alumni"
 * 
 * Notes for beginners:
 * - Password is never stored in plain text (backend uses bcrypt)
 * - JWT tokens are used for authentication
 * - Validation happens on both client and server
 */
const Register = () => {
  const navigate = useNavigate();
  const { register, loading, error } = useAuth();

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student'); // Default to student

  // Local error state for client-side validation
  const [localError, setLocalError] = useState('');

  /**
   * Handle form submission
   * Validates input and calls backend register API
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');

    // Client-side validation
    if (!name.trim()) {
      setLocalError('Name is required');
      return;
    }
    if (!email.trim()) {
      setLocalError('Email is required');
      return;
    }
    if (!password.trim()) {
      setLocalError('Password is required');
      return;
    }
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return;
    }

    try {
      // Call register API through useAuth hook
      // Backend returns: { success, message, data: { user } }
      // Note: Registration creates a PENDING account, no tokens returned until admin approval
      const response = await register({ name, email, password, role });

      // Registration successful - show success message and redirect to login
      // User must wait for admin approval before they can login
      setLocalError('Registration successful! Your account is pending admin approval. You will be notified via email.');
      setTimeout(() => navigate('/'), 3000);
    } catch (err: any) {
      // Display error from backend
      // Common errors: "Email already registered", "Invalid input"
      setLocalError(err.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Panel - Branding (same as Login page) */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-cse-purple opacity-90" />
        
        {/* Decorative elements */}
        <div className="absolute top-20 left-20 w-64 h-64 bg-primary-foreground/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-primary-foreground/5 rounded-full blur-3xl" />
        
        <div className="relative z-10 flex flex-col justify-center px-16">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 rounded-xl bg-primary-foreground/20 backdrop-blur-sm flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-2xl">CD</span>
            </div>
            <h1 className="text-4xl font-bold text-primary-foreground">
              CSE Diary
            </h1>
          </div>

          <h2 className="text-3xl font-semibold text-primary-foreground mb-4">
            Join the CSE community
          </h2>
          <p className="text-lg text-primary-foreground/80 mb-12 max-w-md">
            Create your account to connect with fellow CSE students and alumni.
          </p>

          {/* Features */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-primary-foreground">
              <div className="w-2 h-2 rounded-full bg-primary-foreground" />
              <span>Share posts and updates</span>
            </div>
            <div className="flex items-center gap-3 text-primary-foreground">
              <div className="w-2 h-2 rounded-full bg-primary-foreground" />
              <span>Join batch communities</span>
            </div>
            <div className="flex items-center gap-3 text-primary-foreground">
              <div className="w-2 h-2 rounded-full bg-primary-foreground" />
              <span>Chat with classmates</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Register Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shadow-glow">
              <span className="text-primary-foreground font-bold text-xl">CD</span>
            </div>
            <h1 className="text-3xl font-bold text-foreground">
              CSE <span className="text-primary">Diary</span>
            </h1>
          </div>

          <div className="bg-card rounded-2xl shadow-card p-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-2">Create Account</h2>
              <p className="text-muted-foreground">Sign up to join CSE Diary</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Error Message */}
              {(localError || error) && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                  {localError || error}
                </div>
              )}

              {/* Name Field */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={loading}
                    className="w-full h-12 pl-12 pr-4 bg-secondary rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all duration-200 disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Email Field */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    className="w-full h-12 pl-12 pr-4 bg-secondary rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all duration-200 disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    className="w-full h-12 pl-12 pr-4 bg-secondary rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all duration-200 disabled:opacity-50"
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Must be at least 6 characters
                </p>
              </div>

              {/* Role Selection */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  I am a
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    disabled={loading}
                    className={`h-12 px-4 rounded-xl font-medium transition-all duration-200 disabled:opacity-50 ${
                      role === 'student'
                        ? 'bg-primary text-primary-foreground shadow-glow'
                        : 'bg-secondary text-foreground hover:bg-secondary/80'
                    }`}
                  >
                    Student
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('alumni')}
                    disabled={loading}
                    className={`h-12 px-4 rounded-xl font-medium transition-all duration-200 disabled:opacity-50 ${
                      role === 'alumni'
                        ? 'bg-primary text-primary-foreground shadow-glow'
                        : 'bg-secondary text-foreground hover:bg-secondary/80'
                    }`}
                  >
                    Alumni
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-primary text-primary-foreground rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-primary/90 hover:shadow-glow transition-all duration-200 group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating account...' : 'Create Account'}
                {!loading && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />}
              </button>
            </form>

            {/* Link to Login */}
            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Already have an account?{' '}
                <Link 
                  to="/" 
                  className="text-primary font-semibold hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-6">
            CSE Diary © 2024 • Built for CSE Students
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
