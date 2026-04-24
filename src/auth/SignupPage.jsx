import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  saveSession,
  signupDepartment,
  signupSsc,
  signupStudent,
  verifyInviteToken,
} from '../services/auth';

const STUDENT_ONLY = 'student';

function SignupPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [inviteToken, setInviteToken] = useState('');
  const [inviteInfo, setInviteInfo] = useState(null);
  const [inviteLoading, setInviteLoading] = useState(true);

  const [accountType, setAccountType] = useState(STUDENT_ONLY);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [sscPosition, setSscPosition] = useState('');
  const [sscYear, setSscYear] = useState('');
  const [departmentName, setDepartmentName] = useState('');
  const [departmentCode, setDepartmentCode] = useState('');
  const [studentId, setStudentId] = useState('');
  const [course, setCourse] = useState('');
  const [yearLevel, setYearLevel] = useState('');
  const [section, setSection] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const token = searchParams.get('token') || '';
    setInviteToken(token);

    if (!token) {
      setInviteInfo(null);
      setAccountType(STUDENT_ONLY);
      setInviteLoading(false);
      return;
    }

    let cancelled = false;

    async function loadInvite() {
      setInviteLoading(true);
      setError('');

      try {
        const { invite } = await verifyInviteToken(token);
        if (cancelled) return;

        setInviteInfo(invite);
        setAccountType(invite.role);
        setEmail(invite.email || '');
        setInfo(`Invite verified for ${invite.role.toUpperCase()}. This link expires at ${new Date(invite.expiresAt).toLocaleString()}.`);
      } catch (err) {
        if (cancelled) return;

        setInviteInfo(null);
        setAccountType(STUDENT_ONLY);
        setError(err.message || 'This invite link is invalid.');
      } finally {
        if (!cancelled) setInviteLoading(false);
      }
    }

    loadInvite();
    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);

    try {
      if (accountType === 'ssc') {
        if (!inviteToken || !inviteInfo) {
          throw new Error('A valid SSC invite link is required.');
        }
        if (!fullName.trim() || !email || !sscPosition.trim()) {
          throw new Error('Full name, invited email, SSC position, and password are required.');
        }

        const { user, token, refreshToken, message } = await signupSsc({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          sscPosition: sscPosition.trim(),
          sscYear: sscYear ? Number(sscYear) : undefined,
          inviteToken,
        });

        if (token && user) {
          saveSession(token, refreshToken, user);
          navigate('/dashboard');
          return;
        }

        setInfo(message || 'SSC account created. Please log in.');
        setTimeout(() => navigate('/login'), 1500);
        return;
      }

      if (accountType === 'department') {
        if (!inviteToken || !inviteInfo) {
          throw new Error('A valid department invite link is required.');
        }
        if (!fullName.trim() || !email || !departmentName.trim() || !departmentCode.trim()) {
          throw new Error('Full name, invited email, department name, department code, and password are required.');
        }

        const { user, token, refreshToken, message } = await signupDepartment({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          departmentName: departmentName.trim(),
          departmentCode: departmentCode.trim().toUpperCase(),
          inviteToken,
        });

        if (token && user) {
          saveSession(token, refreshToken, user);
          navigate('/dashboard');
          return;
        }

        setInfo(message || 'Department account created. Please log in.');
        setTimeout(() => navigate('/login'), 1500);
        return;
      }

      if (!fullName.trim() || !email || !studentId.trim() || !course.trim() || !yearLevel) {
        throw new Error('Full name, email, student ID, course, year level, and password are required.');
      }

      const { user, token, refreshToken } = await signupStudent({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        studentId: studentId.trim(),
        course: course.trim(),
        yearLevel: Number(yearLevel),
        section: section.trim() || undefined,
      });

      if (token && user) {
        saveSession(token, refreshToken, user);
        navigate('/announcements');
        return;
      }

      setInfo('Student account created. Please log in.');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.message || 'Signup failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const isInvitedRole = accountType === 'ssc' || accountType === 'department';

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
            <span className="text-blue-600">MC</span> Event
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            {isInvitedRole ? 'Complete your invited signup' : 'Student registration'}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-8">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
              {isInvitedRole ? `Create ${accountType === 'ssc' ? 'SSC' : 'Department'} account` : 'Create student account'}
            </h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {isInvitedRole
                ? 'This role signup is only available through an administrator invite link.'
                : 'Students can sign up here directly and use the same login page afterwards.'}
            </p>
          </div>

          {inviteLoading && inviteToken && (
            <div className="mb-6 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg text-sm text-blue-700 dark:text-blue-400">
              Checking invite link...
            </div>
          )}

          {error && (
            <div className="mb-6 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
              {error}
            </div>
          )}

          {info && (
            <div className="mb-6 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg text-sm text-blue-700 dark:text-blue-400">
              {info}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="John Doe"
                required
                disabled={isLoading || inviteLoading}
                className="w-full px-4 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:opacity-70"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                readOnly={isInvitedRole}
                disabled={isLoading || inviteLoading}
                className="w-full px-4 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:opacity-70 read-only:bg-gray-100 dark:read-only:bg-gray-800"
              />
            </div>

            {accountType === 'ssc' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">SSC Position</label>
                  <input
                    type="text"
                    value={sscPosition}
                    onChange={(e) => setSscPosition(e.target.value)}
                    placeholder="President"
                    required
                    disabled={isLoading || inviteLoading}
                    className="w-full px-4 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:opacity-70"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">SSC Year</label>
                  <input
                    type="number"
                    value={sscYear}
                    onChange={(e) => setSscYear(e.target.value)}
                    placeholder="2026"
                    min="2000"
                    max="9999"
                    disabled={isLoading || inviteLoading}
                    className="w-full px-4 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:opacity-70"
                  />
                </div>
              </div>
            )}

            {accountType === 'department' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Department Name</label>
                  <input
                    type="text"
                    value={departmentName}
                    onChange={(e) => setDepartmentName(e.target.value)}
                    placeholder="College of Computer Studies"
                    required
                    disabled={isLoading || inviteLoading}
                    className="w-full px-4 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:opacity-70"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Department Code</label>
                  <input
                    type="text"
                    value={departmentCode}
                    onChange={(e) => setDepartmentCode(e.target.value.toUpperCase())}
                    placeholder="CCS"
                    required
                    disabled={isLoading || inviteLoading}
                    className="w-full px-4 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:opacity-70"
                  />
                </div>
              </div>
            )}

            {accountType === 'student' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Student ID</label>
                    <input
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="2026-0001"
                      required
                      disabled={isLoading || inviteLoading}
                      className="w-full px-4 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:opacity-70"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Course</label>
                    <input
                      type="text"
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      placeholder="BSIT"
                      required
                      disabled={isLoading || inviteLoading}
                      className="w-full px-4 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:opacity-70"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Year Level</label>
                    <input
                      type="number"
                      value={yearLevel}
                      onChange={(e) => setYearLevel(e.target.value)}
                      min="1"
                      max="6"
                      required
                      disabled={isLoading || inviteLoading}
                      className="w-full px-4 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:opacity-70"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Section</label>
                    <input
                      type="text"
                      value={section}
                      onChange={(e) => setSection(e.target.value)}
                      placeholder="A"
                      disabled={isLoading || inviteLoading}
                      className="w-full px-4 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:opacity-70"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  disabled={isLoading || inviteLoading}
                  className="w-full px-4 py-2.5 pr-11 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:opacity-70"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  required
                  disabled={isLoading || inviteLoading}
                  className="w-full px-4 py-2.5 pr-11 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition disabled:opacity-70"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition"
                >
                  {showConfirmPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || inviteLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg text-sm transition shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 flex items-center justify-center"
            >
              {isLoading
                ? 'Creating account...'
                : accountType === 'ssc'
                  ? 'Create SSC Account'
                  : accountType === 'department'
                    ? 'Create Department Account'
                    : 'Create Student Account'}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 transition"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default SignupPage;
