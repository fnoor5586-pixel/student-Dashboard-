// Constructor Function for Student
function Student(name, age, course, email, grade) {
    this.id = Date.now() + Math.random();
    this.name = name;
    this.age = age;
    this.course = course;
    this.email = email;
    this.grade = grade;
}

// Student Methods using prototype
Student.prototype.introduce = function() {
    return `Hi, I'm ${this.name}, ${this.age} years old, studying ${this.course}`;
};

Student.prototype.getCourseDetails = function() {
    return {
        course: this.course,
        grade: this.grade,
        studentInfo: {
            name: this.name,
            age: this.age,
            email: this.email
        }
    };
};

Student.prototype.getGradeStatus = function() {
    if (this.grade >= 90) return 'Excellent';
    if (this.grade >= 80) return 'Good';
    if (this.grade >= 60) return 'Average';
    return 'Needs Improvement';
};

// Storage
let students = [];

function loadFromLocalStorage() {
    const stored = localStorage.getItem('students');
    if (stored) {
        students = JSON.parse(stored).map(s => new Student(s.name, s.age, s.course, s.email, s.grade));
    }
}

function saveToLocalStorage() {
    localStorage.setItem('students', JSON.stringify(students));
}

// Helper Functions
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function getGradeColor(grade) {
    if (grade >= 90) return 'badge-excellent';
    if (grade >= 80) return 'badge-good';
    if (grade >= 60) return 'badge-average';
    return 'badge-needs-improvement';
}

// Toast Notification System
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// DOM Manipulation
function addStudentToDOM(student) {
    const tbody = document.getElementById('student-tbody');
    const status = student.getGradeStatus();
    const statusClass = getGradeColor(student.grade);
    const row = document.createElement('tr');
    row.dataset.id = student.id;
    row.innerHTML = `
        <td>${student.name}</td>
        <td>${student.age}</td>
        <td>${student.course}</td>
        <td>${student.grade}%</td>
        <td><span class="badge ${statusClass}">${status}</span></td>
        <td>
            <button class="btn btn-secondary view-btn" data-id="${student.id}">View</button>
            <button class="btn btn-danger delete-btn" data-id="${student.id}">Delete</button>
        </td>
    `;
    tbody.appendChild(row);
}

function renderAllStudents() {
    document.getElementById('student-tbody').innerHTML = '';
    students.forEach(addStudentToDOM);
    updateMetrics();
}

function updateMetrics() {
    document.getElementById('total-students').textContent = students.length;
    const avgGrade = students.length
        ? Math.round(students.reduce((sum, s) => sum + s.grade, 0) / students.length)
        : 0;
    document.getElementById('avg-grade').textContent = `${avgGrade}%`;
    document.getElementById('active-courses').textContent = new Set(students.map(s => s.course)).size;
}

function openStudentModal(studentId) {
    const student = students.find(s => s.id == studentId);
    if (!student) return;
    const statusClass = getGradeColor(student.grade);
    document.getElementById('modal-body').innerHTML = `
        <p><strong>Name:</strong> ${student.name}</p>
        <p><strong>Age:</strong> ${student.age}</p>
        <p><strong>Course:</strong> ${student.course}</p>
        <p><strong>Email:</strong> ${student.email}</p>
        <p><strong>Grade:</strong> ${student.grade}%</p>
        <p><strong>Status:</strong> <span class="badge ${statusClass}">${student.getGradeStatus()}</span></p>
        <hr>
        <p><strong>Introduction:</strong> ${student.introduce()}</p>
        <p><strong>Course Details:</strong> ${JSON.stringify(student.getCourseDetails(), null, 2)}</p>
    `;
    document.getElementById('modal').classList.add('active');
}

function deleteStudent(id) {
    students = students.filter(s => s.id != id);
    saveToLocalStorage(); renderAllStudents();
    showToast('Student deleted successfully', 'success');
}

function clearAllStudents() {
    students = []; saveToLocalStorage(); renderAllStudents();
    showToast('All students cleared', 'success');
}

