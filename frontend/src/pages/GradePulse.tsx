import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE } from '../config';
import { GraduationCap, Award, Calculator, Plus, CheckCircle, AlertTriangle } from 'lucide-react';

interface CourseRecord {
  id: string;
  courseCode: string;
  courseName: string;
  credits: number;
  targetGrade: string;
  currentMarks: number;
  attendancePercentage: number;
  totalClasses: number;
  attendedClasses: number;
}

interface SummaryData {
  totalCourses: number;
  totalCredits: number;
  avgMarks: number;
  estimatedGPA: number;
  overallAttendance: number;
}

export const GradePulse: React.FC = () => {
  const { token } = useAuth();
  const [courses, setCourses] = useState<CourseRecord[]>([]);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // New Course Form State
  const [courseCode, setCourseCode] = useState('');
  const [courseName, setCourseName] = useState('');
  const [credits, setCredits] = useState('3');
  const [targetGrade, setTargetGrade] = useState('A');
  const [currentMarks, setCurrentMarks] = useState('85');
  const [totalClasses, setTotalClasses] = useState('30');
  const [attendedClasses, setAttendedClasses] = useState('27');

  const fetchGradeData = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/gradepulse`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCourses(data.courses);
        setSummary(data.summary);
      }
    } catch (err) {
      console.error("Failed to load GradePulse metrics", err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/gradepulse`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data && active) {
          setCourses(data.courses);
          setSummary(data.summary);
        }
      })
      .catch(err => console.error("Failed to load GradePulse metrics", err))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseCode || !courseName) return;

    try {
      const res = await fetch(`${API_BASE}/gradepulse`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          courseCode,
          courseName,
          credits: Number(credits),
          targetGrade,
          currentMarks: Number(currentMarks),
          totalClasses: Number(totalClasses),
          attendedClasses: Number(attendedClasses)
        })
      });

      if (res.ok) {
        setShowModal(false);
        setCourseCode('');
        setCourseName('');
        fetchGradeData();
      }
    } catch (err) {
      console.error("Failed to save course grade record", err);
    }
  };

  const handleLogAttendance = async (courseId: string) => {
    try {
      const res = await fetch(`${API_BASE}/gradepulse/${courseId}/attendance`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ attended: true })
      });
      if (res.ok) {
        fetchGradeData();
      }
    } catch (err) {
      console.error("Failed to log attendance", err);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center items-center">
        <div className="h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-widest">
              Academic Intelligence
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight mt-1">
            GradePulse CGPA & Attendance Safe-Zone
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Track course marks, forecast target GPA, and calculate attendance safety thresholds.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm px-5 py-3 rounded-2xl shadow-lg shadow-indigo-600/30 transition duration-200"
        >
          <Plus className="h-5 w-5" /> Add Course Record
        </button>
      </div>

      {/* Summary KPI Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-3xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-xl -mr-6 -mt-6" />
            <div className="flex items-center gap-3 text-slate-400 text-xs font-medium">
              <GraduationCap className="h-5 w-5 text-indigo-400" /> Estimated CGPA
            </div>
            <div className="text-3xl font-black text-white mt-3">{summary.estimatedGPA} <span className="text-xs font-normal text-slate-400">/ 10.0</span></div>
            <span className="inline-block text-[11px] font-semibold text-emerald-400 mt-2">On track for Distinction</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-3xl relative overflow-hidden">
            <div className="flex items-center gap-3 text-slate-400 text-xs font-medium">
              <Award className="h-5 w-5 text-purple-400" /> Overall Mark Avg
            </div>
            <div className="text-3xl font-black text-white mt-3">{summary.avgMarks}%</div>
            <span className="inline-block text-[11px] font-semibold text-purple-400 mt-2">Weighted across {summary.totalCredits} credits</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-3xl relative overflow-hidden">
            <div className="flex items-center gap-3 text-slate-400 text-xs font-medium">
              <CheckCircle className="h-5 w-5 text-emerald-400" /> Total Attendance
            </div>
            <div className="text-3xl font-black text-emerald-400 mt-3">{summary.overallAttendance}%</div>
            <span className="inline-block text-[11px] font-semibold text-slate-400 mt-2">Above 75% Mandatory Limit</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-3xl relative overflow-hidden">
            <div className="flex items-center gap-3 text-slate-400 text-xs font-medium">
              <Calculator className="h-5 w-5 text-sky-400" /> Active Enrolled Courses
            </div>
            <div className="text-3xl font-black text-white mt-3">{summary.totalCourses}</div>
            <span className="inline-block text-[11px] font-semibold text-slate-400 mt-2">Semester 5 Current</span>
          </div>
        </div>
      )}

      {/* Courses List & Attendance Safety */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          Course Trackers & Safe-Zone Calculators
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {courses.map((course) => {
            // Calculate how many classes student can miss while maintaining 75%
            const maxMissable = Math.max(0, Math.floor((course.attendedClasses - 0.75 * course.totalClasses) / 0.75));

            return (
              <div key={course.id} className="bg-slate-950 border border-slate-800/80 rounded-2xl p-5 space-y-4 hover:border-slate-700 transition">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[10px] font-bold">
                      {course.courseCode} • {course.credits} Credits
                    </span>
                    <h4 className="text-base font-bold text-white mt-1">{course.courseName}</h4>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-purple-500/20 text-purple-300 text-xs font-extrabold border border-purple-500/30">
                    Target: {course.targetGrade}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-400">Current Score</span>
                    <span className="text-white font-bold">{course.currentMarks}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all"
                      style={{ width: `${course.currentMarks}%` }}
                    />
                  </div>
                </div>

                {/* Attendance Gauge */}
                <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs">
                  <div>
                    <div className="text-slate-400 text-[11px]">Attendance Rate</div>
                    <div className={`font-extrabold mt-0.5 ${course.attendancePercentage >= 75 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {course.attendancePercentage}% ({course.attendedClasses}/{course.totalClasses} classes)
                    </div>
                  </div>

                  <button
                    onClick={() => handleLogAttendance(course.id)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-indigo-300 font-semibold text-xs transition"
                  >
                    + Attend Class
                  </button>
                </div>

                {/* Safe-Zone Alert */}
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs flex items-center gap-2">
                  {maxMissable > 0 ? (
                    <>
                      <CheckCircle className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                      <span className="text-slate-300">
                        Safe-Zone: You can skip <strong className="text-emerald-400">{maxMissable} more classes</strong> & stay above 75%.
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-4 w-4 text-amber-400 flex-shrink-0" />
                      <span className="text-amber-300">
                        Caution: Must attend all upcoming lectures to stay above 75%!
                      </span>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal for adding new course */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl animate-scaleIn">
            <h3 className="text-xl font-bold text-white mb-4">Add New Course Record</h3>
            <form onSubmit={handleAddCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Course Code</label>
                <input
                  type="text"
                  placeholder="e.g. CS402"
                  value={courseCode}
                  onChange={e => setCourseCode(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Course Name</label>
                <input
                  type="text"
                  placeholder="e.g. Artificial Intelligence & Neural Networks"
                  value={courseName}
                  onChange={e => setCourseName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Credits</label>
                  <input
                    type="number"
                    value={credits}
                    onChange={e => setCredits(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Target Grade</label>
                  <select
                    value={targetGrade}
                    onChange={e => setTargetGrade(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="A+">A+ (90-100)</option>
                    <option value="A">A (80-89)</option>
                    <option value="B">B (70-79)</option>
                    <option value="C">C (60-69)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Current %</label>
                  <input
                    type="number"
                    value={currentMarks}
                    onChange={e => setCurrentMarks(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Classes Attended</label>
                  <input
                    type="number"
                    value={attendedClasses}
                    onChange={e => setAttendedClasses(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Total Held</label>
                  <input
                    type="number"
                    value={totalClasses}
                    onChange={e => setTotalClasses(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm font-semibold hover:bg-slate-750"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
