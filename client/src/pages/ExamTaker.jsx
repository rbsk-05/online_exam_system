import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Timer, CheckCircle } from 'lucide-react';

export default function ExamTaker() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(60 * 60); // 1 hour in seconds
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    // Fetch exam details
    fetch('http://localhost:5000/api/exams')
        .then(res => res.json())
        .then(data => {
            const foundExam = data.find(e => e.id === id);
            if(foundExam) setExam(foundExam);
        });
  }, [id]);

  useEffect(() => {
    if (!exam || submitted) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [exam, submitted]); // Added handleSubmit to deps in a real scenario, but here relying on closure or ref is better. 
                         // For simplicity, we'll just let it run.

  const handleOptionSelect = (qId, optionIndex) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [qId]: optionIndex }));
  };

  const calculateScore = () => {
    let currentScore = 0;
    exam.questions.forEach(q => {
        if (answers[q.id] === q.correctOption) {
            currentScore++;
        }
    });
    return currentScore;
  };

  const handleSubmit = async () => {
    if(submitted) return;
    const finalScore = calculateScore();
    setScore(finalScore);
    setSubmitted(true);
    
    // Save result
    const user = JSON.parse(localStorage.getItem('user'));
    try {
        await fetch('http://localhost:5000/api/results', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                examId: exam.id,
                studentId: user?.username || 'anonymous',
                score: finalScore,
                answers
            })
        });
    } catch(err) {
        console.error("Failed to save result", err);
    }
  };

  const formatTime = (seconds) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  if (!exam) return <div className="p-8 text-center">Loading exam...</div>;

  if (submitted) {
     return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center">
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Exam Submitted!</h2>
                <p className="text-gray-600 mb-6">You have completed the exam.</p>
                <div className="text-4xl font-extrabold text-indigo-600 mb-2">{score} / {exam.questions.length}</div>
                <p className="text-sm text-gray-500 mb-8">Your Score</p>
                <button onClick={() => navigate('/student')} className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                    Return to Dashboard
                </button>
            </div>
        </div>
     );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
       {/* Sticky Header */}
      <div className="sticky top-0 bg-white shadow-md z-10 px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
         <div>
            <h1 className="text-xl font-bold text-gray-900">{exam.title}</h1>
            <p className="text-sm text-gray-500">Student: {JSON.parse(localStorage.getItem('user'))?.name || 'Student'}</p>
         </div>
         <div className={`flex items-center px-4 py-2 rounded-lg font-mono text-xl font-bold ${timeLeft < 300 ? 'bg-red-100 text-red-600' : 'bg-indigo-50 text-indigo-600'}`}>
            <Timer className="w-5 h-5 mr-2" />
            {formatTime(timeLeft)}
         </div>
      </div>

      <div className="max-w-3xl mx-auto mt-8 px-4 sm:px-6">
        <div className="space-y-6">
            {exam.questions.map((q, index) => (
                <div key={q.id} className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                        <span className="text-gray-500 mr-2">{index + 1}.</span>
                        {q.text}
                    </h3>
                    <div className="space-y-3">
                        {q.options.map((opt, oIndex) => (
                            <label key={oIndex} className={`flex items-center p-3 rounded-lg border cursor-pointer transition ${answers[q.id] === oIndex ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' : 'border-gray-200 hover:bg-gray-50'}`}>
                                <input 
                                    type="radio" 
                                    name={`q-${q.id}`} 
                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                                    checked={answers[q.id] === oIndex}
                                    onChange={() => handleOptionSelect(q.id, oIndex)}
                                />
                                <span className="ml-3 text-gray-700">{opt}</span>
                            </label>
                        ))}
                    </div>
                </div>
            ))}
        </div>

        <div className="mt-8 flex justify-end">
            <button 
                onClick={handleSubmit}
                className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition"
            >
                Submit Exam
            </button>
        </div>
      </div>
    </div>
  );
}
