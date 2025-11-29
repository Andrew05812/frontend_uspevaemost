import React, { useState } from 'react';
import { BookOpen, User, LogOut, Plus, Trash2, Edit2, Save, X, BarChart3 } from 'lucide-react';

// Базовый класс пользователя
class UserBase {
  constructor(id, username, password, role) {
    this.id = id;
    this.username = username;
    this.password = password;
    this.role = role;
  }
}

// Класс Студента
class Student extends UserBase {
  constructor(id, username, password, fullName, group, code) {
    super(id, username, password, 'student');
    this.fullName = fullName;
    this.group = group;
    this.code = code;
  }

  calculateAverageGrade(grades) {
    const allGrades = Object.values(grades)
      .flatMap(course => Object.values(course))
      .flatMap(session => Object.values(session))
      .map(g => g.grade)
      .filter(g => g !== null && g !== undefined);
    
    if (allGrades.length === 0) return 0;
    return (allGrades.reduce((sum, g) => sum + g, 0) / allGrades.length).toFixed(2);
  }
}

// Класс Преподавателя
class Teacher extends UserBase {
  constructor(id, username, password, fullName) {
    super(id, username, password, 'teacher');
    this.fullName = fullName;
  }

  addSubject(subjects, course, session, subjectName) {
    const key = `${course}-${session}`;
    if (!subjects[key]) subjects[key] = [];
    if (!subjects[key].includes(subjectName)) {
      subjects[key].push(subjectName);
    }
  }

  removeSubject(subjects, course, session, subjectName) {
    const key = `${course}-${session}`;
    if (subjects[key]) {
      subjects[key] = subjects[key].filter(s => s !== subjectName);
    }
  }

  setGrade(grades, studentId, course, session, subject, grade, comment = '') {
    if (!grades[studentId]) grades[studentId] = {};
    if (!grades[studentId][course]) grades[studentId][course] = {};
    if (!grades[studentId][course][session]) grades[studentId][course][session] = {};
    
    grades[studentId][course][session][subject] = { grade, comment };
  }
}

// Класс для управления данными
class GradeBookManager {
  constructor() {
    this.students = this.initializeStudents();
    this.teachers = this.initializeTeachers();
    this.subjects = this.initializeSubjects();
    this.grades = this.initializeGrades();
  }

  initializeStudents() {
    return [
      new Student('s1', 'ivanov', '123', 'Иванов Иван Иванович', 'ИС-21', 'ИС-210001'),
      new Student('s2', 'petrov', '123', 'Петров Петр Петрович', 'ИС-21', 'ИС-210002'),
      new Student('s3', 'sidorov', '123', 'Сидоров Сидор Сидорович', 'ИС-22', 'ИС-220001'),
      new Student('s4', 'alekseeva', '123', 'Алексеева София Андреевна', 'ПИ-31', 'ПИ-310004'),
      new Student('s5', 'smirnov', '123', 'Смирнов Артем Сергеевич', 'ПИ-31', 'ПИ-310005'),
      new Student('s6', 'koroleva', '123', 'Королёва Мария Викторовна', 'КН-41', 'КН-410006')
    ];
  }

  initializeTeachers() {
    return [
      new Teacher('t1', 'teacher', '123', 'Смирнова Анна Викторовна')
    ];
  }

  initializeSubjects() {
    return {
      '1-1': ['Математика', 'Информатика', 'История'],
      '1-2': ['Физика', 'Философия', 'Английский язык'],
      '2-1': ['Алгоритмы', 'Базы данных', 'Теория вероятностей'],
      '2-2': ['Статистика', 'Операционные системы', 'Экономика'],
      '3-1': ['Инженерная графика', 'Компьютерные сети', 'UX-дизайн'],
      '3-2': ['Тестирование ПО', 'Проектный менеджмент', 'Мобильная разработка'],
      '4-1': ['Машинное обучение', 'Облачные технологии', 'DevOps практики'],
      '4-2': ['Научно-исследовательская работа', 'Преддипломная практика', 'Подготовка ВКР']
    };
  }

