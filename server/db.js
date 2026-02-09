import { JSONFilePreset } from 'lowdb/node'

const defaultData = { 
  users: [], 
  exams: [
      {
          id: 'exam-1',
          title: 'General Knowledge Quiz',
          questions: [
              { id: 1, text: 'What is the capital of France?', options: ['London', 'Berlin', 'Paris', 'Madrid'], correctOption: 2 },
              { id: 2, text: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Saturn'], correctOption: 1 }
          ],
          createdAt: new Date().toISOString()
      }
  ], 
  results: [] 
}
const db = await JSONFilePreset('db.json', defaultData)

export default db
