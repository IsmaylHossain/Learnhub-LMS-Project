 document.addEventListener('DOMContentLoaded', function() {
     if (document.getElementById('coursesContainer')) {
        loadCourses();
        
         document.getElementById('categoryFilter').addEventListener('change', loadCourses);
        document.getElementById('levelFilter').addEventListener('change', loadCourses);
    }
    
     if (document.getElementById('courseDetails')) {
        loadCourseDetails();
    }
    
     if (document.getElementById('enrolledCourses')) {
        loadEnrolledCourses();
        loadRecommendedCourses();
    }
    
     const enrollBtn = document.getElementById('enrollBtn');
    if (enrollBtn) {
        enrollBtn.addEventListener('click', enrollInCourse);
    }
});

 function loadCourses() {
    const category = document.getElementById('categoryFilter').value;
    const level = document.getElementById('levelFilter').value;
    
    fetch('data/courses.json')
        .then(response => response.json())
        .then(courses => {
             let filteredCourses = courses;
            
            if (category !== 'all') {
                filteredCourses = filteredCourses.filter(course => course.category === category);
            }
            
            if (level !== 'all') {
                filteredCourses = filteredCourses.filter(course => course.level === level);
            }
            
             displayCourses(filteredCourses, 'coursesContainer');
        })
        .catch(error => console.error('Error loading courses:', error));
}

 function displayCourses(courses, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    
    if (courses.length === 0) {
        container.innerHTML = '<p>No courses found matching your criteria.</p>';
        return;
    }
    
    courses.forEach(course => {
        const courseCard = document.createElement('div');
        courseCard.className = 'course-card';
        courseCard.innerHTML = `
            <div class="course-img" style="background-image: url('${course.image}')"></div>
            <div class="course-content">
                <h3>${course.title}</h3>
                <p>${course.shortDescription}</p>
                <div class="course-meta">
                    <span>${course.instructor}</span>
                    <span>${course.duration}</span>
                </div>
                <a href="course-detail.html?id=${course.id}" class="btn">View Course</a>
            </div>
        `;
        container.appendChild(courseCard);
    });
}


 function loadCourseDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const courseId = urlParams.get('id');
    
    if (!courseId) {
        window.location.href = 'courses.html';
        return;
    }
    
    fetch('data/courses.json')
        .then(response => response.json())
        .then(courses => {
            const course = courses.find(c => c.id == courseId);
            
            if (!course) {
                window.location.href = 'courses.html';
                return;
            }
            
            displayCourseDetails(course);
            checkEnrollment(course.id);
        })
        .catch(error => console.error('Error loading course details:', error));
}

 function displayCourseDetails(course) {
    const container = document.getElementById('courseDetails');
    container.innerHTML = `
        <div class="course-header">
            <div class="course-header-img" style="background-image: url('${course.image}')"></div>
            <div class="course-header-content">
                <h2>${course.title}</h2>
                <p class="instructor">Instructor: ${course.instructor}</p>
                <p class="rating">Rating: ${course.rating} ★</p>
                <p class="level">Level: ${course.level}</p>
                <p class="price">$${course.price}</p>
                <p class="duration">Duration: ${course.duration}</p>
            </div>
        </div>
        <div class="course-description">
            <h3>Course Description</h3>
            <p>${course.description}</p>
        </div>
        <div class="course-outline">
            <h3>What You'll Learn</h3>
            <ul>
                ${course.learningPoints.map(point => `<li>${point}</li>`).join('')}
            </ul>
        </div>
    `;
}

 function checkEnrollment(courseId) {
    const user = getCurrentUser();
    const enrollmentSection = document.getElementById('enrollmentSection');
    const progressSection = document.getElementById('progressSection');
    
    if (!user) {
        enrollmentSection.style.display = 'none';
        progressSection.style.display = 'none';
        return;
    }
    
    const isEnrolled = user.enrolledCourses && user.enrolledCourses.some(c => c.courseId == courseId);
    
    if (isEnrolled) {
        enrollmentSection.style.display = 'none';
        progressSection.style.display = 'block';
        loadCourseProgress(courseId);
    } else {
        enrollmentSection.style.display = 'block';
        progressSection.style.display = 'none';
    }
}

 function enrollInCourse() {
    const user = getCurrentUser();
    
    if (!user) {
        alert('Please login to enroll in courses.');
        window.location.href = 'login.html';
        return;
    }
    
    const urlParams = new URLSearchParams(window.location.search);
    const courseId = urlParams.get('id');
    
    if (!courseId) {
        alert('Course not found.');
        return;
    }
    
    fetch('data/courses.json')
        .then(response => response.json())
        .then(courses => {
            const course = courses.find(c => c.id == courseId);
            
            if (!course) {
                alert('Course not found.');
                return;
            }
            
             const users = JSON.parse(localStorage.getItem('users')) || [];
            const currentUserIndex = users.findIndex(u => u.id === user.id);
            
            if (currentUserIndex !== -1) {
                if (!users[currentUserIndex].enrolledCourses) {
                    users[currentUserIndex].enrolledCourses = [];
                }
                
                 if (users[currentUserIndex].enrolledCourses.some(c => c.courseId == courseId)) {
                    alert('You are already enrolled in this course.');
                    return;
                }
                
                 users[currentUserIndex].enrolledCourses.push({
                    courseId: course.id,
                    progress: 0,
                    completedLessons: []
                });
                
                localStorage.setItem('users', JSON.stringify(users));
                localStorage.setItem('currentUser', JSON.stringify(users[currentUserIndex]));
                
                alert('Enrollment successful!');
                window.location.reload();
            }
        })
        .catch(error => console.error('Error enrolling in course:', error));
}

 function loadCourseProgress(courseId) {
    const user = getCurrentUser();
    const courseProgress = user.enrolledCourses.find(c => c.courseId == courseId);
    
    if (!courseProgress) return;
    
     const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    progressFill.style.width = `${courseProgress.progress}%`;
    progressText.textContent = `${courseProgress.progress}% Complete`;
    
     fetch('data/courses.json')
        .then(response => response.json())
        .then(courses => {
            const course = courses.find(c => c.id == courseId);
            
            if (!course) return;
            
            displayCourseModules(course, courseProgress.completedLessons);
        })
        .catch(error => console.error('Error loading course modules:', error));
}

 function displayCourseModules(course, completedLessons) {
    const container = document.getElementById('courseModules');
    container.innerHTML = '';
    
    course.modules.forEach(module => {
        const moduleElement = document.createElement('div');
        moduleElement.className = 'module';
        moduleElement.innerHTML = `
            <div class="module-header">
                <h4>${module.title}</h4>
                <span>${module.lessons.length} lessons</span>
            </div>
            <div class="module-content">
                ${module.lessons.map(lesson => `
                    <div class="lesson">
                        <input type="checkbox" id="lesson-${lesson.id}" ${completedLessons.includes(lesson.id) ? 'checked' : ''}>
                        <label for="lesson-${lesson.id}"><a href="${lesson.link}">${lesson.title }</a> </label>
                    </div>
                `).join('')}
            </div>
        `;
        
         const checkboxes = moduleElement.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                updateLessonProgress(course.id, this.id.replace('lesson-', ''), this.checked);
            });
        });
        
        container.appendChild(moduleElement);
    });
}

 function updateLessonProgress(courseId, lessonId, isCompleted) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const currentUser = getCurrentUser();
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    
    if (userIndex === -1) return;
    
    const courseIndex = users[userIndex].enrolledCourses.findIndex(c => c.courseId == courseId);
    
    if (courseIndex === -1) return;
    
     if (isCompleted) {
        if (!users[userIndex].enrolledCourses[courseIndex].completedLessons.includes(lessonId)) {
            users[userIndex].enrolledCourses[courseIndex].completedLessons.push(lessonId);
        }
    } else {
        users[userIndex].enrolledCourses[courseIndex].completedLessons = 
            users[userIndex].enrolledCourses[courseIndex].completedLessons.filter(id => id !== lessonId);
    }
    
     fetch('data/courses.json')
        .then(response => response.json())
        .then(courses => {
            const course = courses.find(c => c.id == courseId);
            
            if (!course) return;
            
             let totalLessons = 0;
            course.modules.forEach(module => {
                totalLessons += module.lessons.length;
            });
            
             const completedCount = users[userIndex].enrolledCourses[courseIndex].completedLessons.length;
            const newProgress = Math.round((completedCount / totalLessons) * 100);
            
             users[userIndex].enrolledCourses[courseIndex].progress = newProgress;
            
             localStorage.setItem('users', JSON.stringify(users));
            localStorage.setItem('currentUser', JSON.stringify(users[userIndex]));
            
             const progressFill = document.getElementById('progressFill');
            const progressText = document.getElementById('progressText');
            progressFill.style.width = `${newProgress}%`;
            progressText.textContent = `${newProgress}% Complete`;
        })
        .catch(error => console.error('Error updating progress:', error));
}

 function loadEnrolledCourses() {
    const user = getCurrentUser();
    
    if (!user || !user.enrolledCourses || user.enrolledCourses.length === 0) {
        document.getElementById('enrolledCourses').innerHTML = '<p>You are not enrolled in any courses yet.</p>';
        return;
    }
    
    fetch('data/courses.json')
        .then(response => response.json())
        .then(courses => {
            const enrolledCourses = user.enrolledCourses.map(enrollment => {
                const course = courses.find(c => c.id == enrollment.courseId);
                return {...course, progress: enrollment.progress};
            });
            
            displayCourses(enrolledCourses, 'enrolledCourses');
        })
        .catch(error => console.error('Error loading enrolled courses:', error));
}

 function loadRecommendedCourses() {
    fetch('data/courses.json')
        .then(response => response.json())
        .then(courses => {
             const recommended = [...courses].sort(() => 0.5 - Math.random()).slice(0, 3);
            displayCourses(recommended, 'recommendedCourses');
        })
        .catch(error => console.error('Error loading recommended courses:', error));
}