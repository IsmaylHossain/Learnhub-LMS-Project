 document.addEventListener('DOMContentLoaded', function() {
     
    updateNavigation();
});


 function updateNavigation() {
    const user = getCurrentUser();
    const loginLink = document.getElementById('loginLink');
    const dashboardLink = document.getElementById('dashboardLink');
    
    if (user) {
        if (loginLink) loginLink.style.display = 'none';
        if (dashboardLink) dashboardLink.style.display = 'inline-block';
    } else {
        if (loginLink) loginLink.style.display = 'inline-block';
        if (dashboardLink) dashboardLink.style.display = 'none';
    }
}

 function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser'));
}