  initializeGrades() {
    const gradeValues = [2, 3, 4, 5];
    const comments = [
      'Хорошая работа',
      'Нужно больше практики',
      'Отличный прогресс',
      'Есть потенциал улучшить результат'
    ];
    const grades = {};

    if (this.teachers.length === 0) return grades;
    const teacher = this.teachers[0];

    this.students.forEach(student => {
      Object.entries(this.subjects).forEach(([key, subjects]) => {
        const [course, session] = key.split('-');
        subjects.forEach(subject => {
          const randomGrade = gradeValues[Math.floor(Math.random() * gradeValues.length)];
          const useComment = Math.random() > 0.5;
          const comment = useComment
            ? comments[Math.floor(Math.random() * comments.length)]
            : '';
          teacher.setGrade(grades, student.id, course, session, subject, randomGrade, comment);
        });
      });
    });

    return grades;
  }

  findUser(username, password) {
    const allUsers = [...this.students, ...this.teachers];
    return allUsers.find(u => u.username === username && u.password === password);
  }

  resetGrades() {
    this.grades = {};
  }

  generateRandomGrades() {
    const gradeValues = [2, 3, 4, 5];
    
    this.students.forEach(student => {
      Object.keys(this.subjects).forEach(key => {
        const [course, session] = key.split('-');
        this.subjects[key].forEach(subject => {
          const randomGrade = gradeValues[Math.floor(Math.random() * gradeValues.length)];
          const teacher = this.teachers[0];
          teacher.setGrade(this.grades, student.id, course, session, subject, randomGrade, 'Автоматическая оценка');
        });
      });
    });
  }
}

