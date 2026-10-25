// Student Management System Backend
// Beginner-friendly in-memory REST API using only Node.js built-in modules.
// Data is stored in arrays, so it resets whenever the server restarts.

const http = require('node:http');

const PORT = 3004;
const MAX_BODY_SIZE = 65536;

let students = [];
let teachers = [];
let attendance = [];
let marks = [];

let nextStudentId = 1;
let nextTeacherId = 1;
let nextAttendanceId = 1;
let nextMarkId = 1;

const studentStatuses = ['active', 'graduated', 'withdrawn', 'inactive'];
const attendanceStatuses = ['Present', 'Absent', 'Late', 'Excused'];

const send = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
};

const sendError = (res, status, message) => send(res, status, { error: message });

async function readJsonBody(req) {
  let raw = '';

  for await (const chunk of req) {
    raw += chunk;
    if (Buffer.byteLength(raw) > MAX_BODY_SIZE) {
      const error = new Error('Too large');
      error.status = 413;
      throw error;
    }
  }

  if (!raw.trim()) return {};

  try {
    return JSON.parse(raw);
  } catch (error) {
    const invalidJson = new Error('Invalid JSON');
    invalidJson.status = 400;
    throw invalidJson;
  }
}

function getId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function getRecord(records, id) {
  return records.find((record) => record.id === id);
}

function requireText(value, field) {
  if (typeof value !== 'string' || !value.trim()) return `${field} is required`;
  return null;
}

function validateStudent(data, isUpdate = false) {
  const requiredFields = ['name', 'rollNumber', 'className'];
  if (!isUpdate) {
    for (const field of requiredFields) {
      const error = requireText(data[field], field);
      if (error) return error;
    }
  }

  for (const field of ['name', 'rollNumber', 'className', 'email', 'phone']) {
    if (data[field] !== undefined && typeof data[field] !== 'string') {
      return `${field} must be text`;
    }
  }

  if (data.status !== undefined && !studentStatuses.includes(data.status)) {
    return `status must be one of: ${studentStatuses.join(', ')}`;
  }

  return null;
}

function validateTeacher(data, isUpdate = false) {
  for (const field of ['name', 'email', 'phone', 'department', 'qualification']) {
    if (data[field] !== undefined && typeof data[field] !== 'string') {
      return `${field} must be text`;
    }
  }

  if (!isUpdate) {
    for (const field of ['name', 'email', 'department']) {
      const error = requireText(data[field], field);
      if (error) return error;
    }
  }

  if (data.subjects !== undefined &&
      (!Array.isArray(data.subjects) || data.subjects.some((subject) => typeof subject !== 'string'))) {
    return 'subjects must be an array of text values';
  }

  return null;
}

function validateAttendance(data, isUpdate = false) {
  if (!isUpdate) {
    if (!Number.isInteger(data.studentId)) return 'studentId must be an integer';
    for (const field of ['date', 'className', 'status']) {
      const error = requireText(data[field], field);
      if (error) return error;
    }
  }

  if (data.studentId !== undefined && !Number.isInteger(data.studentId)) return 'studentId must be an integer';
  if (data.date !== undefined && (typeof data.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data.date))) {
    return 'date must use YYYY-MM-DD format';
  }
  if (data.className !== undefined && typeof data.className !== 'string') return 'className must be text';
  if (data.status !== undefined && !attendanceStatuses.includes(data.status)) {
    return `status must be one of: ${attendanceStatuses.join(', ')}`;
  }

  return null;
}

function validateMark(data, isUpdate = false) {
  if (!isUpdate) {
    if (!Number.isInteger(data.studentId)) return 'studentId must be an integer';
    for (const field of ['subject', 'term', 'assessmentType']) {
      const error = requireText(data[field], field);
      if (error) return error;
    }
  }

  if (data.studentId !== undefined && !Number.isInteger(data.studentId)) return 'studentId must be an integer';
  for (const field of ['subject', 'term', 'assessmentType']) {
    if (data[field] !== undefined) {
      const error = requireText(data[field], field);
      if (error) return error;
    }
  }

  if (typeof data.score !== 'number' || typeof data.maxScore !== 'number') {
    return 'score and maxScore must be numbers';
  }
  if (data.maxScore <= 0 || data.score < 0 || data.score > data.maxScore) {
    return 'score must be between 0 and maxScore, and maxScore must be greater than 0';
  }

  return null;
}

function copyFields(target, source, fields) {
  for (const field of fields) {
    if (source[field] !== undefined) target[field] = source[field];
  }
}

function getFilteredRecords(records, searchParams, allowedFilters) {
  return records.filter((record) => {
    return allowedFilters.every((field) => {
      const filterValue = searchParams.get(field);
      return !filterValue || String(record[field]).toLowerCase() === filterValue.toLowerCase();
    });
  });
}

function findStudentOrError(res, studentId) {
  const student = getRecord(students, studentId);
  if (!student) {
    sendError(res, 404, 'Student not found');
    return null;
  }
  return student;
}

