import { useEffect, useState, useMemo } from 'react';
import { apiRequest } from './api/client';
import { NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  UserCheck,
  Users,
  X
} from 'lucide-react';

import { useAuth } from './context/AuthContext';
import {
  demoApplications,
  demoAssignments,
  demoCourses,
  demoJobs,
  demoSubmissions,
  demoUsers,
  roleCopy
} from './data/demoData';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'trainer', 'student'] },
  { to: '/profile', label: 'Profile', icon: UserCheck, roles: ['admin', 'trainer', 'student'] },
  { to: '/courses', label: 'Courses', icon: BookOpen, roles: ['admin', 'trainer', 'student'] },
  { to: '/assignments', label: 'Assignments', icon: ClipboardCheck, roles: ['admin', 'trainer', 'student'] },
  { to: '/jobs', label: 'Jobs', icon: Briefcase, roles: ['admin', 'student'] },
  { to: '/people', label: 'People', icon: Users, roles: ['admin'] }
];

const emptyCourse = {
  title: '',
  category: '',
  level: 'Beginner',
  durationWeeks: 8,
  description: '',
  tags: ''
};

const emptyAssignment = {
  title: '',
  courseId: '',
  dueDate: '',
  maxScore: 100,
  instructions: ''
};

const emptyJob = {
  title: '',
  company: '',
  location: '',
  type: 'Full-time',
  salary: '',
  skills: '',
  deadline: '',
  description: '',
  eligibility: ''
};

const stripPassword = ({ password, ...user }) => user;
const makeId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
const formatDate = (date) =>
  new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(
    new Date(date)
  );

const getInitials = (name = '') =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export default function App() {
  const { user } = useAuth();

  if (!user) {
    return <AuthScreen />;
  }

  return <Workspace />;
}

function AuthScreen() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student'
  });

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
        navigate('/dashboard');
      } else {
        await register(form);
        alert('Registration successful. Please login.');
        setMode('login');
        setForm({ name: '', email: '', password: '', role: 'student' });
        return;
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-visual" aria-label="Smart learning visual">
        <img src="/learning-placement-hero.png" alt="" />
        <div className="auth-overlay">
          <div className="brand-mark">
            <GraduationCap size={26} />
            <span>SmartLearn Placement</span>
          </div>
          <div className="auth-copy">
            <p className="eyebrow">MERN stack capstone</p>
            <h1>Smart Student Learning & Placement Management System</h1>
            <p>
              A unified institute workspace for course progress, trainer evaluation, and placement
              pipelines.
            </p>
          </div>
          <div className="auth-stats" aria-label="Platform highlights">
            <span><strong>3</strong>Roles</span>
            <span><strong>12</strong>Week track</span>
            <span><strong>Live</strong>Jobs</span>
          </div>
        </div>
      </section>

      <section className="auth-panel" aria-label="Authentication">
        <div className="auth-card">
          <div className="mode-switch" role="tablist" aria-label="Authentication mode">
            <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>
              Login
            </button>
            <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>
              Register
            </button>
          </div>

          <form onSubmit={submit} className="auth-form">
            <div>
              <p className="eyebrow">Secure access</p>
              <h2>{mode === 'login' ? 'Welcome back' : 'Create account'}</h2>
              <p className="auth-hint">
                {mode === 'login'
                  ? 'Please log in with an account already registered in the system.'
                  : 'Register with your institute details to create a valid account.'}
              </p>
            </div>

            {mode === 'register' && (
              <label>
                Name
                <input value={form.name} onChange={(e) => updateForm('name', e.target.value)} placeholder="Your full name" required />
              </label>
            )}

            <label>
              Email
              <input type="email" value={form.email} onChange={(e) => updateForm('email', e.target.value)} placeholder="name@example.com" required />
            </label>

            <label>
              Password
              <input type="password" value={form.password} onChange={(e) => updateForm('password', e.target.value)} placeholder="Minimum 6 characters" required />
            </label>

            {mode === 'register' && (
              <>
                <div className="role-picker" aria-label="Account role">
                  {['student', 'trainer', 'admin'].map((role) => (
                    <button key={role} type="button" className={form.role === role ? 'active' : ''} onClick={() => updateForm('role', role)}>
                      {role}
                    </button>
                  ))}
                </div>

              </>
            )}

            {error && <p className="form-error">{error}</p>}

            <button className="primary-button" type="submit" disabled={loading}>
              <ShieldCheck size={18} />
              {loading ? 'Please wait' : mode === 'login' ? 'Login' : 'Create account'}
            </button>
          </form>

        </div>
      </section>
    </main>
  );
}

