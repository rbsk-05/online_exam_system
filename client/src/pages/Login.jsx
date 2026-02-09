import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role }),
      });
      const data = await response.json();
      if (data.success) {
        // Store user in local storage or context (simple for now)
        localStorage.setItem('user', JSON.stringify(data.user));
        if (data.user.role === 'teacher') navigate('/teacher');
        else navigate('/student');
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
      alert('Login failed');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
        <h2 className="text-3xl font-extrabold text-center text-indigo-600">Online Exam System</h2>
        <h3 className="text-xl font-medium text-center text-gray-500">Welcome Back</h3>
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 mt-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Login as</label>
            <div className="grid grid-cols-2 gap-4 mt-1">
                <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={`py-2 text-sm font-medium rounded-lg border ${role === 'student' ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                >
                    Student
                </button>
                <button
                    type="button"
                    onClick={() => setRole('teacher')}
                    className={`py-2 text-sm font-medium rounded-lg border ${role === 'teacher' ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                >
                    Teacher
                </button>
            </div>
          </div>
          <button
            type="submit"
            className="w-full px-4 py-3 font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition shadow-md"
          >
            Login
          </button>
        </form>
        <div className="text-sm text-center">
            <p className="text-gray-600">Don't have an account? <a href="/register" className="font-medium text-indigo-600 hover:text-indigo-500">Sign up</a></p>
        </div>
        <p className="text-xs text-center text-gray-400 mt-4">
            Demo Credentials:<br/> Teacher (teacher/password) <br/> Student (student/password)
        </p>
      </div>
    </div>
  );
}