function handleStudents(req, res, pathParts, searchParams) {
  const id = pathParts[1] ? getId(pathParts[1]) : null;

  if (pathParts.length > 2 || (pathParts[1] && !id)) return sendError(res, 400, 'Invalid student ID');

  if (req.method === 'GET') {
    if (id) {
      const student = getRecord(students, id);
      return student ? send(res, 200, student) : sendError(res, 404, 'Student not found');
    }
    return send(res, 200, getFilteredRecords(students, searchParams, ['className', 'status']));
  }

  if (req.method === 'POST' && !id) {
    return readJsonBody(req).then((data) => {
      const validationError = validateStudent(data);
      if (validationError) return sendError(res, 400, validationError);

      if (students.some((student) => student.rollNumber === data.rollNumber.trim())) {
        return sendError(res, 409, 'rollNumber already exists');
      }

      const student = {
        id: nextStudentId++,
        name: data.name.trim(),
        rollNumber: data.rollNumber.trim(),
        className: data.className.trim(),
        email: data.email ? data.email.trim() : '',
        phone: data.phone ? data.phone.trim() : '',
        status: data.status || 'active'
      };
      students.push(student);
      return send(res, 201, student);
    });
  }

  if ((req.method === 'PUT' || req.method === 'PATCH') && id) {
    return readJsonBody(req).then((data) => {
      const student = getRecord(students, id);
      if (!student) return sendError(res, 404, 'Student not found');

      const validationError = validateStudent(data, true);
      if (validationError) return sendError(res, 400, validationError);
      if (data.rollNumber && students.some((item) => item.id !== id && item.rollNumber === data.rollNumber.trim())) {
        return sendError(res, 409, 'rollNumber already exists');
      }

      copyFields(student, data, ['name', 'rollNumber', 'className', 'email', 'phone', 'status']);
      for (const field of ['name', 'rollNumber', 'className', 'email', 'phone']) {
        if (typeof student[field] === 'string') student[field] = student[field].trim();
      }
      return send(res, 200, student);
    });
  }

  if (req.method === 'DELETE' && id) {
    const index = students.findIndex((student) => student.id === id);
    if (index === -1) return sendError(res, 404, 'Student not found');
    const removed = students.splice(index, 1)[0];
    attendance = attendance.filter((record) => record.studentId !== id);
    marks = marks.filter((record) => record.studentId !== id);
    return send(res, 200, { message: 'Student deleted', student: removed });
  }

  return sendError(res, 405, 'Method not allowed');
}

function handleTeachers(req, res, pathParts) {
  const id = pathParts[1] ? getId(pathParts[1]) : null;
  if (pathParts.length > 2 || (pathParts[1] && !id)) return sendError(res, 400, 'Invalid teacher ID');

  if (req.method === 'GET') {
    if (id) {
      const teacher = getRecord(teachers, id);
      return teacher ? send(res, 200, teacher) : sendError(res, 404, 'Teacher not found');
    }
    return send(res, 200, teachers);
  }

  if (req.method === 'POST' && !id) {
    return readJsonBody(req).then((data) => {
      const validationError = validateTeacher(data);
      if (validationError) return sendError(res, 400, validationError);
      const teacher = {
        id: nextTeacherId++, name: data.name.trim(), email: data.email.trim(),
        phone: data.phone ? data.phone.trim() : '', department: data.department.trim(),
        qualification: data.qualification ? data.qualification.trim() : '', subjects: data.subjects || []
      };
      teachers.push(teacher);
      return send(res, 201, teacher);
    });
  }

  if ((req.method === 'PUT' || req.method === 'PATCH') && id) {
    return readJsonBody(req).then((data) => {
      const teacher = getRecord(teachers, id);
      if (!teacher) return sendError(res, 404, 'Teacher not found');
      const validationError = validateTeacher(data, true);
      if (validationError) return sendError(res, 400, validationError);
      copyFields(teacher, data, ['name', 'email', 'phone', 'department', 'qualification', 'subjects']);
      for (const field of ['name', 'email', 'phone', 'department', 'qualification']) {
        if (typeof teacher[field] === 'string') teacher[field] = teacher[field].trim();
      }
      return send(res, 200, teacher);
    });
  }

  if (req.method === 'DELETE' && id) {
    const index = teachers.findIndex((teacher) => teacher.id === id);
    if (index === -1) return sendError(res, 404, 'Teacher not found');
    return send(res, 200, { message: 'Teacher deleted', teacher: teachers.splice(index, 1)[0] });
  }

  return sendError(res, 405, 'Method not allowed');
}