function Workspace() {
  
  const { user, logout, mode, token } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // all state initialized with demo data so student sees content immediately
  const [users, setUsers] = useState(() => demoUsers.map(stripPassword));
  const [courses, setCourses] = useState(demoCourses);
  const [assignments, setAssignments] = useState(demoAssignments);
  const [submissions, setSubmissions] = useState(demoSubmissions);
  const [jobs, setJobs] = useState(demoJobs);
  const [applications, setApplications] = useState(demoApplications);
  const [profile, setProfile] = useState(null);

  // load courses for all roles
  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiRequest('/courses', { token });
        setCourses(data.map((c) => ({
          id: c._id,
          title: c.title,
          category: c.category,
          level: c.level,
          description: c.description,
          durationWeeks: c.durationWeeks,
          trainerId: c.trainer?._id || c.trainer,
          trainerName: c.trainer?.name || '',
          modules: c.modules?.length || 0,
          enrolledStudents: (c.enrolledStudents || []).map((s) => s._id || s),
          progress: c.progress || {},
          outcomes: c.outcomes || [],
          tags: c.tags || [],
          accent: c.accent || '#0f766e',
          status: c.status
        })));
      } catch {
        // keep demo data on failure
      }
    };
    if (token) load();
  }, [token]);

  // load assignments for all roles
  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiRequest('/assignments', { token });
        setAssignments(data.map((a) => ({
          id: a._id,
          title: a.title,
          courseId: a.course?._id || (typeof a.course === 'string' ? a.course : ''),
          courseTitle: a.course?.title || '',
          dueDate: a.dueDate,
          instructions: a.instructions,
          maxScore: a.maxScore,
          status: a.status,
          trainerId: a.trainer?._id || a.trainer
        })));
      } catch {
        // keep demo data on failure
      }
    };
    if (token) load();
  }, [token]);

  // load jobs for all roles
  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiRequest('/jobs', { token });
        setJobs(data.map((j) => ({
          id: j._id,
          title: j.title,
          company: j.company,
          location: j.location,
          type: j.type,
          description: j.description,
          eligibility: j.eligibility,
          deadline: j.deadline,
          status: j.status,
          salary: j.salary || '',
          skills: j.skills || []
        })));
      } catch {
        // keep demo data on failure
      }
    };
    if (token) load();
  }, [token]);

  // load users — admin only
  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiRequest('/users', { token });
        setUsers(data.map((u) => ({
          id: u._id,
          name: u.name,
          email: u.email,
          role: u.role,
          skills: u.skills || [],
          avatarColor: u.avatarColor || '#2563eb'
        })));
      } catch {
        // keep demo data on failure
      }
    };
    if (token && user.role === 'admin') load();
  }, [token, user.role]);

  useEffect(() => {
  const loadProfile = async () => {
    try {
      const data = await apiRequest('/users/me', {
        token
      });

      setProfile(data);
    } catch (error) {
      console.error('Failed to load profile:', error);
    }
  };

  if (token) {
    loadProfile();
  }
}, [token]);

  // load student's own applications
  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiRequest('/jobs/applications/mine', { token });
        setApplications(data.map((app) => ({
          id: app._id,
          jobId: app.job?._id,
          status: app.status,
          coverLetter: app.coverLetter || '',
          appliedAt: app.createdAt,
          studentId: user.id || user._id
        })));
      } catch {
        // keep demo data on failure
      }
    };
    if (token && user.role === 'student') load();
  }, [token, user.role]);

  // load student's own submissions
  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiRequest('/assignments/submissions/mine', { token });
        setSubmissions(data.map((s) => ({
          id: s._id,
          assignmentId: s.assignment?._id || s.assignment,
          studentId: user.id || user._id,
          answerText: s.answerText,
          score: s.score,
          feedback: s.feedback,
          status: s.status,
          submittedAt: s.submittedAt
        })));
      } catch {
        // keep demo data on failure
      }
    };
    if (token && user.role === 'student') load();
  }, [token, user.role]);

  // load all submissions for trainer/admin assignments
  useEffect(() => {
    const loadSubmissions = async () => {
      try {
        const relevantAssignments = assignments.filter(
          (a) =>
            user.role === 'admin' ||
            String(a.trainerId) === String(user.id) ||
            String(a.trainerId) === String(user._id)
        );

        const allSubmissions = [];
        for (const a of relevantAssignments) {
          try {
            const data = await apiRequest(`/assignments/${a.id}/submissions`, { token });
            allSubmissions.push(
              ...data.map((s) => ({
                id: s._id,
                assignmentId: s.assignment?._id || s.assignment,
                studentId: s.student?._id || s.student,
                answerText: s.answerText,
                score: s.score,
                feedback: s.feedback,
                status: s.status,
                submittedAt: s.submittedAt
              }))
            );
          } catch (e) {
            console.error(`Failed to load submissions for assignment ${a.id}:`, e);
          }
        }

        setSubmissions((prev) => {
          const fetchedIds = allSubmissions.map((s) => s.id);
          const untouched = prev.filter((s) => !fetchedIds.includes(s.id));
          return [...untouched, ...allSubmissions];
        });
      } catch (error) {
        console.error('Failed to load submissions:', error);
      }
    };

    if (token && (user.role === 'trainer' || user.role === 'admin') && assignments.length > 0) {
      loadSubmissions();
    }
  }, [token, user.role, assignments.length]);

  // load all applications — admin only
  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiRequest('/jobs/applications', { token });
        setApplications(data.map((app) => ({
          id: app._id,
          jobId: app.job?._id || app.job,
          status: app.status,
          coverLetter: app.coverLetter || '',
          appliedAt: app.createdAt,
          studentId: app.student?._id || app.student
        })));
      } catch {
        // keep demo data on failure
      }
    };
    if (token && user.role === 'admin') load();
  }, [token, user.role]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    setUsers((current) => {
      if (current.some((c) => c.id === user.id)) return current;
      return [...current, user];
    });
  }, [user]);

  const availableNav = navItems.filter((item) => item.roles.includes(user.role));

  const enrollCourse = async (courseId) => {
    try {
      await apiRequest(`/courses/${courseId}/enroll`, { method: 'POST', token });
    } catch {
      // still update local state for demo mode
    }
    setCourses((current) =>
      current.map((course) => {
        if (course.id !== courseId || course.enrolledStudents.includes(user.id)) return course;
        return {
          ...course,
          enrolledStudents: [...course.enrolledStudents, user.id],
          progress: { ...course.progress, [user.id]: 5 }
        };
      })
    );
  };

  const createCourse = async (courseForm) => {
    const tags = courseForm.tags.split(',').map((t) => t.trim()).filter(Boolean);
    const accent = courseForm.level === 'Advanced' ? '#7c3aed' : courseForm.level === 'Intermediate' ? '#0f766e' : '#e85d4f';
    try {
      const data = await apiRequest('/courses', {
        method: 'POST',
        token,
        body: {
          title: courseForm.title,
          category: courseForm.category,
          level: courseForm.level,
          description: courseForm.description,
          durationWeeks: Number(courseForm.durationWeeks),
          tags
        }
      });
      setCourses((prev) => [{
        id: data._id,
        title: data.title,
        category: data.category,
        level: data.level,
        description: data.description,
        durationWeeks: data.durationWeeks,
        trainerId: data.trainer?._id || data.trainer || user.id,
        trainerName: data.trainer?.name || user.name,
        modules: 0,
        enrolledStudents: [],
        progress: {},
        outcomes: [],
        tags: data.tags || tags,
        accent: data.accent || accent,
        status: data.status || 'active'
      }, ...prev]);
    } catch {
      // demo fallback
      setCourses((prev) => [{
        id: makeId('course'),
        title: courseForm.title,
        category: courseForm.category,
        level: courseForm.level,
        description: courseForm.description,
        durationWeeks: Number(courseForm.durationWeeks),
        trainerId: user.id,
        trainerName: user.name,
        modules: 0,
        enrolledStudents: [],
        progress: {},
        outcomes: [],
        tags,
        accent,
        status: 'active'
      }, ...prev]);
    }
  };

  const createAssignment = async (assignment) => {
    try {
      const data = await apiRequest('/assignments', {
        method: 'POST',
        token,
        body: {
          title: assignment.title,
          course: assignment.courseId,
          instructions: assignment.instructions,
          dueDate: assignment.dueDate,
          maxScore: Number(assignment.maxScore)
        }
      });
      setAssignments((prev) => [{
        id: data._id,
        title: data.title,
        courseId: data.course?._id || assignment.courseId,
        instructions: data.instructions,
        dueDate: data.dueDate,
        maxScore: data.maxScore,
        status: data.status,
        trainerId: data.trainer?._id || data.trainer || user.id
      }, ...prev]);
    } catch {
      // demo fallback
      setAssignments((prev) => [{
        ...assignment,
        id: makeId('assignment'),
        trainerId: user.id,
        maxScore: Number(assignment.maxScore),
        status: 'open'
      }, ...prev]);
    }
  };

  const submitAssignment = async (assignmentId, answerText) => {
    if (!answerText.trim()) return;
    try {
      const data = await apiRequest(`/assignments/${assignmentId}/submit`, {
        method: 'POST',
        token,
        body: { answerText }
      });
      setSubmissions((prev) => {
        const filtered = prev.filter((s) => !(s.assignmentId === assignmentId && s.studentId === (user.id || user._id)));
        return [{
          id: data._id,
          assignmentId: data.assignment?._id || assignmentId,
          studentId: user.id || user._id,
          answerText: data.answerText,
          score: data.score,
          feedback: data.feedback,
          status: data.status,
          submittedAt: data.submittedAt
        }, ...filtered];
      });
    } catch {
      // demo fallback
      setSubmissions((prev) => {
        const exists = prev.some((s) => s.assignmentId === assignmentId && s.studentId === user.id);
        if (exists) {
          return prev.map((s) =>
            s.assignmentId === assignmentId && s.studentId === user.id
              ? { ...s, answerText, status: 'submitted', submittedAt: new Date().toISOString().slice(0, 10) }
              : s
          );
        }
        return [{ id: makeId('submission'), assignmentId, studentId: user.id, answerText, status: 'submitted', submittedAt: new Date().toISOString().slice(0, 10) }, ...prev];
      });
    }
  };

  const evaluateSubmission = async (submissionId, evaluation) => {
    try {
      const data = await apiRequest(`/assignments/submissions/${submissionId}/evaluate`, {
        method: 'PATCH',
        token,
        body: {
          score: Number(evaluation.score),
          feedback: evaluation.feedback,
          status: evaluation.status
        }
      });
      setSubmissions((current) =>
        current.map((s) =>
          s.id === submissionId
            ? {
                ...s,
                score: data.score,
                feedback: data.feedback,
                status: data.status
              }
            : s
        )
      );
    } catch {
      // demo fallback
      setSubmissions((current) =>
        current.map((s) =>
          s.id === submissionId
            ? { ...s, score: Number(evaluation.score), feedback: evaluation.feedback, status: evaluation.status }
            : s
        )
      );
    }
  };

  const postJob = async (job) => {
    const skills = job.skills.split(',').map((s) => s.trim()).filter(Boolean);
    try {
      const data = await apiRequest('/jobs', {
        method: 'POST',
        token,
        body: {
          title: job.title,
          company: job.company,
          location: job.location,
          type: job.type,
          salary: job.salary,
          deadline: job.deadline,
          skills,
          eligibility: job.eligibility,
          description: job.description
        }
      });
      setJobs((current) => [{
        id: data._id,
        title: data.title,
        company: data.company,
        location: data.location,
        type: data.type,
        salary: data.salary || '',
        skills: data.skills || skills,
        deadline: data.deadline,
        description: data.description,
        eligibility: data.eligibility,
        status: data.status || 'open'
      }, ...current]);
    } catch {
      // demo fallback
      setJobs((current) => [{
        ...job,
        id: makeId('job'),
        skills,
        status: 'open'
      }, ...current]);
    }
  };

  const applyJob = async (jobId, coverLetter) => {
    if (!coverLetter.trim()) {
      alert('Please enter a cover letter');
      return;
    }
    try {
      const data = await apiRequest(`/jobs/${jobId}/apply`, {
        method: 'POST',
        token,
        body: { coverLetter }
      });
      setApplications((current) => {
        const exists = current.some((app) => app.jobId === jobId);
        if (exists) return current.map((app) => app.jobId === jobId ? { ...app, status: data.status, coverLetter } : app);
        return [...current, {
          id: data._id,
          jobId: data.job?._id || jobId,
          status: data.status,
          coverLetter: data.coverLetter,
          appliedAt: data.createdAt,
          studentId: user.id || user._id
        }];
      });
    } catch {
      // demo fallback
      setApplications((current) => {
        const exists = current.some((app) => app.jobId === jobId && app.studentId === user.id);
        if (exists) return current.map((app) => app.jobId === jobId && app.studentId === user.id ? { ...app, coverLetter, status: 'applied' } : app);
        return [...current, { id: makeId('application'), jobId, studentId: user.id, coverLetter, status: 'applied', appliedAt: new Date().toISOString().slice(0, 10) }];
      });
    }
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="logo-tile"><GraduationCap size={24} /></div>
          <div>
            <strong>SmartLearn</strong>
            <span>Placement Suite</span>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {availableNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'active' : '')}>
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="mode-pill">
            <Sparkles size={15} />
            {mode === 'live' ? 'Live API' : 'Demo mode'}
          </div>
          <button className="ghost-button" type="button" onClick={logout} title="Logout">
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <button
            className="icon-button mobile-only"
            type="button"
            onClick={() => setSidebarOpen((c) => !c)}
            title={sidebarOpen ? 'Close menu' : 'Open menu'}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div>
            <p className="eyebrow">{user.role}</p>
            <h2>{pageTitle(location.pathname)}</h2>
          </div>
          <div className="topbar-user">
            <div className="avatar" style={{ backgroundColor: user.avatarColor || '#0f766e' }}>
              {getInitials(user.name)}
            </div>
            <div>
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
          </div>
        </header>

        <main className="content-area">
          <Routes>
           