// Главный компонент
export default function StudentGradeSystem() {
  const [manager] = useState(() => new GradeBookManager());
  const [currentUser, setCurrentUser] = useState(null);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [selectedCourse, setSelectedCourse] = useState('1');
  const [selectedSession, setSelectedSession] = useState('1');
  const [newSubject, setNewSubject] = useState('');
  const [editingStudent, setEditingStudent] = useState(null);
  const [editData, setEditData] = useState({});
  const [, setForceUpdate] = useState(0);

  const refresh = () => setForceUpdate(prev => prev + 1);

  const handleLogin = () => {
    const user = manager.findUser(loginData.username, loginData.password);
    if (user) {
      setCurrentUser(user);
    } else {
      alert('Неверный логин или пароль');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setLoginData({ username: '', password: '' });
  };

  const addSubject = () => {
    if (newSubject.trim()) {
      const teacher = currentUser;
      teacher.addSubject(manager.subjects, selectedCourse, selectedSession, newSubject.trim());
      setNewSubject('');
      refresh();
    }
  };

  const removeSubject = (subject) => {
    const teacher = currentUser;
    teacher.removeSubject(manager.subjects, selectedCourse, selectedSession, subject);
    
    // Удаляем оценки по этому предмету
    Object.keys(manager.grades).forEach(studentId => {
      if (manager.grades[studentId][selectedCourse]?.[selectedSession]?.[subject]) {
        delete manager.grades[studentId][selectedCourse][selectedSession][subject];
      }
    });
    
    refresh();
  };

  const setGrade = (studentId, subject, grade, comment = '') => {
    const teacher = currentUser;
    teacher.setGrade(manager.grades, studentId, selectedCourse, selectedSession, subject, grade, comment);
    refresh();
  };

  const resetAllGrades = () => {
    if (window.confirm('Вы уверены, что хотите сбросить всю успеваемость?')) {
      manager.resetGrades();
      refresh();
    }
  };

  const generateRandomGrades = () => {
    manager.generateRandomGrades();
    refresh();
  };

  const startEditingStudent = (student) => {
    setEditingStudent(student.id);
    setEditData({
      fullName: student.fullName,
      group: student.group,
      code: student.code
    });
  };

  const saveStudentData = (student) => {
    student.fullName = editData.fullName;
    student.group = editData.group;
    student.code = editData.code;
    setEditingStudent(null);
    refresh();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  const currentSubjects = manager.subjects[`${selectedCourse}-${selectedSession}`] || [];

  // Форма входа
  if (!currentUser) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{ background: 'white', padding: '40px', borderRadius: '16px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)', maxWidth: '400px', width: '100%' }}>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <BookOpen size={48} style={{ color: '#667eea', margin: '0 auto 16px' }} />
            <h1 style={{ margin: '0 0 8px', fontSize: '28px', color: '#1a202c' }}>Электронная успеваемость</h1>
            <p style={{ margin: 0, color: '#718096' }}>Войдите в систему</p>
          </div>
          
          <div>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: '#4a5568', fontWeight: '500' }}>Логин</label>
              <input
                type="text"
                value={loginData.username}
                onChange={(e) => setLoginData({...loginData, username: e.target.value})}
                onKeyPress={handleKeyPress}
                style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '16px' }}
                placeholder="Введите логин"
              />
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: '#4a5568', fontWeight: '500' }}>Пароль</label>
              <input
                type="password"
                value={loginData.password}
                onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                onKeyPress={handleKeyPress}
                style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '16px' }}
                placeholder="Введите пароль"
              />
            </div>
            
            <button onClick={handleLogin} style={{ width: '100%', padding: '14px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: '600', cursor: 'pointer' }}>
              Войти
            </button>
          </div>
          
          <div style={{ marginTop: '24px', padding: '16px', background: '#f7fafc', borderRadius: '8px', fontSize: '14px', color: '#4a5568' }}>
            <strong>Тестовые данные:</strong><br/>
            Преподаватель: teacher / 123<br/>
            Студенты: ivanov / 123, petrov / 123, sidorov / 123,<br/>
            &nbsp;&nbsp;alekseeva / 123, smirnov / 123, koroleva / 123
          </div>
        </div>
      </div>
    );
  }

  // Интерфейс преподавателя
  if (currentUser.role === 'teacher') {
    return (
      <div style={{ minHeight: '100vh', background: '#f7fafc', padding: '20px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {/* Шапка */}
          <div style={{ background: 'white', padding: '20px', borderRadius: '12px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <div>
              <h1 style={{ margin: '0 0 4px', fontSize: '24px', color: '#1a202c' }}>Панель преподавателя</h1>
              <p style={{ margin: 0, color: '#718096' }}>{currentUser.fullName}</p>
            </div>
            <button onClick={handleLogout} style={{ padding: '10px 20px', background: '#e53e3e', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <LogOut size={18} /> Выход
            </button>
          </div>

          {/* Управление */}
          <div style={{ background: 'white', padding: '20px', borderRadius: '12px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <h2 style={{ margin: '0 0 16px', fontSize: '20px' }}>Управление</h2>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4a5568' }}>Курс</label>
                <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)} style={{ padding: '10px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '16px' }}>
                  {[1,2,3,4].map(c => <option key={c} value={c}>{c} курс</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4a5568' }}>Сессия</label>
                <select value={selectedSession} onChange={(e) => setSelectedSession(e.target.value)} style={{ padding: '10px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '16px' }}>
                  {[1,2].map(s => <option key={s} value={s}>{s === 1 ? 'Зимняя' : 'Летняя'}</option>)}
                </select>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
                <button onClick={generateRandomGrades} style={{ padding: '10px 16px', background: '#48bb78', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                  Заполнить автоматически
                </button>
                <button onClick={resetAllGrades} style={{ padding: '10px 16px', background: '#e53e3e', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                  Сбросить успеваемость
                </button>
              </div>
            </div>
          </div>

          {/* Добавление предметов */}
          <div style={{ background: 'white', padding: '20px', borderRadius: '12px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <h2 style={{ margin: '0 0 16px', fontSize: '20px' }}>Предметы ({selectedCourse} курс, {selectedSession === '1' ? 'Зимняя' : 'Летняя'} сессия)</h2>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <input
                type="text"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addSubject()}
                placeholder="Название предмета"
                style={{ flex: 1, padding: '10px', border: '2px solid #e2e8f0', borderRadius: '8px', fontSize: '16px' }}
              />
              <button onClick={addSubject} style={{ padding: '10px 20px', background: '#667eea', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Plus size={18} /> Добавить
              </button>
            </div>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {currentSubjects.map(subject => (
                <div key={subject} style={{ padding: '8px 12px', background: '#edf2f7', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>{subject}</span>
                  <button onClick={() => removeSubject(subject)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#e53e3e', padding: '4px' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Таблица оценок */}
          <div style={{ background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <h2 style={{ margin: '0 0 16px', fontSize: '20px' }}>Студенты и оценки</h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f7fafc' }}>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>Студент</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>Группа</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>Шифр</th>
                    {currentSubjects.map(subject => (
                      <th key={subject} style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0' }}>{subject}</th>
                    ))}
                    <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #e2e8f0' }}>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {manager.students.map(student => (
                    <tr key={student.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '12px' }}>
                        {editingStudent === student.id ? (
                          <input
                            type="text"
                            value={editData.fullName}
                            onChange={(e) => setEditData({...editData, fullName: e.target.value})}
                            style={{ width: '100%', padding: '6px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                          />
                        ) : (
                          student.fullName
                        )}
                      </td>
                      <td style={{ padding: '12px' }}>
                        {editingStudent === student.id ? (
                          <input
                            type="text"
                            value={editData.group}
                            onChange={(e) => setEditData({...editData, group: e.target.value})}
                            style={{ width: '100%', padding: '6px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                          />
                        ) : (
                          student.group
                        )}
                      </td>
                      <td style={{ padding: '12px' }}>
                        {editingStudent === student.id ? (
                          <input
                            type="text"
                            value={editData.code}
                            onChange={(e) => setEditData({...editData, code: e.target.value})}
                            style={{ width: '100%', padding: '6px', border: '1px solid #e2e8f0', borderRadius: '4px' }}
                          />
                        ) : (
                          student.code
                        )}
                      </td>
                      {currentSubjects.map(subject => {
                        const gradeData = manager.grades[student.id]?.[selectedCourse]?.[selectedSession]?.[subject];
                        const grade = gradeData?.grade;
                        const comment = gradeData?.comment || '';
                        
                        return (
                          <td key={subject} style={{ padding: '12px', textAlign: 'center' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
                              <select
                                value={grade || ''}
                                onChange={(e) => setGrade(student.id, subject, e.target.value ? Number(e.target.value) : null, comment)}
                                style={{ padding: '6px', border: '1px solid #e2e8f0', borderRadius: '4px', width: '60px' }}
                              >
                                <option value="">-</option>
                                <option value="2">2</option>
                                <option value="3">3</option>
                                <option value="4">4</option>
                                <option value="5">5</option>
                              </select>
                              <input
                                type="text"
                                value={comment}
                                onChange={(e) => setGrade(student.id, subject, grade, e.target.value)}
                                placeholder="Комментарий"
                                style={{ padding: '4px', border: '1px solid #e2e8f0', borderRadius: '4px', fontSize: '12px', width: '100px' }}
                              />
                            </div>
                          </td>
                        );
                      })}
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        {editingStudent === student.id ? (
                          <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                            <button onClick={() => saveStudentData(student)} style={{ background: '#48bb78', color: 'white', border: 'none', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}>
                              <Save size={16} />
                            </button>
                            <button onClick={() => setEditingStudent(null)} style={{ background: '#e53e3e', color: 'white', border: 'none', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}>
                              <X size={16} />
                            </button>
                          </div>
                        ) : (
                          <button onClick={() => startEditingStudent(student)} style={{ background: '#667eea', color: 'white', border: 'none', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}>
                            <Edit2 size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Интерфейс студента
  const student = currentUser;
  const avgGrade = student.calculateAverageGrade(manager.grades[student.id] || {});
  const progressPercent = ((avgGrade / 5) * 100).toFixed(0);

  return (
    <div style={{ minHeight: '100vh', background: '#f7fafc', padding: '20px' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        {/* Шапка */}
        <div style={{ background: 'white', padding: '20px', borderRadius: '12px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <div>
            <h1 style={{ margin: '0 0 4px', fontSize: '24px', color: '#1a202c' }}>Личный кабинет студента</h1>
            <p style={{ margin: 0, color: '#718096' }}>{student.username}</p>
          </div>
          <button onClick={handleLogout} style={{ padding: '10px 20px', background: '#e53e3e', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <LogOut size={18} /> Выход
          </button>
        </div>

        {/* Личная информация */}
        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
            <User size={48} style={{ color: '#667eea' }} />
            <div style={{ flex: 1 }}>
              <h2 style={{ margin: '0 0 8px', fontSize: '22px' }}>{student.fullName}</h2>
              <div style={{ color: '#718096' }}>
                <div>Группа: <strong>{student.group}</strong></div>
                <div>Шифр: <strong>{student.code}</strong></div>
                <div style={{ marginTop: '8px', fontSize: '18px', color: '#667eea' }}>
                  Средний балл: <strong>{avgGrade}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Прогресс-бар успеваемости */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '14px', color: '#4a5568', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BarChart3 size={18} /> Успеваемость
              </span>
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#667eea' }}>{progressPercent}%</span>
            </div>
            <div style={{ height: '24px', background: '#e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
              <div style={{ 
                height: '100%', 
                width: `${progressPercent}%`, 
                background: progressPercent >= 80 ? 'linear-gradient(90deg, #48bb78, #38a169)' : progressPercent >= 60 ? 'linear-gradient(90deg, #ed8936, #dd6b20)' : 'linear-gradient(90deg, #f56565, #e53e3e)',
                transition: 'width 0.5s ease'
              }}></div>
            </div>
          </div>
        </div>

        {/* Сессии */}
        {[1,2,3,4].map(course => (
          [1,2].map(session => {
            const sessionSubjects = manager.subjects[`${course}-${session}`] || [];
            const studentGrades = manager.grades[student.id]?.[course]?.[session] || {};
            const hasGrades = Object.keys(studentGrades).length > 0;
            
            if (sessionSubjects.length === 0 && !hasGrades) return null;

            const sessionAvg = Object.values(studentGrades)
              .map(g => g.grade)
              .filter(g => g !== null && g !== undefined);
            const avgSession = sessionAvg.length > 0 
              ? (sessionAvg.reduce((sum, g) => sum + g, 0) / sessionAvg.length).toFixed(2)
              : '-';

            return (
              <div key={`${course}-${session}`} style={{ background: 'white', padding: '20px', borderRadius: '12px', marginBottom: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ margin: 0, fontSize: '18px' }}>
                    {course} курс - {session === 1 ? 'Зимняя' : 'Летняя'} сессия
                  </h3>
                  <span style={{ fontSize: '16px', color: '#667eea', fontWeight: '600' }}>
                    Средний балл: {avgSession}
                  </span>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '12px' }}>
                  {sessionSubjects.map(subject => {
                    const gradeData = studentGrades[subject];
                    const grade = gradeData?.grade;
                    const comment = gradeData?.comment;
                    
                    return (
                      <div key={subject} style={{ 
                        padding: '16px', 
                        background: grade ? (grade >= 4 ? '#f0fff4' : grade >= 3 ? '#fffaf0' : '#fff5f5') : '#f7fafc',
                        border: `2px solid ${grade ? (grade >= 4 ? '#48bb78' : grade >= 3 ? '#ed8936' : '#f56565') : '#e2e8f0'}`,
                        borderRadius: '8px'
                      }}>
                        <div style={{ fontWeight: '600', marginBottom: '8px', color: '#1a202c' }}>{subject}</div>
                        <div style={{ fontSize: '24px', fontWeight: '700', color: grade ? (grade >= 4 ? '#48bb78' : grade >= 3 ? '#ed8936' : '#f56565') : '#a0aec0' }}>
                          {grade || 'Нет оценки'}
                        </div>
                        {comment && (
                          <div style={{ marginTop: '8px', fontSize: '12px', color: '#718096', fontStyle: 'italic' }}>
                            {comment}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        ))}
      </div>
    </div>
  );
}