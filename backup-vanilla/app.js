/* =====================================================
   UNIBEN GPA Calculator - Application Logic
   ===================================================== */

// UNIBEN Grading Scale
const GRADE_POINTS = {
    'A': 5,
    'B': 4,
    'C': 3,
    'D': 2,
    'E': 1,
    'F': 0
};

// Application State
let courses = [];
let semesters = [];
let editingCourseIndex = null;
let editingSemesterIndex = null;

// DOM Elements
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const coursesList = document.getElementById('courses-list');
const semestersList = document.getElementById('semesters-list');
const courseModal = document.getElementById('course-modal');
const semesterModal = document.getElementById('semester-modal');
const courseForm = document.getElementById('course-form');
const semesterForm = document.getElementById('semester-form');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
    setupTabNavigation();
    updateGPADisplay();
    updateCGPADisplay();
    renderCourses();
    renderSemesters();
});

/* =====================================================
   Tab Navigation
   ===================================================== */
function setupTabNavigation() {
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab;

            // Update active tab button
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Update active tab content
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === `${tabId}-tab`) {
                    content.classList.add('active');
                }
            });
        });
    });
}

/* =====================================================
   GPA Calculation
   ===================================================== */
function calculateGPA() {
    if (courses.length === 0) {
        return { gpa: 0, totalUnits: 0, totalPoints: 0 };
    }

    let totalUnits = 0;
    let totalPoints = 0;

    courses.forEach(course => {
        const gradePoint = GRADE_POINTS[course.grade];
        const qualityPoints = course.creditUnit * gradePoint;
        totalUnits += course.creditUnit;
        totalPoints += qualityPoints;
    });

    const gpa = totalUnits > 0 ? totalPoints / totalUnits : 0;

    return { gpa, totalUnits, totalPoints };
}

function updateGPADisplay() {
    const { gpa, totalUnits, totalPoints } = calculateGPA();
    const gpaEl = document.getElementById('gpa-value');

    // Subtle feedback when value changes
    if (gpaEl.textContent !== gpa.toFixed(2)) {
        gpaEl.style.opacity = '0.5';
        setTimeout(() => {
            gpaEl.textContent = gpa.toFixed(2);
            gpaEl.style.opacity = '1';
        }, 80);
    } else {
        gpaEl.textContent = gpa.toFixed(2);
    }

    document.getElementById('total-units').textContent = totalUnits;
    document.getElementById('total-points').textContent = totalPoints;
}

/* =====================================================
   CGPA Calculation
   ===================================================== */
function calculateCGPA() {
    if (semesters.length === 0) {
        return { cgpa: 0, totalUnits: 0, totalPoints: 0 };
    }

    let totalUnits = 0;
    let totalPoints = 0;

    semesters.forEach(semester => {
        totalUnits += semester.units;
        totalPoints += semester.units * semester.gpa;
    });

    const cgpa = totalUnits > 0 ? totalPoints / totalUnits : 0;

    return { cgpa, totalUnits, totalPoints: totalPoints.toFixed(2) };
}

function updateCGPADisplay() {
    const { cgpa, totalUnits, totalPoints } = calculateCGPA();
    const cgpaEl = document.getElementById('cgpa-value');

    // Subtle feedback when value changes
    if (cgpaEl.textContent !== cgpa.toFixed(2)) {
        cgpaEl.style.opacity = '0.5';
        setTimeout(() => {
            cgpaEl.textContent = cgpa.toFixed(2);
            cgpaEl.style.opacity = '1';
        }, 80);
    } else {
        cgpaEl.textContent = cgpa.toFixed(2);
    }

    document.getElementById('cgpa-total-units').textContent = totalUnits;
    document.getElementById('cgpa-total-points').textContent = totalPoints;
}

/* =====================================================
   Course Management
   ===================================================== */
function addCourse() {
    editingCourseIndex = null;
    document.getElementById('modal-title').textContent = 'Add course';
    courseForm.reset();
    openModal();
}

function editCourse(index) {
    editingCourseIndex = index;
    const course = courses[index];

    document.getElementById('modal-title').textContent = 'Edit course';
    document.getElementById('course-name').value = course.name;
    document.getElementById('credit-unit').value = course.creditUnit;
    document.getElementById('grade').value = course.grade;

    openModal();
}

function deleteCourse(index) {
    courses.splice(index, 1);
    saveToStorage();
    renderCourses();
    updateGPADisplay();
}

function saveCourse(event) {
    event.preventDefault();

    const course = {
        name: document.getElementById('course-name').value.trim(),
        creditUnit: parseInt(document.getElementById('credit-unit').value),
        grade: document.getElementById('grade').value
    };

    if (editingCourseIndex !== null) {
        courses[editingCourseIndex] = course;
    } else {
        courses.push(course);
    }

    saveToStorage();
    closeModal();
    renderCourses();
    updateGPADisplay();
}