<Route
  path="/profile"
  element={
    <ProfilePage
      profile={profile}
      setProfile={setProfile}
      token={token}
    />
  }
/>
            <Route
              path="/dashboard"
              element={
                <Dashboard
                  applications={applications}
                  assignments={assignments}
                  courses={courses}
                  jobs={jobs}
                  submissions={submissions}
                  users={users}
                />
              }
            />
            <Route
              path="/courses"
              element={<CoursesPage courses={courses} onCreate={createCourse} onEnroll={enrollCourse} />}
            />
            <Route
              path="/assignments"
              element={
                <AssignmentsPage
                  assignments={assignments}
                  courses={courses}
                  submissions={submissions}
                  users={users}
                  onCreate={createAssignment}
                  onEvaluate={evaluateSubmission}
                  onSubmit={submitAssignment}
                />
              }
            />
            <Route
              path="/jobs"
              element={
                user.role === 'trainer' ? (
                  <Navigate to="/dashboard" replace />
                ) : (
                  <JobsPage jobs={jobs} applications={applications} onApply={applyJob} onPost={postJob} />
                )
              }
            />
            <Route
              path="/people"
              element={
                user.role === 'admin' ? (
                  <PeoplePage users={users} courses={courses} applications={applications} />
                ) : (
                  <Navigate to="/dashboard" replace />
                )
              }
            />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function Dashboard({ applications, assignments, courses, jobs, submissions, users }) {
  const { user } = useAuth();
  const copy = roleCopy[user.role];
  const trainerCourses = courses.filter((c) => c.trainerId === user.id);
  const studentCourses = courses.filter((c) => (c.enrolledStudents || []).includes(user.id));
  const myApplications = applications.filter((a) => a.studentId === user.id);
  const pendingSubmissions = submissions.filter((s) => s.status === 'submitted');
  const enrolledCount = trainerCourses.reduce((t, c) => t + (c.enrolledStudents || []).length, 0);
  const averageProgress =
    studentCourses.length === 0
      ? 0
      : Math.round(
          studentCourses.reduce((t, c) => t + ((c.progress || {})[user.id] || 0), 0) / studentCourses.length
        );

  const metrics = {
    admin: [
      { label: 'Active users', value: users.length, detail: 'Across all roles', icon: Users },
      { label: 'Courses', value: courses.length, detail: 'Learning tracks', icon: BookOpen },
      { label: 'Open jobs', value: jobs.filter((j) => j.status === 'open').length, detail: 'Placement posts', icon: Briefcase },
      { label: 'Applications', value: applications.length, detail: 'Student activity', icon: UserCheck }
    ],
    trainer: [
      { label: 'My courses', value: trainerCourses.length, detail: 'Owned tracks', icon: BookOpen },
      { label: 'Learners', value: enrolledCount, detail: 'Currently enrolled', icon: Users },
      { label: 'Assignments', value: assignments.filter((a) => a.trainerId === user.id).length, detail: 'Created by you', icon: ClipboardCheck },
      { label: 'Pending reviews', value: pendingSubmissions.length, detail: 'Awaiting evaluation', icon: Star }
    ],
    student: [
      { label: 'Enrolled', value: studentCourses.length, detail: 'Active courses', icon: BookOpen },
      { label: 'Progress', value: `${averageProgress}%`, detail: 'Average completion', icon: BarChart3 },
      { label: 'Assignments', value: assignments.length, detail: 'Open tasks', icon: ClipboardCheck },
      { label: 'Applications', value: myApplications.length, detail: 'Placement pipeline', icon: Briefcase }
    ]
  };

  return (
    <div className="page-grid">
      <section className="role-hero">
        <div>
          <p className="eyebrow">Today</p>
          <h1>{copy.title}</h1>
          <p>{copy.intro}</p>
        </div>
        <div className="hero-focus">
          <Target size={24} />
          <span>{focusLine(user.role, pendingSubmissions.length, jobs.length)}</span>
        </div>
      </section>

      <section className="metric-grid" aria-label="Role metrics">
        {metrics[user.role].map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </section>

      <section className="split-grid">
        <div className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Learning pulse</p>
              <h3>Course progress</h3>
            </div>
          </div>
          <div className="progress-list">
            {(user.role === 'student' ? studentCourses : courses.slice(0, 4)).map((course) => (
              <ProgressRow
                key={course.id}
                label={course.title}
                value={user.role === 'student' ? (course.progress || {})[user.id] || 0 : enrollmentHealth(course)}
                accent={course.accent}
              />
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Placement</p>
              <h3>Application pipeline</h3>
            </div>
          </div>
          <div className="pipeline">
            {['applied', 'shortlisted', 'interview', 'selected'].map((status) => (
              <div key={status}>
                <strong>
                  {applications.filter((a) =>
                    user.role === 'student'
                      ? a.studentId === user.id && a.status === status
                      : a.status === status
                  ).length}
                </strong>
                <span>{status}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function CoursesPage({ courses, onCreate, onEnroll }) {
  const { user } = useAuth();
  const [filter, setFilter] = useState('All');
  const [form, setForm] = useState(emptyCourse);
  const categories = ['All', ...new Set(courses.map((c) => c.category).filter(Boolean))];
  const visibleCourses = courses.filter((c) => filter === 'All' || c.category === filter);
  const canCreate = user.role === 'admin' || user.role === 'trainer';

  const submit = (event) => {
    event.preventDefault();
    onCreate(form);
    setForm(emptyCourse);
  };

  return (
    <div className="page-stack">
      <div className="toolbar">
        <div>
          <p className="eyebrow">Course management</p>
          <h1>Learning tracks</h1>
        </div>
        <div className="segmented">
          {categories.map((category) => (
            <button key={category} type="button" className={filter === category ? 'active' : ''} onClick={() => setFilter(category)}>
              {category}
            </button>
          ))}
        </div>
      </div>

      {canCreate && (
        <form className="wide-form" onSubmit={submit}>
          <div>
            <p className="eyebrow">Create course</p>
            <h3>New learning track</h3>
          </div>
          <div className="form-grid">
            <label>
              Title
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Full Stack Foundations" required />
            </label>
            <label>
              Category
              <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Web Development" required />
            </label>
            <label>
              Level
              <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </label>
            <label>
              Weeks
              <input type="number" min="1" value={form.durationWeeks} onChange={(e) => setForm({ ...form, durationWeeks: e.target.value })} />
            </label>
            <label className="span-2">
              Description
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What students will learn and build" required />
            </label>
            <label>
              Tags
              <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="React, API, MongoDB" />
            </label>
          </div>
          <button className="primary-button compact" type="submit">
            <Plus size={17} />
            Create
          </button>
        </form>
      )}

      <div className="card-grid">
        {visibleCourses.map((course) => (
          <CourseCard key={course.id} course={course} onEnroll={onEnroll} />
        ))}
      </div>
    </div>
  );
}

function CourseCard({ course, onEnroll }) {
  const { user } = useAuth();
  const enrolled = (course.enrolledStudents || []).includes(user.id);
  const progress = (course.progress || {})[user.id] || 0;

  return (
    <article className="course-card" style={{ '--accent': course.accent }}>
      <div className="card-topline">
        <span>{course.category}</span>
        <strong>{course.level}</strong>
      </div>
      <h3>{course.title}</h3>
      <p>{course.description}</p>
      <div className="chip-row">
        {(course.tags || []).map((tag) => <span key={tag}>{tag}</span>)}
      </div>
      <div className="course-meta">
        <span><CalendarDays size={15} />{course.durationWeeks} weeks</span>
        <span><Users size={15} />{(course.enrolledStudents || []).length} enrolled</span>
      </div>
      {user.role === 'student' && (
        <>
          {enrolled ? (
            <ProgressRow label="My progress" value={progress} accent={course.accent} compact />
          ) : (
            <button className="secondary-button" type="button" onClick={() => onEnroll(course.id)}>
              <CheckCircle2 size={17} />
              Enroll
            </button>
          )}
        </>
      )}
    </article>
  );
}

function AssignmentsPage({ assignments, courses, submissions, users, onCreate, onEvaluate, onSubmit }) {
  const { user } = useAuth();
  const userId = user.id || user._id;

  const trainerCourses = useMemo(() => {
    return user.role === 'trainer'
      ? courses.filter((c) =>
          String(c.trainerId) === String(user.id) ||
          String(c.trainerId) === String(user._id)
        )
      : courses;
  }, [courses, user.id, user._id, user.role]);

  const canCreate = user.role === 'admin' || user.role === 'trainer';

  const [form, setForm] = useState({ ...emptyAssignment, courseId: trainerCourses[0]?.id || '' });

  // whenever the course list changes (async load), ensure courseId is always valid
  useEffect(() => {
    if (trainerCourses.length === 0) return;
    const ids = trainerCourses.map((c) => c.id);
    setForm((f) => ({
      ...f,
      courseId: ids.includes(f.courseId) ? f.courseId : trainerCourses[0].id
    }));
  }, [trainerCourses]);

  const enrolledCourseIds = courses
    .filter((c) => (c.enrolledStudents || []).includes(userId))
    .map((c) => c.id);

  const visibleAssignments =
    user.role === 'trainer'
      ? assignments.filter((a) =>
          String(a.trainerId) === String(user.id) ||
          String(a.trainerId) === String(user._id)
        )
      : user.role === 'student'
      ? assignments.filter((a) => enrolledCourseIds.includes(a.courseId))
      : assignments;

  const submit = (event) => {
    event.preventDefault();
    onCreate(form);
    setForm({ ...emptyAssignment, courseId: trainerCourses[0]?.id || '' });
  };

  return (
    <div className="page-stack">
      <div className="toolbar">
        <div>
          <p className="eyebrow">Assignment system</p>
          <h1>Tasks and evaluation</h1>
        </div>
      </div>

      {canCreate && (
        <form className="wide-form" onSubmit={submit}>
          <div>
            <p className="eyebrow">Create assignment</p>
            <h3>Trainer task builder</h3>
          </div>
          <div className="form-grid">
            <label>
              Title
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Build a dashboard" required />
            </label>
            <label>
              Course
              {trainerCourses.length === 0 ? (
                <div style={{ padding: '0.5rem', color: '#666', fontStyle: 'italic' }}>
                  No courses available. Create a course first!
                </div>
              ) : (
                <select value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} required>
                  {trainerCourses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              )}
            </label>
            <label>
              Due date
              <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} required />
            </label>
            <label>
              Score
              <input type="number" min="1" value={form.maxScore} onChange={(e) => setForm({ ...form, maxScore: e.target.value })} />
            </label>
            <label className="span-2">
              Instructions
              <textarea value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} placeholder="Submission expectations and rubric" required />
            </label>
          </div>
          <button className="primary-button compact" type="submit" disabled={trainerCourses.length === 0}>
            <Plus size={17} />
            Publish
          </button>
        </form>
      )}

      <div className="assignment-list">
        {visibleAssignments.map((assignment) => {
          const course = courses.find((c) => c.id === assignment.courseId || c.id === String(assignment.courseId));
          const displayCourseName = course?.title || assignment.courseTitle || 'Unknown Course';
          const assignmentSubmissions = submissions.filter((s) => s.assignmentId === assignment.id);
          return (
            <AssignmentItem
              key={assignment.id}
              assignment={assignment}
              course={{ ...course, title: displayCourseName }}
              submissions={assignmentSubmissions}
              users={users}
              onEvaluate={onEvaluate}
              onSubmit={onSubmit}
            />
          );
        })}
      </div>
    </div>
  );
}

function AssignmentItem({ assignment, course, submissions, users, onEvaluate, onSubmit }) {
  const { user } = useAuth();
  const userId = user.id || user._id;
  const existing = submissions.find((s) => s.studentId === userId);
  const [answerText, setAnswerText] = useState(existing?.answerText || '');

  return (
    <article className="assignment-item">
      <div className="assignment-main">
        <div className="badge-icon"><ClipboardCheck size={20} /></div>
        <div>
          <div className="card-topline">
            <span>{course?.title || assignment.courseTitle || 'Course'}</span>
            <strong>Due {formatDate(assignment.dueDate)}</strong>
          </div>
          <h3>{assignment.title}</h3>
          <p>{assignment.instructions}</p>
          <div className="chip-row">
            <span>{assignment.maxScore} marks</span>
            <span>{assignment.status}</span>
          </div>
        </div>
      </div>

      {user.role === 'student' && (
        <div className="submission-box">
          {existing && (
            <div className={`status-note ${existing.status}`}>
              <strong>{existing.status}</strong>
              {existing.score !== undefined && <span>{existing.score}/{assignment.maxScore}</span>}
              {existing.feedback && <p>{existing.feedback}</p>}
            </div>
          )}
          <textarea
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            placeholder="Paste your GitHub link, notes, or submission details"
          />
          <button className="primary-button compact" type="button" onClick={() => onSubmit(assignment.id, answerText)}>
            <Send size={16} />
            Submit
          </button>
        </div>
      )}

      {(user.role === 'trainer' || user.role === 'admin') && (
        <div className="review-list">
          {submissions.length === 0 ? (
            <p className="muted">No submissions yet.</p>
          ) : (
            submissions.map((submission) => {
              const student = users.find((u) => u.id === submission.studentId);
              return (
                <ReviewRow
                  key={submission.id}
                  assignment={assignment}
                  submission={submission}
                  student={student}
                  onEvaluate={onEvaluate}
                />
              );
            })
          )}
        </div>
      )}
    </article>
  );
}

function ReviewRow({ assignment, submission, student, onEvaluate }) {
  const [evaluation, setEvaluation] = useState({
    score: submission.score || assignment.maxScore,
    feedback: submission.feedback || '',
    status: submission.status === 'needs-revision' ? 'needs-revision' : 'evaluated'
  });

  return (
    <div className="review-row">
      <div className="avatar mini" style={{ backgroundColor: student?.avatarColor || '#0f766e' }}>
        {getInitials(student?.name || 'ST')}
      </div>
      <div>
        <strong>{student?.name || 'Student'}</strong>
        <p>{submission.answerText}</p>
        <div className="evaluation-form">
          <input type="number" min="0" max={assignment.maxScore} value={evaluation.score} onChange={(e) => setEvaluation({ ...evaluation, score: e.target.value })} />
          <select value={evaluation.status} onChange={(e) => setEvaluation({ ...evaluation, status: e.target.value })}>
            <option value="evaluated">Evaluated</option>
            <option value="needs-revision">Needs revision</option>
          </select>
          <input value={evaluation.feedback} onChange={(e) => setEvaluation({ ...evaluation, feedback: e.target.value })} placeholder="Feedback" />
          <button className="secondary-button compact" type="button" onClick={() => onEvaluate(submission.id, evaluation)}>
            <CheckCircle2 size={15} />
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function JobsPage({ jobs, applications, onApply, onPost }) {
  const { user } = useAuth();
  const [form, setForm] = useState(emptyJob);
  const [drafts, setDrafts] = useState({});
  const canPost = user.role === 'admin';

  const submit = (event) => {
    event.preventDefault();
    onPost(form);
    setForm(emptyJob);
  };

  return (
    <div className="page-stack">
      <div className="toolbar">
        <div>
          <p className="eyebrow">Job portal</p>
          <h1>Placement opportunities</h1>
        </div>
      </div>

      {canPost && (
        <form className="wide-form" onSubmit={submit}>
          <div>
            <p className="eyebrow">Post job</p>
            <h3>Placement opening</h3>
          </div>
          <div className="form-grid">
            <label>Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Junior MERN Developer" required /></label>
            <label>Company<input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company name" required /></label>
            <label>Location<input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Hyderabad" required /></label>
            <label>
              Type
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option>Full-time</option><option>Internship</option><option>Part-time</option><option>Contract</option>
              </select>
            </label>
            <label>Salary<input value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} placeholder="4.5 LPA - 6 LPA" /></label>
            <label>Deadline<input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} required /></label>
            <label>Skills<input value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="React, Node.js, MongoDB" /></label>
            <label>Eligibility<input value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} placeholder="Project portfolio and JS fundamentals" required /></label>
            <label className="span-2">Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Role summary and expectations" required /></label>
          </div>
          <button className="primary-button compact" type="submit"><Plus size={17} />Post job</button>
        </form>
      )}

      <div className="job-grid">
        {jobs.map((job) => {
          const application = applications.find((a) => a.jobId === job.id && a.studentId === user.id);
          return (
            <article key={job.id} className="job-card">
              <div className="card-topline">
                <span>{job.type}</span>
                <strong>{job.status}</strong>
              </div>
              <h3>{job.title}</h3>
              <p className="company-line">{job.company} - {job.location}</p>
              <p>{job.description}</p>
              <div className="chip-row">
                {(job.skills || []).map((skill) => <span key={skill}>{skill}</span>)}
              </div>
              <div className="job-meta">
                <span>{job.salary}</span>
                <span>Apply by {formatDate(job.deadline)}</span>
              </div>
              {user.role === 'student' && (
                <div className="apply-box">
                  {application && (
                    <div className={`status-note ${application.status}`}>
                      <strong>{application.status}</strong>
                      <span>{application.appliedAt ? formatDate(application.appliedAt) : 'Updated'}</span>
                    </div>
                  )}
                  <textarea
                    value={drafts[job.id] || application?.coverLetter || ''}
                    onChange={(e) => setDrafts({ ...drafts, [job.id]: e.target.value })}
                    placeholder="Write a short cover note"
                  />
                  <button className="primary-button compact" type="button" onClick={() => onApply(job.id, drafts[job.id] || application?.coverLetter || '')}>
                    <ArrowRight size={16} />
                    Apply
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

function PeoplePage({ users, courses, applications }) {
  return (
    <div className="page-stack">
      <div className="toolbar">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>People and roles</h1>
        </div>
      </div>
      <div className="people-grid">
        {users.map((person) => {
          const ownedCourses = courses.filter((c) => c.trainerId === person.id).length;
          const enrolledCourses = courses.filter((c) => (c.enrolledStudents || []).includes(person.id)).length;
          const personApplications = applications.filter((a) => a.studentId === person.id).length;
          return (
            <article key={person.id} className="person-card">
              <div className="person-head">
                <div className="avatar" style={{ backgroundColor: person.avatarColor || '#0f766e' }}>
                  {getInitials(person.name)}
                </div>
                <div>
                  <h3>{person.name}</h3>
                  <p>{person.email}</p>
                </div>
              </div>
              <span className="role-badge">{person.role}</span>
              <div className="person-stats">
                <span>{ownedCourses} owned</span>
                <span>{enrolledCourses} enrolled</span>
                <span>{personApplications} applications</span>
              </div>
              <div className="chip-row">
                {(person.skills || []).map((skill) => <span key={skill}>{skill}</span>)}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function ProfilePage({ profile, setProfile, token }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: '', bio: '', skills: '' });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name || '',
        bio: profile.bio || '',
        skills: (profile.skills || []).join(', ')
      });
    }
  }, [profile]);

  const saveProfile = async () => {
    setSaving(true);
    setSaved(false);
    try {
      const updated = await apiRequest('/users/me', {
        method: 'PATCH',
        token,
        body: {
          name: form.name,
          bio: form.bio,
          skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean)
        }
      });
      setProfile(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  };

  const displayProfile = profile || user;
  const roleColors = { admin: '#2563eb', trainer: '#0f766e', student: '#c2410c' };
  const avatarBg = displayProfile?.avatarColor || roleColors[user.role] || '#0f766e';
  const skillList = form.skills.split(',').map((s) => s.trim()).filter(Boolean);

  return (
    <div className="profile-page">
      <div className="profile-hero-card">
        <div className="profile-avatar-wrap">
          <div className="profile-avatar" style={{ backgroundColor: avatarBg }}>
            {getInitials(displayProfile?.name || user.name)}
          </div>
          <div className="profile-avatar-ring" style={{ borderColor: avatarBg }} />
        </div>
        <div className="profile-hero-info">
          <span className="profile-role-badge" style={{ backgroundColor: avatarBg }}>
            {user.role}
          </span>
          <h1>{displayProfile?.name || user.name}</h1>
          <p className="profile-email">{displayProfile?.email || user.email}</p>
          {displayProfile?.bio && <p className="profile-bio-display">{displayProfile.bio}</p>}
        </div>
        <div className="profile-hero-stats">
          <div>
            <strong>{skillList.length || (displayProfile?.skills || []).length}</strong>
            <span>Skills</span>
          </div>
          <div>
            <strong>{user.role === 'admin' ? 'All' : user.role === 'trainer' ? 'Trainer' : 'Student'}</strong>
            <span>Access</span>
          </div>
          <div>
            <strong>{displayProfile?.instituteId || '—'}</strong>
            <span>Institute ID</span>
          </div>
        </div>
      </div>

      <div className="profile-body">
        <div className="profile-edit-card">
          <div className="profile-section-title">
            <div className="profile-section-icon"><UserCheck size={18} /></div>
            <h3>Edit Profile</h3>
          </div>
          <div className="profile-form">
            <label>
              Full Name
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" />
            </label>
            <label>
              Bio
              <textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Tell us about yourself..."
                style={{ minHeight: '80px' }}
              />
            </label>
            <label>
              Skills
              <input value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="React, Node.js, MongoDB" />
            </label>
          </div>
          <div className="profile-actions">
            <button className="primary-button" onClick={saveProfile} disabled={saving}>
              {saving ? 'Saving...' : saved ? '✓ Saved' : 'Save Changes'}
            </button>
          </div>
        </div>

        <div className="profile-info-card">
          <div className="profile-section-title">
            <div className="profile-section-icon"><Star size={18} /></div>
            <h3>Skills & Info</h3>
          </div>
          <div className="profile-skills-list">
            {(skillList.length ? skillList : displayProfile?.skills || []).map((skill) => (
              <span key={skill} className="profile-skill-chip">{skill}</span>
            ))}
            {!skillList.length && !(displayProfile?.skills || []).length && (
              <p className="muted">No skills added yet.</p>
            )}
          </div>
          <div className="profile-info-rows">
            <div className="profile-info-row">
              <span>Email</span>
              <strong>{displayProfile?.email || user.email}</strong>
            </div>
            <div className="profile-info-row">
              <span>Role</span>
              <strong style={{ textTransform: 'capitalize' }}>{user.role}</strong>
            </div>
            {displayProfile?.instituteId && (
              <div className="profile-info-row">
                <span>Institute ID</span>
                <strong>{displayProfile.instituteId}</strong>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ detail, icon: Icon, label, value }) {
  return (
    <article className="metric-card">
      <div className="metric-icon"><Icon size={20} /></div>
      <strong>{value}</strong>
      <span>{label}</span>
      <p>{detail}</p>
    </article>
  );
}

function ProgressRow({ accent, compact, label, value }) {
  return (
    <div className={`progress-row ${compact ? 'compact' : ''}`}>
      <div>
        <span>{label}</span>
        <strong>{value}%</strong>
      </div>
      <div className="progress-track" aria-hidden="true">
        <span style={{ width: `${Math.min(100, value)}%`, backgroundColor: accent }} />
      </div>
    </div>
  );
}

function pageTitle(pathname) {
  if (pathname.includes('profile')) return 'Profile';
  if (pathname.includes('courses')) return 'Courses';
  if (pathname.includes('assignments')) return 'Assignments';
  if (pathname.includes('jobs')) return 'Jobs';
  if (pathname.includes('people')) return 'People';
  return 'Dashboard';
}

function enrollmentHealth(course) {
  return Math.min(100, Math.max(12, (course.enrolledStudents || []).length * 22));
}

function focusLine(role, pendingReviews, jobCount) {
  if (role === 'admin') return `${jobCount} job openings are visible to placement-ready students.`;
  if (role === 'trainer') return `${pendingReviews} submissions are waiting for review.`;
  return 'Complete pending assignments and keep applications moving.';
}
