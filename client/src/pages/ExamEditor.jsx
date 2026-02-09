import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, Save, ArrowLeft } from 'lucide-react';

export default function ExamEditor() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState([
    { id: 1, text: '', options: ['', '', '', ''], correctOption: 0 }
  ]);
  const isEditing = !!id;

  useEffect(() => {
    if (isEditing) {
        fetch('http://localhost:5000/api/exams')
            .then(res => res.json())
            .then(data => {
                const exam = data.find(e => e.id === id);
                if (exam) {
                    setTitle(exam.title);
                    setQuestions(exam.questions);
                }
            })
            .catch(err => console.error(err));
    }
  }, [id, isEditing]);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { id: Date.now(), text: '', options: ['', '', '', ''], correctOption: 0 }
    ]);
  };

  const removeQuestion = (id) => {
    if (questions.length === 1) return;
    setQuestions(questions.filter(q => q.id !== id));
  };

  const updateQuestionText = (id, text) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, text } : q));
  };

  const updateOption = (qId, oIndex, value) => {
    setQuestions(questions.map(q => 
      q.id === qId 
        ? { ...q, options: q.options.map((opt, i) => i === oIndex ? value : opt) } 
        : q
    ));
  };

  const setCorrectOption = (qId, oIndex) => {
    setQuestions(questions.map(q => q.id === qId ? { ...q, correctOption: oIndex } : q));
  };

  const handleSave = async () => {
    if (!title.trim()) {
        alert('Please enter an exam title');
        return;
    }
    // Basic validation
    for (let q of questions) {
        if (!q.text.trim()) {
            alert('All questions must have text');
            return;
        }
        if (q.options.some(o => !o.trim())) {
             alert('All options must be filled');
             return;
        }
    }

    try {
      const url = isEditing ? `http://localhost:5000/api/exams/${id}` : 'http://localhost:5000/api/exams';
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, questions }),
      });
      const data = await response.json();
      if (data.success) {
        alert('Exam saved successfully!');
        navigate('/teacher');
      } else {
        alert('Failed to save exam');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving exam');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
            <button onClick={() => navigate('/teacher')} className="flex items-center text-gray-600 hover:text-gray-900">
                <ArrowLeft className="w-5 h-5 mr-1" /> Back
            </button>
            <h1 className="text-3xl font-bold text-gray-900">{isEditing ? 'Edit Exam' : 'Create New Exam'}</h1>
            <div className="w-20"></div> {/* Spacer for centering if needed, or actions */}
        </div>

        <div className="bg-white shadow rounded-lg p-6 mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">Exam Title</label>
            <input 
                type="text" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Mathematics Mid-Term"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
        </div>

        <div className="space-y-6">
            {questions.map((q, qIndex) => (
                <div key={q.id} className="bg-white shadow rounded-lg p-6 relative">
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="text-lg font-medium text-gray-900">Question {qIndex + 1}</h3>
                        <button onClick={() => removeQuestion(q.id)} className="text-red-500 hover:text-red-700">
                            <Trash2 className="w-5 h-5" />
                        </button>
                    </div>
                    
                    <div className="mb-4">
                        <textarea 
                            value={q.text}
                            onChange={(e) => updateQuestionText(q.id, e.target.value)}
                            placeholder="Enter question text..."
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            rows="2"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {q.options.map((opt, oIndex) => (
                            <div key={oIndex} className="flex items-center">
                                <input 
                                    type="radio" 
                                    name={`correct-${q.id}`}
                                    checked={q.correctOption === oIndex}
                                    onChange={() => setCorrectOption(q.id, oIndex)}
                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                                />
                                <input 
                                    type="text" 
                                    value={opt}
                                    onChange={(e) => updateOption(q.id, oIndex, e.target.value)}
                                    placeholder={`Option ${oIndex + 1}`}
                                    className={`ml-2 flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 ${q.correctOption === oIndex ? 'border-green-500 bg-green-50' : 'border-gray-300'}`}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>

        <div className="mt-8 flex justify-between">
            <button onClick={addQuestion} className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm text-gray-700 hover:bg-gray-50">
                <Plus className="w-5 h-5 mr-2" /> Add Question
            </button>
            <button onClick={handleSave} className="flex items-center px-6 py-2 bg-indigo-600 text-white rounded-lg shadow hover:bg-indigo-700">
                <Save className="w-5 h-5 mr-2" /> Save Exam
            </button>
        </div>
      </div>
    </div>
  );
}
