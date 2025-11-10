// User session management
const USER_KEY = 'fruitsplash_user';

// Check if user is logged in
function isLoggedIn() {
  return localStorage.getItem(USER_KEY) !== null;
}

// Get current user
function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch (e) { return null; }
}

// API Base URL
const API_URL = 'http://localhost:5000/api';

// Handle login
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailInput = loginForm.querySelector('input[type="email"]');
    const passwordInput = loginForm.querySelector('input[type="password"]');
    const email = emailInput ? emailInput.value.trim() : '';
    const password = passwordInput ? passwordInput.value : '';
    
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }
      
      // Store user data and token
      localStorage.setItem(USER_KEY, JSON.stringify({
        ...data.user,
        token: data.token,
        loginTime: new Date().toISOString()
      }));
      
      alert('✅ Login successful! Welcome back to Fruit Splash!');
      window.location.href = 'index.html';
    } catch (error) {
      alert('❌ ' + (error.message || 'Login failed. Please try again.'));
    }
  });
}

// Handle register
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nameInput = registerForm.querySelector('input[type="text"], input[name="name"]');
    const emailInput = registerForm.querySelector('input[type="email"]');
    const passwordInputs = registerForm.querySelectorAll('input[type="password"]');
    const phoneInput = registerForm.querySelector('input[type="tel"]');
    
    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const password = passwordInputs[0] ? passwordInputs[0].value : '';
    const confirmPassword = passwordInputs[1] ? passwordInputs[1].value : '';
    const phone = phoneInput ? phoneInput.value.trim() : '';
    
    // Check if passwords match
    if (password !== confirmPassword) {
      alert('❌ Passwords do not match. Please try again.');
      return;
    }
    
    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }
      
      alert('🎉 Account created successfully! You can now login.');
      window.location.href = 'login.html';
    } catch (error) {
      alert('❌ ' + (error.message || 'Registration failed. Please try again.'));
    }
  });
}

// Handle sign out
window.signOut = function() {
  localStorage.removeItem(USER_KEY);
  window.location.href = 'login.html';
}

// Update navigation based on auth state
function updateNavigation() {
  const user = getCurrentUser();
  const navRight = document.querySelector('.nav-right');
  if (!navRight) return;

  // Remove existing auth-related elements
  const existingLoginLink = navRight.querySelector('a[href="login.html"]');
  const existingRegisterLink = navRight.querySelector('a[href="register.html"]');
  const existingProfileLink = navRight.querySelector('.profile-link');

  if (existingLoginLink) existingLoginLink.remove();
  if (existingRegisterLink) existingRegisterLink.remove();
  if (existingProfileLink) existingProfileLink.remove();

  if (user) {
    // Create profile dropdown
    const profileLink = document.createElement('div');
    profileLink.className = 'profile-link';
    profileLink.innerHTML = `
      <button class="user-btn" aria-expanded="false" aria-haspopup="true" title="User menu">
        <span class="user-icon">
          <i class="fa-solid fa-user"></i>
          <span class="user-name">${user.name.split(' ')[0]}</span>
        </span>
      </button>
      <div class="profile-dropdown" role="menu" aria-hidden="true">
        <div class="profile-info">
          <p><strong>${user.name}</strong></p>
          <p>${user.email}</p>
        </div>
        <div class="dropdown-links">
          <a href="profile.html" class="dropdown-link" id="myProfileLink">
            <i class="fas fa-user"></i>
            <span>My Profile</span>
          </a>
          <button onclick="signOut()" class="sign-out-btn">
            <i class="fas fa-sign-out-alt"></i>
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    `;

    // Insert before cart icon
    const cartIcon = navRight.querySelector('.cart-icon');
    if (cartIcon) {
      navRight.insertBefore(profileLink, cartIcon);
    } else {
      navRight.appendChild(profileLink);
    }

    // Add click handler for dropdown
    const userBtn = profileLink.querySelector('.user-btn');
    const dropdown = profileLink.querySelector('.profile-dropdown');

    userBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isExpanded = userBtn.getAttribute('aria-expanded') === 'true';
      userBtn.setAttribute('aria-expanded', !isExpanded);
      dropdown.setAttribute('aria-hidden', isExpanded);
      profileLink.classList.toggle('open');
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!profileLink.contains(e.target)) {
        userBtn.setAttribute('aria-expanded', 'false');
        dropdown.setAttribute('aria-hidden', 'true');
        profileLink.classList.remove('open');
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && profileLink.classList.contains('open')) {
        userBtn.setAttribute('aria-expanded', 'false');
        dropdown.setAttribute('aria-hidden', 'true');
        profileLink.classList.remove('open');
      }
    });
  } else {
    // Show login/register links
    const loginLink = document.createElement('a');
    loginLink.href = 'login.html';
    loginLink.textContent = 'Login';
    
    const registerLink = document.createElement('a');
    registerLink.href = 'register.html';
    registerLink.textContent = 'Register';

    const cartIcon = navRight.querySelector('.cart-icon');
    if (cartIcon) {
      navRight.insertBefore(registerLink, cartIcon);
      navRight.insertBefore(loginLink, registerLink);
    } else {
      navRight.appendChild(loginLink);
      navRight.appendChild(registerLink);
    }
  }
}

// Handle forgot password
const forgotForm = document.getElementById('forgotForm');
if (forgotForm) {
  forgotForm.addEventListener('submit', e => {
    e.preventDefault();
    alert('📧 Password reset link has been sent to your email.');
    window.location.href = 'login.html';
  });
}