// Digital Clock (setInterval)
function updateClock() {
    const now = new Date();
    const h = now.getHours().toString().padStart(2, '0');
    const m = now.getMinutes().toString().padStart(2, '0');
    const s = now.getSeconds().toString().padStart(2, '0');
    document.getElementById('clock-time').textContent = `${h}:${m}:${s}`;

    const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    document.getElementById('clock-date').textContent =
        `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
}

// Study Timer (setInterval)
let timerRunning = false, timerSeconds = 0, timerInterval = null, sessionsCount = 0;

function startTimer() {
    if (timerRunning) return;
    timerRunning = true;
    timerInterval = setInterval(() => {
        timerSeconds++;
        document.getElementById('timer-display').textContent = formatTime(timerSeconds);
    }, 1000);
}
function pauseTimer() {
    if (!timerRunning) return;
    timerRunning = false; clearInterval(timerInterval);
}
function resetTimer() {
    pauseTimer(); timerSeconds = 0; sessionsCount++;
    document.getElementById('timer-display').textContent = '00:00';
    document.getElementById('sessions-count').textContent = sessionsCount;
}

// Auto Counter (setInterval)
let autoCounterInterval = null, isAutoCounterRunning = false, autoCounterValue = 0;

function updateCounter() { document.getElementById('counter-value').textContent = autoCounterValue; }

function toggleAutoCounter() {
    const btn = document.getElementById('counter-auto-toggle');
    if (isAutoCounterRunning) {
        clearInterval(autoCounterInterval);
        isAutoCounterRunning = false; btn.textContent = 'Auto: Off';
    } else {
        autoCounterInterval = setInterval(() => { autoCounterValue++; updateCounter(); }, 1000);
        isAutoCounterRunning = true; btn.textContent = 'Auto: On';
    }
}

// Navigation
function switchSection(sectionId) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
    document.querySelector(`[data-section="${sectionId}"]`).classList.add('active');
    document.getElementById('section-title').textContent = sectionId.charAt(0).toUpperCase() + sectionId.slice(1);
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage(); renderAllStudents();

    // Digital Clock
    setInterval(updateClock, 1000);
    updateClock();

    // Student Form Submit
    document.getElementById('student-form').addEventListener('submit', e => {
        e.preventDefault();
        const student = new Student(
            document.getElementById('name').value,
            parseInt(document.getElementById('age').value),
            document.getElementById('course').value,
            document.getElementById('email').value,
            parseInt(document.getElementById('grade').value)
        );
        students.push(student); saveToLocalStorage();
        addStudentToDOM(student); updateMetrics(); e.target.reset();
        showToast('Student added successfully', 'success');
    });

    // Search
    document.getElementById('search-input').addEventListener('input', e => {
        const term = e.target.value.toLowerCase();
        document.querySelectorAll('#student-tbody tr').forEach(row => {
            row.style.display = row.textContent.toLowerCase().includes(term) ? '' : 'none';
        });
    });

    // Navigation clicks
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', e => {
            e.preventDefault(); switchSection(item.dataset.section);
        });
    });

    // Hamburger menu
    document.getElementById('hamburger').addEventListener('click', () => {
        document.querySelector('.nav-links').classList.toggle('active');
    });

    // Timer buttons
    document.getElementById('timer-start').addEventListener('click', startTimer);
    document.getElementById('timer-pause').addEventListener('click', pauseTimer);
    document.getElementById('timer-reset').addEventListener('click', resetTimer);

    // Counter buttons
    document.getElementById('counter-increment').addEventListener('click', () => { autoCounterValue++; updateCounter(); });
    document.getElementById('counter-decrement').addEventListener('click', () => { autoCounterValue--; updateCounter(); });
    document.getElementById('counter-auto-toggle').addEventListener('click', toggleAutoCounter);
    document.getElementById('counter-reset').addEventListener('click', () => { autoCounterValue = 0; updateCounter(); });

    document.getElementById('clear-all').addEventListener('click', clearAllStudents);

    // Modal
    document.querySelector('.close').addEventListener('click', () => {
        document.getElementById('modal').classList.remove('active');
    });
    document.getElementById('modal').addEventListener('click', e => {
        if (e.target === e.currentTarget) e.currentTarget.classList.remove('active');
    });

    // View/Delete delegation
    document.getElementById('student-tbody').addEventListener('click', e => {
        if (e.target.classList.contains('view-btn')) openStudentModal(e.target.dataset.id);
        else if (e.target.classList.contains('delete-btn')) deleteStudent(e.target.dataset.id);
    });
});