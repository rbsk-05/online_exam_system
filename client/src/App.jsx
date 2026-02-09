import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import ExamEditor from './pages/ExamEditor';
import ExamTaker from './pages/ExamTaker';
import ResultView from './pages/ResultView';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100 font-sans text-gray-900">
        <Routes>
           <Route path="/" element={<Login />} />
           <Route path="/register" element={<Register />} />
           <Route path="/teacher" element={<TeacherDashboard />} />
           <Route path="/results" element={<ResultView />} />
           <Route path="/exam/new" element={<ExamEditor />} />
           <Route path="/exam/edit/:id" element={<ExamEditor />} />
           <Route path="/exam/:id" element={<ExamTaker />} />
           <Route path="/student" element={<StudentDashboard />} />
           {/* Add more routes as we build them */}
        </Routes>
      </div>
    </Router>
  );
}

export default App;