function handleAttendance(req, res, pathParts, searchParams) {
  const id = pathParts[1] ? getId(pathParts[1]) : null;
  if (pathParts.length > 2 || (pathParts[1] && !id)) return sendError(res, 400, 'Invalid attendance ID');

  if (req.method === 'GET') {
    if (id) {
      const record = getRecord(attendance, id);
      return record ? send(res, 200, record) : sendError(res, 404, 'Attendance record not found');
    }
    return send(res, 200, getFilteredRecords(attendance, searchParams, ['studentId', 'className', 'date', 'status']));
  }

  if (req.method === 'POST' && !id) {
    return readJsonBody(req).then((data) => {
      const validationError = validateAttendance(data);
      if (validationError) return sendError(res, 400, validationError);
      if (!findStudentOrError(res, data.studentId)) return;
      if (attendance.some((item) => item.studentId === data.studentId && item.date === data.date && item.className === data.className)) {
        return sendError(res, 409, 'Attendance already exists for this student, date, and class');
      }
      const record = {
        id: nextAttendanceId++, studentId: data.studentId, date: data.date,
        className: data.className.trim(), status: data.status,
        remarks: data.remarks ? String(data.remarks).trim() : ''
      };
      attendance.push(record);
      return send(res, 201, record);
    });
  }

  if ((req.method === 'PUT' || req.method === 'PATCH') && id) {
    return readJsonBody(req).then((data) => {
      const record = getRecord(attendance, id);
      if (!record) return sendError(res, 404, 'Attendance record not found');
      const validationError = validateAttendance(data, true);
      if (validationError) return sendError(res, 400, validationError);
      if (data.studentId !== undefined && !findStudentOrError(res, data.studentId)) return;
      copyFields(record, data, ['studentId', 'date', 'className', 'status', 'remarks']);
      if (record.className) record.className = record.className.trim();
      if (record.remarks) record.remarks = String(record.remarks).trim();
      return send(res, 200, record);
    });
  }

  if (req.method === 'DELETE' && id) {
    const index = attendance.findIndex((record) => record.id === id);
    if (index === -1) return sendError(res, 404, 'Attendance record not found');
    return send(res, 200, { message: 'Attendance record deleted', attendance: attendance.splice(index, 1)[0] });
  }

  return sendError(res, 405, 'Method not allowed');
}

function handleMarks(req, res, pathParts, searchParams) {
  const id = pathParts[1] ? getId(pathParts[1]) : null;
  if (pathParts.length > 2 || (pathParts[1] && !id)) return sendError(res, 400, 'Invalid mark ID');

  if (req.method === 'GET') {
    if (id) {
      const mark = getRecord(marks, id);
      return mark ? send(res, 200, mark) : sendError(res, 404, 'Mark not found');
    }
    return send(res, 200, getFilteredRecords(marks, searchParams, ['studentId', 'subject', 'term', 'assessmentType']));
  }

  if (req.method === 'POST' && !id) {
    return readJsonBody(req).then((data) => {
      const validationError = validateMark(data);
      if (validationError) return sendError(res, 400, validationError);
      if (!findStudentOrError(res, data.studentId)) return;
      const mark = {
        id: nextMarkId++, studentId: data.studentId, subject: data.subject.trim(),
        term: data.term.trim(), assessmentType: data.assessmentType.trim(),
        score: data.score, maxScore: data.maxScore,
        remarks: data.remarks ? String(data.remarks).trim() : ''
      };
      marks.push(mark);
      return send(res, 201, mark);
    });
  }

  if ((req.method === 'PUT' || req.method === 'PATCH') && id) {
    return readJsonBody(req).then((data) => {
      const mark = getRecord(marks, id);
      if (!mark) return sendError(res, 404, 'Mark not found');
      const validationError = validateMark({ ...mark, ...data }, false);
      if (validationError) return sendError(res, 400, validationError);
      if (data.studentId !== undefined && !findStudentOrError(res, data.studentId)) return;
      copyFields(mark, data, ['studentId', 'subject', 'term', 'assessmentType', 'score', 'maxScore', 'remarks']);
      for (const field of ['subject', 'term', 'assessmentType', 'remarks']) {
        if (typeof mark[field] === 'string') mark[field] = mark[field].trim();
      }
      return send(res, 200, mark);
    });
  }

  if (req.method === 'DELETE' && id) {
    const index = marks.findIndex((mark) => mark.id === id);
    if (index === -1) return sendError(res, 404, 'Mark not found');
    return send(res, 200, { message: 'Mark deleted', mark: marks.splice(index, 1)[0] });
  }

  return sendError(res, 405, 'Method not allowed');
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathParts = url.pathname.split('/').filter(Boolean);

    if (url.pathname === '/' && req.method === 'GET') {
      return send(res, 200, {
        message: 'Student Management System API',
        endpoints: ['/students', '/teachers', '/attendance', '/marks']
      });
    }

    if (pathParts[0] === 'students') return await handleStudents(req, res, pathParts, url.searchParams);
    if (pathParts[0] === 'teachers') return await handleTeachers(req, res, pathParts);
    if (pathParts[0] === 'attendance') return await handleAttendance(req, res, pathParts, url.searchParams);
    if (pathParts[0] === 'marks') return await handleMarks(req, res, pathParts, url.searchParams);

    return sendError(res, 404, 'Not found');
  } catch (error) {
    if (error.status) return sendError(res, error.status, error.message);
    console.error(error);
    return sendError(res, 500, 'Server error');
  }
});

server.listen(PORT, () => {
  console.log(`Student Management API: http://localhost:${PORT}`);
  console.log('Available modules: /students, /teachers, /attendance, /marks');
});

