document.addEventListener('DOMContentLoaded', function() {
     fetchBlogPosts();
    
     setupBlogFilters();
});

function fetchBlogPosts() {
    fetch('data/blog.json')
        .then(response => response.json())
        .then(posts => {
            displayBlogPosts(posts);
        })
        .catch(error => {
            console.error('Error loading blog posts:', error);
            document.getElementById('blogPosts').innerHTML = 
                '<p>Error loading blog posts. Please try again later.</p>';
        });
}

function displayBlogPosts(posts) {
    const blogGrid = document.getElementById('blogPosts');
    blogGrid.innerHTML = '';
    
    if (posts.length === 0) {
        blogGrid.innerHTML = '<p>No blog posts found.</p>';
        return;
    }
    
    posts.forEach(post => {
        const blogCard = document.createElement('article');
        blogCard.className = `blog-card ${post.category}`;
        blogCard.innerHTML = `
            <div class="blog-image" style="background-image: url('${post.image}')"></div>
            <div class="blog-content">
                <div class="blog-meta">
                    <span>${post.date}</span>
                    <span class="blog-category ${post.category}">${post.category}</span>
                </div>
                <h3>${post.title}</h3>
                <p class="blog-excerpt">${post.excerpt}</p>
                <a href="#" class="read-more" data-post-id="${post.id}">Read More</a>
            </div>
        `;
        blogGrid.appendChild(blogCard);
    });
    
 document.querySelectorAll('.read-more').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const postId = this.getAttribute('data-post-id');
        window.location.href = `blog-post.html?id=${postId}`;
    });
});
}

function setupBlogFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
             filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
             const filter = this.getAttribute('data-filter');
            filterBlogPosts(filter);
        });
    });
}

function filterBlogPosts(filter) {
    const blogCards = document.querySelectorAll('.blog-card');
    
    blogCards.forEach(card => {
        if (filter === 'all') {
            card.style.display = 'block';
        } else {
            if (card.classList.contains(filter)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        }
    });
}