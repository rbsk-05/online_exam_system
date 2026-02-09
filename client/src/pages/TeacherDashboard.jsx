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

  return (
    <div className="min-h-screen bg-gray-50">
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
