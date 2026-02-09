import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import db from './db.js';

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

// Routes
// Auth
app.post('/api/login', async (req, res) => {
    const { username, password, role } = req.body;
    await db.read();
    const user = db.data.users.find(u => u.username === username && u.password === password && u.role === role);
    
    if (user) {
        res.json({ success: true, user: { username: user.username, role: user.role, name: user.name } });
    } else {
        // For demo purposes, if user creates a "new" user on login (not secure, but simple for this task)
        // Actually, let's just create a default admin teacher and student if they don't exist
        if(db.data.users.length === 0) {
             const admin = { username: 'teacher', password: 'password', role: 'teacher', name: 'Teacher' };
             const student = { username: 'student', password: 'password', role: 'student', name: 'Student' };
             db.data.users.push(admin, student);
             await db.write();
             if(username === 'teacher' && password === 'password' && role === 'teacher') return res.json({ success: true, user: admin });
             if(username === 'student' && password === 'password' && role === 'student') return res.json({ success: true, user: student });
        }
        res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
});

app.post('/api/register', async (req, res) => {
    const { username, password, role, name } = req.body;
    await db.read();
    const existing = db.data.users.find(u => u.username === username);
    if (existing) {
        return res.status(400).json({ success: false, message: 'User already exists' });
    }
    const newUser = { username, password, role, name };
    db.data.users.push(newUser);
    await db.write();
    res.json({ success: true, user: newUser });
});

// Exams
app.get('/api/exams', async (req, res) => {
    await db.read();
    const { role } = req.query; // Filter if needed
    res.json(db.data.exams);
});

app.post('/api/exams', async (req, res) => {
    const { title, questions } = req.body;
    await db.read();
    const newExam = { 
        id: Date.now().toString(), 
        title, 
        questions, 
        createdAt: new Date() 
    };
    db.data.exams.push(newExam);
    await db.write();
    res.json({ success: true, exam: newExam });
});

app.put('/api/exams/:id', async (req, res) => {
    const { id } = req.params;
    const { title, questions } = req.body;
    await db.read();
    const index = db.data.exams.findIndex(e => e.id === id);
    if (index !== -1) {
        db.data.exams[index] = { ...db.data.exams[index], title, questions };
        await db.write();
        res.json({ success: true, exam: db.data.exams[index] });
    } else {
        res.status(404).json({ success: false, message: 'Exam not found' });
    }
});

// Results
app.post('/api/results', async (req, res) => {
    const { examId, studentId, score, answers } = req.body;
    await db.read();
    const newResult = {
        id: Date.now().toString(),
        examId,
        studentId,
        score,
        answers,
        submittedAt: new Date()
    };
    db.data.results.push(newResult);
    await db.write();
    res.json({ success: true, result: newResult });
});

app.get('/api/results', async (req, res) => {
    const { studentId, examId } = req.query;
    await db.read();
    let results = db.data.results;
    if (studentId) results = results.filter(r => r.studentId === studentId);
    if (examId) results = results.filter(r => r.examId === examId);
    res.json(results);
});


// Analytics
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.post('/api/analytics/:examId', (req, res) => {
    const { examId } = req.params;
    const pythonProcess = spawn('python', [path.join(__dirname, 'analytics.py'), examId]);

    let dataString = '';

    pythonProcess.stdout.on('data', (data) => {
        dataString += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
        console.error(`Python Error: ${data}`);
    });

    pythonProcess.on('close', (code) => {
        try {
            const result = JSON.parse(dataString);
            if (result.error) {
                res.status(400).json({ success: false, message: result.error });
            } else {
                res.json({ 
                    success: true, 
                    imageUrl: result.imageUrl,
                    individualData: result.individualData,
                    groupStats: result.groupStats
                });
            }
        } catch (e) {
            console.error("Failed to parse python output:", dataString);
            res.status(500).json({ success: false, message: 'Analytics generation failed' });
        }
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