function renderCourses() {
    const emptyState = document.getElementById('empty-courses');

    if (courses.length === 0) {
        coursesList.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    coursesList.innerHTML = courses.map((course, index) => `
        <div class="course-card">
            <div class="course-grade">${course.grade}</div>
            <div class="course-info">
                <div class="course-name">${escapeHtml(course.name)}</div>
                <div class="course-details">
                    <span>${course.creditUnit} units</span>
                    <span>${GRADE_POINTS[course.grade]} points</span>
                </div>
            </div>
            <div class="course-actions">
                <button class="action-btn" onclick="editCourse(${index})" aria-label="Edit course">✎</button>
                <button class="action-btn delete" onclick="deleteCourse(${index})" aria-label="Remove course">✕</button>
            </div>
        </div>
    `).join('');
}

/* =====================================================
   Semester Management
   ===================================================== */
function addSemester() {
    editingSemesterIndex = null;
    document.getElementById('semester-modal-title').textContent = 'Add semester';
    semesterForm.reset();
    openSemesterModal();
}

function editSemester(index) {
    editingSemesterIndex = index;
    const semester = semesters[index];

    document.getElementById('semester-modal-title').textContent = 'Edit semester';
    document.getElementById('semester-name').value = semester.name;
    document.getElementById('semester-units').value = semester.units;
    document.getElementById('semester-gpa').value = semester.gpa;

    openSemesterModal();
}

function deleteSemester(index) {
    semesters.splice(index, 1);
    saveToStorage();
    renderSemesters();
    updateCGPADisplay();
}

function saveSemester(event) {
    event.preventDefault();

    const semester = {
        name: document.getElementById('semester-name').value.trim(),
        units: parseInt(document.getElementById('semester-units').value),
        gpa: parseFloat(document.getElementById('semester-gpa').value)
    };

    // Validate GPA
    if (semester.gpa > 5) {
        alert('GPA cannot exceed 5.00');
        return;
    }

    if (editingSemesterIndex !== null) {
        semesters[editingSemesterIndex] = semester;
    } else {
        semesters.push(semester);
    }

    saveToStorage();
    closeSemesterModal();
    renderSemesters();
    updateCGPADisplay();
}

function renderSemesters() {
    const emptyState = document.getElementById('empty-semesters');

    if (semesters.length === 0) {
        semestersList.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    semestersList.innerHTML = semesters.map((semester, index) => `
        <div class="semester-card">
            <div class="semester-info">
                <div class="semester-name">${escapeHtml(semester.name)}</div>
                <div class="semester-details">
                    <span>${semester.units} units</span>
                </div>
            </div>
            <div class="semester-gpa">
                <div class="gpa-value">${semester.gpa.toFixed(2)}</div>
                <div class="gpa-label">GPA</div>
            </div>
            <div class="semester-actions">
                <button class="action-btn" onclick="editSemester(${index})" aria-label="Edit semester">✎</button>
                <button class="action-btn delete" onclick="deleteSemester(${index})" aria-label="Remove semester">✕</button>
            </div>
        </div>
    `).join('');
}

/* =====================================================
   Modal Controls
   ===================================================== */
function openModal() {
    courseModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    courseModal.classList.remove('active');
    document.body.style.overflow = '';
    courseForm.reset();
    editingCourseIndex = null;
}

function openSemesterModal() {
    semesterModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeSemesterModal() {
    semesterModal.classList.remove('active');
    document.body.style.overflow = '';
    semesterForm.reset();
    editingSemesterIndex = null;
}

// Close modal on overlay click
courseModal.addEventListener('click', (e) => {
    if (e.target === courseModal) {
        closeModal();
    }
});

semesterModal.addEventListener('click', (e) => {
    if (e.target === semesterModal) {
        closeSemesterModal();
    }
});

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
        closeSemesterModal();
    }
});

/* =====================================================
   Grading Info Toggle
   ===================================================== */
function toggleGradingInfo() {
    const infoCard = document.getElementById('grading-info');
    infoCard.classList.toggle('collapsed');
}

/* =====================================================
   Local Storage
   ===================================================== */
function saveToStorage() {
    try {
        localStorage.setItem('uniben_gpa_courses', JSON.stringify(courses));
        localStorage.setItem('uniben_gpa_semesters', JSON.stringify(semesters));
    } catch (e) {
        console.warn('Could not save to localStorage:', e);
    }
}

function loadFromStorage() {
    try {
        const savedCourses = localStorage.getItem('uniben_gpa_courses');
        const savedSemesters = localStorage.getItem('uniben_gpa_semesters');

        if (savedCourses) {
            courses = JSON.parse(savedCourses);
        }

        if (savedSemesters) {
            semesters = JSON.parse(savedSemesters);
        }
    } catch (e) {
        console.warn('Could not load from localStorage:', e);
    }
}

/* =====================================================
   Utility Functions
   ===================================================== */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
