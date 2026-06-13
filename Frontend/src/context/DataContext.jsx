import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import {
  demoApplications,
  demoAssignments,
  demoCourses,
  demoJobs,
  demoSubmissions,
  demoUsers
} from '../data/demoData';

const DataContext = createContext(null);

const stripPassword = ({ password, ...user }) => user;
const makeId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;

export const DataProvider = ({ children }) => {
  const { user, token, mode } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState(() => demoUsers.map(stripPassword));
  const [courses, setCourses] = useState(demoCourses);
  const [assignments, setAssignments] = useState(demoAssignments);
  const [submissions, setSubmissions] = useState(demoSubmissions);
  const [jobs, setJobs] = useState(demoJobs);
  const [applications, setApplications] = useState(demoApplications);
  const [profile, setProfile] = useState(null);

  const [loading, setLoading] = useState({
    courses: false,
    assignments: false,
    submissions: false,
    jobs: false,
    applications: false,
    users: false,
    profile: false
  });

  const updateLoading = useCallback((resource, val) => {
    setLoading((prev) => ({ ...prev, [resource]: val }));
  }, []);

  // load courses for all roles
  useEffect(() => {
    const load = async () => {
      updateLoading('courses', true);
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
        // keep demo data
      } finally {
        updateLoading('courses', false);
      }
    };
    if (token) load();
  }, [token, updateLoading]);

  // load assignments for all roles
  useEffect(() => {
    const load = async () => {
      updateLoading('assignments', true);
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
        // keep demo data
      } finally {
        updateLoading('assignments', false);
      }
    };
    if (token) load();
  }, [token, updateLoading]);

  // load jobs for all roles
  useEffect(() => {
    const load = async () => {
      updateLoading('jobs', true);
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
        // keep demo data
      } finally {
        updateLoading('jobs', false);
      }
    };
    if (token) load();
  }, [token, updateLoading]);

  // load users — admin only
  useEffect(() => {
    const load = async () => {
      updateLoading('users', true);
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
        // keep demo data
      } finally {
        updateLoading('users', false);
      }
    };
    if (token && user?.role === 'admin') load();
  }, [token, user?.role, updateLoading]);

  // load profile
  useEffect(() => {
    const loadProfile = async () => {
      updateLoading('profile', true);
      try {
        const data = await apiRequest('/users/me', { token });
        setProfile(data);
      } catch (error) {
        console.error('Failed to load profile:', error);
      } finally {
        updateLoading('profile', false);
      }
    };

    if (token) loadProfile();
  }, [token, updateLoading]);

  // load student's own applications
  useEffect(() => {
    const load = async () => {
      updateLoading('applications', true);
      try {
        const data = await apiRequest('/jobs/applications/mine', { token });
        setApplications(data.map((app) => ({
          id: app._id,
          jobId: app.job?._id,
          status: app.status,
          coverLetter: app.coverLetter || '',
          appliedAt: app.createdAt,
          studentId: user?.id || user?._id
        })));
      } catch {
        // keep demo data
      } finally {
        updateLoading('applications', false);
      }
    };
    if (token && user?.role === 'student') load();
  }, [token, user?.role, user?.id, user?._id, updateLoading]);

  // load student's own submissions
  useEffect(() => {
    const load = async () => {
      updateLoading('submissions', true);
      try {
        const data = await apiRequest('/assignments/submissions/mine', { token });
        setSubmissions(data.map((s) => ({
          id: s._id,
          assignmentId: s.assignment?._id || s.assignment,
          studentId: user?.id || user?._id,
          answerText: s.answerText,
          score: s.score,
          feedback: s.feedback,
          status: s.status,
          submittedAt: s.submittedAt
        })));
      } catch {
        // keep demo data
      } finally {
        updateLoading('submissions', false);
      }
    };
    if (token && user?.role === 'student') load();
  }, [token, user?.role, user?.id, user?._id, updateLoading]);

  // load submissions for trainer/admin assignments
  useEffect(() => {
    const loadSubmissions = async () => {
      updateLoading('submissions', true);
      try {
        const relevantAssignments = assignments.filter(
          (a) =>
            user?.role === 'admin' ||
            String(a.trainerId) === String(user?.id) ||
            String(a.trainerId) === String(user?._id)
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
      } finally {
        updateLoading('submissions', false);
      }
    };

    if (token && (user?.role === 'trainer' || user?.role === 'admin') && assignments.length > 0) {
      loadSubmissions();
    }
  }, [token, user?.role, user?.id, user?._id, assignments, updateLoading]);

  // load all applications — admin only
  useEffect(() => {
    const load = async () => {
      updateLoading('applications', true);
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
        // keep demo data
      } finally {
        updateLoading('applications', false);
      }
    };
    if (token && user?.role === 'admin') load();
  }, [token, user?.role, updateLoading]);

  // add current user to users list
  useEffect(() => {
    if (user) {
      setUsers((current) => {
        if (current.some((c) => c.id === user.id || c.id === user._id)) return current;
        return [...current, user];
      });
    }
  }, [user]);

  // operations
  const enrollCourse = useCallback(async (courseId) => {
    try {
      await apiRequest(`/courses/${courseId}/enroll`, { method: 'POST', token });
      toast.success('Successfully enrolled in course!');
    } catch (err) {
      toast.warning('Demo Mode: Local state updated.');
    }
    setCourses((current) =>
      current.map((course) => {
        const userId = user?.id || user?._id;
        if (course.id !== courseId || course.enrolledStudents.includes(userId)) return course;
        return {
          ...course,
          enrolledStudents: [...course.enrolledStudents, userId],
          progress: { ...course.progress, [userId]: 5 }
        };
      })
    );
  }, [token, user, toast]);

  const createCourse = useCallback(async (courseForm) => {
    const tags = courseForm.tags.split(',').map((t) => t.trim()).filter(Boolean);
    const accent = courseForm.level === 'Advanced' ? '#7c3aed' : courseForm.level === 'Intermediate' ? '#0f766e' : '#e85d4f';
    const userId = user?.id || user?._id;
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
        trainerId: data.trainer?._id || data.trainer || userId,
        trainerName: data.trainer?.name || user?.name,
        modules: 0,
        enrolledStudents: [],
        progress: {},
        outcomes: [],
        tags: data.tags || tags,
        accent: data.accent || accent,
        status: data.status || 'active'
      }, ...prev]);
      toast.success('Course created successfully!');
    } catch {
      // demo fallback
      setCourses((prev) => [{
        id: makeId('course'),
        title: courseForm.title,
        category: courseForm.category,
        level: courseForm.level,
        description: courseForm.description,
        durationWeeks: Number(courseForm.durationWeeks),
        trainerId: userId,
        trainerName: user?.name,
        modules: 0,
        enrolledStudents: [],
        progress: {},
        outcomes: [],
        tags,
        accent,
        status: 'active'
      }, ...prev]);
      toast.warning('Demo Mode: Local course created.');
    }
  }, [token, user, toast]);

  const createAssignment = useCallback(async (assignment) => {
    const userId = user?.id || user?._id;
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
        trainerId: data.trainer?._id || data.trainer || userId
      }, ...prev]);
      toast.success('Assignment published successfully!');
    } catch {
      // demo fallback
      setAssignments((prev) => [{
        ...assignment,
        id: makeId('assignment'),
        trainerId: userId,
        maxScore: Number(assignment.maxScore),
        status: 'open'
      }, ...prev]);
      toast.warning('Demo Mode: Local assignment created.');
    }
  }, [token, user, toast]);

  const submitAssignment = useCallback(async (assignmentId, answerText) => {
    if (!answerText.trim()) return;
    const userId = user?.id || user?._id;
    try {
      const data = await apiRequest(`/assignments/${assignmentId}/submit`, {
        method: 'POST',
        token,
        body: { answerText }
      });
      setSubmissions((prev) => {
        const filtered = prev.filter((s) => !(s.assignmentId === assignmentId && s.studentId === userId));
        return [{
          id: data._id,
          assignmentId: data.assignment?._id || assignmentId,
          studentId: userId,
          answerText: data.answerText,
          score: data.score,
          feedback: data.feedback,
          status: data.status,
          submittedAt: data.submittedAt
        }, ...filtered];
      });
      toast.success('Assignment submitted successfully!');
    } catch {
      // demo fallback
      setSubmissions((prev) => {
        const exists = prev.some((s) => s.assignmentId === assignmentId && s.studentId === userId);
        if (exists) {
          return prev.map((s) =>
            s.assignmentId === assignmentId && s.studentId === userId
              ? { ...s, answerText, status: 'submitted', submittedAt: new Date().toISOString().slice(0, 10) }
              : s
          );
        }
        return [{ id: makeId('submission'), assignmentId, studentId: userId, answerText, status: 'submitted', submittedAt: new Date().toISOString().slice(0, 10) }, ...prev];
      });
      toast.warning('Demo Mode: Local submission recorded.');
    }
  }, [token, user, toast]);

  const evaluateSubmission = useCallback(async (submissionId, evaluation) => {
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
      toast.success('Evaluation saved successfully!');
    } catch {
      // demo fallback
      setSubmissions((current) =>
        current.map((s) =>
          s.id === submissionId
            ? { ...s, score: Number(evaluation.score), feedback: evaluation.feedback, status: evaluation.status }
            : s
        )
      );
      toast.warning('Demo Mode: Local evaluation updated.');
    }
  }, [token, toast]);

  const postJob = useCallback(async (job) => {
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
      toast.success('Job posted successfully!');
    } catch {
      // demo fallback
      setJobs((current) => [{
        ...job,
        id: makeId('job'),
        skills,
        status: 'open'
      }, ...current]);
      toast.warning('Demo Mode: Local job opening created.');
    }
  }, [token, toast]);

  const applyJob = useCallback(async (jobId, coverLetter) => {
    if (!coverLetter.trim()) {
      toast.error('Please enter a cover letter');
      return;
    }
    const userId = user?.id || user?._id;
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
          studentId: userId
        }];
      });
      toast.success('Job application submitted!');
    } catch {
      // demo fallback
      setApplications((current) => {
        const exists = current.some((app) => app.jobId === jobId && app.studentId === userId);
        if (exists) return current.map((app) => app.jobId === jobId && app.studentId === userId ? { ...app, coverLetter, status: 'applied' } : app);
        return [...current, { id: makeId('application'), jobId, studentId: userId, coverLetter, status: 'applied', appliedAt: new Date().toISOString().slice(0, 10) }];
      });
      toast.warning('Demo Mode: Local application recorded.');
    }
  }, [token, user, toast]);

  const value = useMemo(
    () => ({
      users,
      courses,
      assignments,
      submissions,
      jobs,
      applications,
      profile,
      loading,
      setProfile,
      enrollCourse,
      createCourse,
      createAssignment,
      submitAssignment,
      evaluateSubmission,
      postJob,
      applyJob
    }),
    [
      users,
      courses,
      assignments,
      submissions,
      jobs,
      applications,
      profile,
      loading,
      enrollCourse,
      createCourse,
      createAssignment,
      submitAssignment,
      evaluateSubmission,
      postJob,
      applyJob
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within DataProvider');
  }
  return context;
};
