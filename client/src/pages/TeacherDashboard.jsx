import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function TeacherDashboard() {
  const [exams, setExams] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'teacher') {
      navigate('/');
    }
    fetch('http://localhost:5000/api/exams')
      .then(res => res.json())
      .then(data => setExams(data))
      .catch(err => console.error(err));
  }, [navigate]);

  const [analyticsData, setAnalyticsData] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  const handleAnalytics = async (examId) => {
      setLoadingAnalytics(true);
      try {
          const res = await fetch(`http://localhost:5000/api/analytics/${examId}`, { method: 'POST' });
          const data = await res.json();
          if(data.success) {
              setAnalyticsData(data); // Store full data, not just image
          } else {
              alert(data.message || 'Failed to generate analytics');
          }
      } catch (err) {
          console.error(err);
          alert('Error generating analytics');
      } finally {
          setLoadingAnalytics(false);
      }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {analyticsData && (
          <div className="fixed inset-0 bg-black/50 overflow-y-auto h-full w-full flex items-center justify-center z-50 p-4" onClick={() => setAnalyticsData(null)}>
              <div className="bg-white p-6 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-2xl font-bold text-gray-900">Performance Analytics Report</h3>
                      <button onClick={() => setAnalyticsData(null)} className="text-gray-500 hover:text-red-500 text-2xl font-bold">&times;</button>
                  </div>
                  
                  {/* Group Analysis Image */}
                  <div className="mb-8">
                      <h4 className="text-lg font-semibold mb-2">Group Analysis</h4>
                      <img src={analyticsData.imageUrl} alt="Analytics Dashboard" className="w-full h-auto rounded shadow-sm border" />
                  </div>

                  {/* Individual Analysis Table */}
                  <div>
                      <h4 className="text-lg font-semibold mb-4">Individual Performance (Leaderboard)</h4>
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rank</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Percentile</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {analyticsData.individualData?.map((student, index) => (
                                    <tr key={index} className={index < 3 ? 'bg-yellow-50' : ''}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#{student.rank}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.studentId}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-bold">{student.score}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.percentile.toFixed(1)}%</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                      </div>
                  </div>
              </div>
          </div>
      )}
      {loadingAnalytics && (
           <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
               <div className="bg-white p-4 rounded-lg">Generating Analytics...</div>
           </div>
      )}
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-indigo-600">Teacher Dashboard</h1>
            </div>
            <div className="flex items-center">
               <button onClick={() => { localStorage.removeItem('user'); navigate('/'); }} className="text-gray-600 hover:text-gray-900">Logout</button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Your Exams</h2>
            <button 
                onClick={() => navigate('/exam/new')}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow transition flex items-center gap-2"
            >
              <span>+ Create New Exam</span>
            </button>
          </div>
          
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {exams.map(exam => (
              <div key={exam.id} className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg font-medium text-gray-900 truncate">{exam.title}</h3>
                  <div className="mt-2 text-sm text-gray-500">
                    <p>{exam.questions.length} Questions</p>
                    <p>Created: {new Date(exam.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="mt-4 flex space-x-3">
                    <button 
                        onClick={() => navigate(`/exam/edit/${exam.id}`)}
                        className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                    >
                        Edit
                    </button>
                    <button 
                        onClick={() => navigate('/results')}
                        className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                    >
                        View Results
                    </button>
                    <button
                        onClick={() => handleAnalytics(exam.id)}
                        className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                    >
                        Analytics
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {exams.length === 0 && (
                <div className="col-span-full text-center py-12 bg-white rounded-lg border-2 border-dashed border-gray-300">
                    <p className="text-gray-500">No exams created yet. Click the button above to start.</p>
                </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
