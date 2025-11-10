// Auth Helper Functions
const USER_KEY = 'fruitsplash_user';

// Check if user is logged in
window.isLoggedIn = function() {
  return localStorage.getItem(USER_KEY) !== null;
}

// Get current user
window.getCurrentUser = function() {
  return JSON.parse(localStorage.getItem(USER_KEY));
}

// Handle sign out
window.signOut = function() {
  localStorage.removeItem(USER_KEY);
  window.location.href = 'login.html';
}

// Update navigation based on auth state
window.updateNavigation = function() {
  const user = getCurrentUser();
  const navRight = document.querySelector('.nav-right');
  if (!navRight) return;

  // Remove existing profile link if any
  const existingProfile = navRight.querySelector('.profile-link');
  if (existingProfile) {
    existingProfile.remove();
  }

  // Remove default login/register links if logged in
  const loginLink = navRight.querySelector('a[href="login.html"]');
  const registerLink = navRight.querySelector('a[href="register.html"]');
  if (loginLink) loginLink.remove();
  if (registerLink) registerLink.remove();

  // Create profile element
  const profileElement = document.createElement('div');
  profileElement.className = 'profile-link';
  
  if (user) {
    // Show user profile and sign out
    profileElement.innerHTML = `
      <div class="user-menu">
        <span class="user-icon">👤</span>
        <div class="profile-dropdown">
          <a href="profile.html" class="profile-menu-item">
            <i class="fas fa-user"></i>
            My Profile
          </a>
          <button onclick="signOut()" class="sign-out-btn">Sign Out</button>
        </div>
      </div>
    `;
  } else {
    // Show login/register links
    if (!window.location.pathname.includes('login.html') && 
        !window.location.pathname.includes('register.html')) {
      profileElement.innerHTML = `
        <a href="login.html" class="auth-link">Login</a>
        <a href="register.html" class="auth-link">Register</a>
      `;
    }
  }
  
  navLinks.appendChild(profileElement);
}

// Check auth on page load
document.addEventListener('DOMContentLoaded', () => {
  // Skip auth check for auth-related pages
  if (window.location.pathname.includes('login.html') || 
      window.location.pathname.includes('register.html') || 
      window.location.pathname.includes('forgot.html')) {
    return;
  }

  // Redirect to login if not authenticated
  if (!isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }

  // Update navigation with profile
  updateNavigation();
});