document.addEventListener('DOMContentLoaded', function() {
    
    const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get('id');
    
    if (!postId) {
        window.location.href = 'blog.html';
        return;
    }
    
     
    fetchBlogPost(postId);
});

function fetchBlogPost(postId) {
    fetch('data/blog.json')
        .then(response => response.json())
        .then(posts => {
            const post = posts.find(p => p.id == postId);
            
            if (!post) {
                window.location.href = 'blog.html';
                return;
            }
            
            displayBlogPost(post);
        })
        .catch(error => {
            console.error('Error loading blog post:', error);
            document.getElementById('blogPostContent').innerHTML = 
                '<p>Error loading blog post. Please try again later.</p>';
        });
}

function displayBlogPost(post) {
    const container = document.getElementById('blogPostContent');
    
     
    document.title = `${post.title} - LearnHub Blog`;
    
     
    let html = `
        <div class="blog-post-header">
            <span class="blog-category ${post.category}">${post.category}</span>
            <h1 class="blog-post-title">${post.title}</h1>
            <div class="blog-post-meta">
                <span>${post.date}</span>
                <span class="blog-post-author">
                    <img src="${post.authorAvatar}" alt="${post.author}" class="author-avatar">
                    <span>By ${post.author}</span>
                </span>
            </div>
        </div>
        
        <img src="${post.image}" alt="${post.title}" class="blog-post-image">
        
        <div class="blog-post-content">
            ${post.content}
        </div>
    `;
    
     
    if (post.relatedCourse) {
        html += `
            <div class="related-course">
                <h3>Related Course</h3>
                <p>This article relates to content in our <a href="courses.html?id=${post.relatedCourse}">${getCourseName(post.relatedCourse)}</a> course.</p>
            </div>
        `;
    }
    
    container.innerHTML = html;
}

 
function getCourseName(courseId) {
    const courses = {
        1: "Introduction to JavaScript",
        2: "Advanced CSS and Sass",
        3: "Python for Data Science",
        4: "Digital Marketing Fundamentals",
        5: "Machine Learning Basics"
    };
    return courses[courseId] || "related course";
}