// API Configuration
const API_BASE_URL = 'http://localhost:8000/api';

// State Management
let currentPage = 'dashboard';
let currentRequestFilter = 'all';
let currentComplaintFilter = 'all';
let currentNotificationFilter = 'all';
let currentPaymentFilter = 'all';
let userData = null;
let requestsList = [];
let complaintsList = [];
let notificationsList = [];
let paymentsList = [];

// ============ INITIALIZATION ============
document.addEventListener('DOMContentLoaded', async () => {
  // Check if user is authenticated
  const token = getAuthToken();
  if (!token) {
    window.location.href = 'auth.html';
    return;
  }

  initializeEventListeners();
  await loadUserData();
  updateDateTime();
  setInterval(updateDateTime, 1000);
  // Load dashboard on startup
  switchTab('dashboard');
});

function initializeEventListeners() {
  // Tab buttons (already handled by onclick attributes)
  
  // Logout
  document.getElementById('logout-btn').addEventListener('click', logout);

  // Profile button
  const profileButton = document.getElementById('user-menu-btn');
  if (profileButton) {
    profileButton.addEventListener('click', openProfile);
  }

  // Notification icon button
  document.getElementById('notif-icon-btn').addEventListener('click', () => {
    switchTab('notifications');
  });

  // Request search
  const requestSearch = document.getElementById('request-search');
  if (requestSearch) {
    requestSearch.addEventListener('input', displayRequestsFromDashboard);
  }

  // Complaint search
  const complaintSearch = document.getElementById('complaint-search');
  if (complaintSearch) {
    complaintSearch.addEventListener('input', displayComplaintsFromDashboard);
  }

  // Feedback rating stars
  setupFeedbackRating();

  // Feedback character counter
  const feedbackComment = document.getElementById('feedback-comment');
  if (feedbackComment) {
    feedbackComment.addEventListener('input', updateFeedbackCharCount);
  }

  // Tab header close buttons for modals are already inline

  // Custom dropdown handler
  setupCustomDropdowns();
}

function setupCustomDropdowns() {
  const customSelects = document.querySelectorAll('.custom-select');
  
  // Remove any existing listeners first by cloning
  customSelects.forEach(selectElement => {
    const selectValueClone = selectElement.querySelector('.select-value').cloneNode(false);
    selectElement.querySelector('.select-value').replaceWith(selectValueClone);
  });
  
  customSelects.forEach(selectElement => {
    const selectValue = selectElement.querySelector('.select-value');
    const options = selectElement.querySelectorAll('.select-option');
    const hiddenInput = selectElement.nextElementSibling; // Gets the hidden input
    
    // Toggle dropdown on select-value click
    selectValue.addEventListener('click', function(e) {
      e.stopPropagation();
      
      // Close all other dropdowns
      document.querySelectorAll('.custom-select.active').forEach(s => {
        if (s !== selectElement) {
          s.classList.remove('active');
        }
      });
      
      // Toggle current dropdown
      selectElement.classList.toggle('active');
    });
    
    // Handle option selection
    options.forEach(option => {
      option.addEventListener('click', function(e) {
        e.stopPropagation();
        
        const value = this.getAttribute('data-value');
        const label = this.textContent;
        
        // Update display and remove placeholder
        selectValue.textContent = label;
        selectValue.classList.remove('placeholder');
        
        // Update hidden input
        if (hiddenInput && hiddenInput.type === 'hidden') {
          hiddenInput.value = value;
        }
        
        // Update selected state
        options.forEach(opt => opt.classList.remove('selected'));
        this.classList.add('selected');
        
        // Close dropdown
        selectElement.classList.remove('active');
      });
    });
  });
  
  // Close dropdown when clicking outside
  document.addEventListener('click', function(e) {
    document.querySelectorAll('.custom-select.active').forEach(selectElement => {
      if (!selectElement.contains(e.target)) {
        selectElement.classList.remove('active');
      }
    });
  });
}

// ============ NAVIGATION - TAB SYSTEM ============
function switchTab(tabName) {
  // Update page title
  const titles = {
    'dashboard': 'Dashboard',
    'notifications': 'Notifications',
    'payments': 'My Payments'
  };
  document.getElementById('page-title').textContent = titles[tabName] || 'Dashboard';

  // Hide all tab content
  document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));

  // Show selected tab
  const tabElement = document.getElementById(`${tabName}-tab`);
  if (tabElement) {
    tabElement.classList.add('active');
    window.scrollTo(0, 0);
  }

  // Update active tab button
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  if (event && event.target) {
    event.target.classList.add('active');
  }

  currentPage = tabName;

  // Load tab-specific data
  if (tabName === 'notifications') {
    loadNotifications();
  } else if (tabName === 'payments') {
    loadPayments();
  } else if (tabName === 'dashboard') {
    loadDashboardData();
  }
}

// ============ MODAL SYSTEM ============
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;

  // Reset form BEFORE showing the modal
  const form = modal.querySelector('form');
  if (form) {
    form.reset();
    const messageEl = modal.querySelector('.message');
    if (messageEl) {
      messageEl.style.display = 'none';
      messageEl.textContent = '';
    }
  }

  // Reset rating stars for feedback modal
  if (modalId === 'feedback-modal') {
    document.querySelectorAll('.rating-star').forEach(star => {
      star.style.opacity = '0.5';
      star.style.color = '#999';
    });
    const ratingInput = document.getElementById('feedback-rating-input');
    if (ratingInput) {
      ratingInput.value = '0';
    }
    const charCount = document.getElementById('feedback-char-count');
    if (charCount) {
      charCount.textContent = '0/500 characters';
    }
  }

  modal.style.display = 'flex';
  document.body.style.overflow = 'hidden';

  // Close on backdrop click
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal(modalId);
    }
  });

  // Setup custom dropdowns in this modal
  setupCustomDropdowns();
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;

  modal.style.display = 'none';
  document.body.style.overflow = 'auto';
}

function scrollToSection(sectionId) {
  const section = document.getElementById(sectionId);
  if (section) {
    section.scrollIntoView({ behavior: 'smooth' });
  }
}

// ============ AUTHENTICATION ============
function getAuthToken() {
  return localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
}

function logout() {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('access_token');
    sessionStorage.removeItem('access_token');
    localStorage.removeItem('user_id');
    sessionStorage.removeItem('user_id');
    window.location.href = 'auth.html';
  }
}

// ============ USER DATA ============
async function loadUserData() {
  try {
    const token = getAuthToken();
    if (!token) {
      window.location.href = 'auth.html';
      return;
    }

    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
      if (response.status === 401) {
        // Token invalid or expired
        localStorage.removeItem('access_token');
        sessionStorage.removeItem('access_token');
        window.location.href = 'auth.html';
        return;
      }
      throw new Error('Failed to load user data');
    }

    const data = await response.json();
    console.log('User data from API:', data);
    
    // Map API response to our userData format
    userData = {
      user_id: data.user_id,
      email: data.email,
      role: data.role,
      first_name: data.profile?.first_name || 'User',
      middle_name: data.profile?.middle_name || '',
      last_name: data.profile?.last_name || '',
      national_id: data.profile?.national_id || '',
      date_of_birth: data.profile?.date_of_birth || '',
      father_name: data.profile?.father_name || '',
      mother_name: data.profile?.mother_name || '',
      address: data.profile?.address || '',
      marital_status: data.profile?.marital_status || '',
      phone: data.phone || data.profile?.phone || '',
      citizen_id: data.user_id
    };

    // Update welcome message
    const firstName = userData.first_name || 'Citizen';
    document.getElementById('welcome-name').textContent = `Welcome, ${firstName}!`;
    
  } catch (error) {
    console.error('Error loading user data:', error);
    showMessage('Failed to load user profile', 'error');
  }
}

// ============ DASHBOARD ============
async function loadDashboardData() {
  console.log('Loading data...');
  try {
    const token = getAuthToken();

    // Load notification stats
    try {
      const statsResponse = await fetch(`${API_BASE_URL}/notifications/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (statsResponse.ok) {
        const stats = await statsResponse.json();
        updateNotificationBadge(stats.unread_count || 0);
      }
    } catch (e) {
      console.error('Error loading notification stats:', e);
    }

    // Load requests, complaints, notifications, and payments
    console.log('Loading requests...');
    await loadRequests(true);
    console.log('Requests loaded:', requestsList.length);
    
    console.log('Loading complaints...');
    await loadComplaints(true);
    console.log('Complaints loaded:', complaintsList.length);
    
    console.log('Loading notifications...');
    await loadNotifications(true);
    console.log('Notifications loaded:', notificationsList.length);

    console.log('Loading payments...');
    await loadPayments();
    console.log('Payments loaded:', paymentsList.length);

    // Load announcements
    try {
      const newsResponse = await fetch(`${API_BASE_URL}/announcements/active?limit=5`);
      if (newsResponse.ok) {
        const news = await newsResponse.json();
        // Map announcements to display format
        const announcements = Array.isArray(news) ? news : (news.announcements || []);
        displayAnnouncements(announcements);
      }
    } catch (e) {
      console.error('Error loading announcements:', e);
      displayAnnouncements([]);
    }

    // Display dashboard sections
    console.log('Updating dashboard UI...');
    updateDashboardSummaryCards();
    displayRequestsFromDashboard();
    displayComplaintsFromDashboard();
    displayPaymentsFromDashboard();
    console.log('Dashboard loaded successfully!');

  } catch (error) {
    console.error('Error loading dashboard data:', error);
  }
}

function updateDashboardSummaryCards() {
  const activeRequests = requestsList.filter(r => ['SUBMITTED', 'UNDER_REVIEW', 'APPROVED'].includes(r.status));
  const pendingComplaints = complaintsList.filter(c => ['SUBMITTED', 'UNDER_REVIEW'].includes(c.status));
  const unreadNotifs = notificationsList.filter(n => !n.is_read);
  const completedPayments = paymentsList.filter(p => p.status === 'COMPLETED');
  const pendingPayments = paymentsList.filter(p => p.status === 'PENDING');

  const summaryRequests = document.getElementById('summary-requests');
  const summaryRequestsDetail = document.getElementById('summary-requests-detail');
  const summaryComplaints = document.getElementById('summary-complaints');
  const summaryComplaintsDetail = document.getElementById('summary-complaints-detail');
  const summaryPayments = document.getElementById('summary-payments');
  const summaryPaymentsDetail = document.getElementById('summary-payments-detail');
  const summaryNotifications = document.getElementById('summary-notifications');
  const summaryNotificationsDetail = document.getElementById('summary-notifications-detail');

  if (summaryRequests) summaryRequests.textContent = requestsList.length;
  if (summaryRequestsDetail) summaryRequestsDetail.textContent = activeRequests.length + ' active';

  if (summaryComplaints) summaryComplaints.textContent = complaintsList.length;
  if (summaryComplaintsDetail) summaryComplaintsDetail.textContent = pendingComplaints.length + ' pending';

  if (summaryPayments) summaryPayments.textContent = paymentsList.length;
  if (summaryPaymentsDetail) {
    if (paymentsList.length === 0) {
      summaryPaymentsDetail.textContent = 'No payments yet';
    } else if (pendingPayments.length > 0) {
      summaryPaymentsDetail.textContent = `${pendingPayments.length} pending`;
    } else {
      summaryPaymentsDetail.textContent = `${completedPayments.length} completed`;
    }
  }

  if (summaryNotifications) summaryNotifications.textContent = notificationsList.length;
  if (summaryNotificationsDetail) summaryNotificationsDetail.textContent = unreadNotifs.length + ' unread';

  updateNotificationBadge(unreadNotifs.length);
}

function displayRequestsFromDashboard() {
  console.log('=== displayRequestsFromDashboard CALLED ===');
  console.log('requestsList length:', requestsList.length);
  console.log('requestsList data:', JSON.stringify(requestsList, null, 2));
  
  const container = document.getElementById('requests-list');
  if (!container) {
    console.error('Requests container not found');
    return;
  }
  console.log('Container found:', container);
  
  const searchInput = document.getElementById('request-search');
  const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';

  let filtered = requestsList;
  
  console.log('Displaying requests. Total:', requestsList.length);

  // Filter buttons are handled by onclick
  if (currentRequestFilter && currentRequestFilter !== 'all') {
    filtered = filtered.filter(r => r.status === currentRequestFilter);
  }

  // Filter by search
  if (searchTerm) {
    filtered = filtered.filter(r => 
      r.request_id.toString().includes(searchTerm) ||
      r.request_type.toLowerCase().includes(searchTerm)
    );
  }

  if (filtered.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">📭</div><div class="empty-text">No requests found</div></div>';
    console.log('No requests to display');
    return;
  }
  
  console.log('Rendering', filtered.length, 'requests');

  container.innerHTML = filtered.map(request => {
    const canPay = request.status === 'APPROVED' || request.status === 'COMPLETED';
    const canDelete = request.status === 'SUBMITTED';
    
    const payButton = canPay ? 
      `<a href="payment_services.html?request_id=${request.request_id}" class="btn-mini" style="background-color: #D4AF37; color: #000; padding: 8px 16px; border-radius: 6px; text-decoration: none; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.2s ease;" onmouseover="this.style.backgroundColor='#e6c879'; this.style.transform='scale(1.05)'" onmouseout="this.style.backgroundColor='#D4AF37'; this.style.transform='scale(1)'">💳 Pay Now</a>` 
      : '';
    
    const deleteButton = canDelete ?
      `<button onclick="deleteRequest(${request.request_id})" class="btn-mini" style="background-color: #df8a8a; color: #000; padding: 8px 16px; border-radius: 6px; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.2s ease; border: none;" onmouseover="this.style.backgroundColor='#e59a9a'" onmouseout="this.style.backgroundColor='#df8a8a'">🗑️ Delete</button>`
      : '';
    
    const attachmentIcon = request.attachment ? '📎' : '';
    const payReadyBadge = canPay ? '<span style="background: rgba(143, 223, 138, 0.2); color: #8fdf8a; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600;">Ready to Pay</span>' : '';
    
    return `
      <div class="request-item">
        <div class="item-header">
          <div>
            <div class="item-title">${request.request_type}</div>
            <div class="item-id">ID: ${request.request_id}</div>
            ${payReadyBadge}
          </div>
          <div style="display: flex; gap: 10px; align-items: center;">
            <span class="status-badge ${getStatusClass(request.status)}">${formatStatus(request.status)}</span>
            ${payButton}
            ${deleteButton}
          </div>
        </div>
        <div class="item-description">${request.description}</div>
        <div class="item-meta">
          <span>📅 ${formatDate(request.submitted_date)}</span>
          ${attachmentIcon ? `<span>${attachmentIcon} ${request.attachment}</span>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function displayComplaintsFromDashboard() {
  console.log('=== displayComplaintsFromDashboard CALLED ===');
  console.log('complaintsList length:', complaintsList.length);
  console.log('complaintsList data:', JSON.stringify(complaintsList, null, 2));
  
  const container = document.getElementById('complaints-list');
  if (!container) {
    console.error('Complaints container not found');
    return;
  }
  console.log('Container found:', container);
  
  const searchInput = document.getElementById('complaint-search');
  const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';

  let filtered = complaintsList;
  
  console.log('Displaying complaints. Total:', complaintsList.length);

  // Filter by status
  if (currentComplaintFilter && currentComplaintFilter !== 'all') {
    filtered = filtered.filter(c => c.status === currentComplaintFilter);
  }

  // Filter by search
  if (searchTerm) {
    filtered = filtered.filter(c => 
      c.category.toLowerCase().includes(searchTerm) || 
      c.description.toLowerCase().includes(searchTerm)
    );
  }

  if (filtered.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">📭</div><div class="empty-text">No complaints found</div></div>';
    console.log('No complaints to display');
    return;
  }
  
  console.log('Rendering', filtered.length, 'complaints');

  container.innerHTML = filtered.map(complaint => {
    const canDelete = complaint.status === 'SUBMITTED';
    const deleteButton = canDelete ?
      `<button onclick="deleteComplaint(${complaint.complaint_id})" class="btn-mini" style="background-color: #df8a8a; color: #000; padding: 8px 16px; border-radius: 6px; font-size: 12px; font-weight: 700; cursor: pointer; transition: all 0.2s ease; border: none; margin-left: 10px;" onmouseover="this.style.backgroundColor='#e59a9a'" onmouseout="this.style.backgroundColor='#df8a8a'">🗑️ Delete</button>`
      : '';
    
    return `
      <div class="complaint-item">
        <div class="item-header">
          <div>
            <div class="item-title">${complaint.category}</div>
            <div class="item-id">ID: ${complaint.complaint_id}</div>
          </div>
          <div style="display: flex; align-items: center;">
            <span class="status-badge ${getStatusClass(complaint.status)}">${formatStatus(complaint.status)}</span>
            ${deleteButton}
          </div>
        </div>
        <div class="item-description">${complaint.description}</div>
        <div class="item-meta">
          <span>📅 ${formatDate(complaint.submitted_date)}</span>
        </div>
      </div>
    `;
  }).join('');
}

function displayAnnouncements(news) {
  const container = document.getElementById('announcements-container');
  
  if (!container) {
    console.error('Announcements container not found');
    return;
  }
  
  if (!news || news.length === 0) {
    container.innerHTML = '<div class="empty-state">📢 No announcements at this time</div>';
    return;
  }

  container.innerHTML = news.map(item => `
    <div class="announcement-item">
      <div class="announcement-title">${item.title || item.name || ''}</div>
      <div class="announcement-content">${item.content || item.description || ''}</div>
    </div>
  `).join('');
}

function updateNotificationBadge(count) {
  const badge = document.getElementById('notif-badge');
  badge.textContent = count;
  badge.style.display = count > 0 ? 'flex' : 'none';
}

// ============ REQUESTS ============
async function loadRequests(isDashboard = false) {
  try {
    const token = getAuthToken();

    const response = await fetch(`${API_BASE_URL}/requests/my-requests`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!response.ok) {
      throw new Error('Failed to load requests');
    }
    
    const data = await response.json();
    console.log('Raw requests data:', data);
    
    // Handle both array and wrapped response formats
    if (Array.isArray(data)) {
      requestsList = data;
    } else if (data.value && Array.isArray(data.value)) {
      requestsList = data.value;
    } else {
      requestsList = [];
    }
    
    // Map field names to expected format
    requestsList = requestsList.map(req => ({
      ...req,
      submitted_date: req.request_date || req.submitted_date
    }));
    
    console.log('Processed requests:', requestsList);

    if (!isDashboard) {
      displayRequestsFromDashboard();
    }

  } catch (error) {
    console.error('Error loading requests:', error);
    requestsList = [];
    if (!isDashboard) {
      showMessage('Error loading requests: ' + error.message, 'error');
    }
  }
}

function filterRequests(status) {
  currentRequestFilter = status;
  // Update active filter button
  document.querySelectorAll('#requests-section .filter-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.textContent.toUpperCase().includes(status.toUpperCase()) || 
        (status === 'all' && btn.textContent === 'All')) {
      btn.classList.add('active');
    }
  });
  displayRequestsFromDashboard();
}

// Create new request
async function createRequest(requestType, description) {
  // Use the shared helper so token is read consistently (localStorage/sessionStorage)
  const token = getAuthToken();
  const url = `${API_BASE_URL}/requests/`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      request_type: requestType,
      description: description
    })
  });

  if (!response.ok) {
    let errorText = 'Failed to create request';
    try {
      const error = await response.json();
      errorText = error.detail || JSON.stringify(error);
    } catch (e) {
      // ignore JSON parse errors and keep generic message
    }
    throw new Error(errorText);
  }

  const data = await response.json();
  console.log('Request created successfully:', data);
  return data;
}



function submitNewRequest(e) {
  e.preventDefault();
  
  const type = document.getElementById('request-type').value;
  const description = document.getElementById('request-description').value.trim();
  const attachmentInput = document.getElementById('request-attachment');
  const messageEl = document.getElementById('request-modal-message');
  const submitBtn = e.target.querySelector('button[type="submit"]');

  if (!type || !description) {
    showElementMessage(messageEl, 'Please fill all required fields', 'error');
    return;
  }

  if (description.length < 10) {
    showElementMessage(messageEl, 'Description must be at least 10 characters', 'error');
    return;
  }

  // Validate file if provided
  let attachmentName = null;
  if (attachmentInput.files.length > 0) {
    const file = attachmentInput.files[0];
    const maxSize = 5 * 1024 * 1024; // 5MB
    
    if (file.size > maxSize) {
      showElementMessage(messageEl, 'File size must be less than 5MB', 'error');
      return;
    }
    
    attachmentName = file.name;
  }

  // Disable button during submission
  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting...';

  // Call API to create request
  createRequest(type, description)
    .then(data => {
      // Add to local list
      const newRequest = {
        request_id: data.request_id,
        citizen_id: data.citizen_id,
        request_type: type,
        description: description,
        attachment: attachmentName,
        status: 'SUBMITTED',
        submitted_date: new Date().toISOString().split('T')[0],
        approved_date: null
      };

      requestsList.unshift(newRequest);
      showElementMessage(messageEl, 'Request submitted successfully!', 'success');
      
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Request';
        closeModal('new-request-modal');
        displayRequestsFromDashboard();
        updateDashboardSummaryCards();
      }, 1000);
    })
    .catch(error => {
      showElementMessage(messageEl, `Error: ${error.message}`, 'error');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Request';
    });
}


// ============ COMPLAINTS ============
async function loadComplaints(isDashboard = false) {
  try {
    const token = getAuthToken();

    const response = await fetch(`${API_BASE_URL}/complaints/my-complaints`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!response.ok) {
      throw new Error('Failed to load complaints');
    }
    
    const data = await response.json();
    console.log('Raw complaints data:', data);
    
    // Handle both array and wrapped response formats
    if (Array.isArray(data)) {
      complaintsList = data;
    } else if (data.value && Array.isArray(data.value)) {
      complaintsList = data.value;
    } else {
      complaintsList = [];
    }
    
    // Map field names to expected format
    complaintsList = complaintsList.map(complaint => ({
      ...complaint,
      submitted_date: complaint.submission_date || complaint.submitted_date || complaint.created_at
    }));
    
    console.log('Processed complaints:', complaintsList);

    if (!isDashboard) {
      displayComplaintsFromDashboard();
    }
  } catch (error) {
    console.error('Error loading complaints:', error);
    complaintsList = [];
    if (!isDashboard) {
      showMessage('Error loading complaints: ' + error.message, 'error');
    }
  }
}

function filterComplaints(status) {
  currentComplaintFilter = status;
  // Update active filter button
  document.querySelectorAll('#complaints-section .filter-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.textContent.toUpperCase().includes(status.toUpperCase()) || 
        (status === 'all' && btn.textContent === 'All')) {
      btn.classList.add('active');
    }
  });
  displayComplaintsFromDashboard();
}


// ============ NOTIFICATIONS ============
async function loadNotifications(isDashboard = false) {
  try {
    const token = getAuthToken();

    const response = await fetch(`${API_BASE_URL}/notifications/my-notifications`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!response.ok) {
      throw new Error('Failed to load notifications');
    }
    
    const data = await response.json();
    
    // Handle both array and wrapped response formats
    if (Array.isArray(data)) {
      notificationsList = data;
    } else if (data.value && Array.isArray(data.value)) {
      notificationsList = data.value;
    } else {
      notificationsList = [];
    }

    if (!isDashboard) {
      displayNotificationsTab();
    } else {
      updateNotificationBadge(notificationsList.filter(n => !n.is_read).length);
    }
  } catch (error) {
    console.error('Error loading notifications:', error);
    notificationsList = [];
    if (!isDashboard) {
      showMessage('Error loading notifications: ' + error.message, 'error');
    }
  }
}

function filterNotifications(filter) {
  currentNotificationFilter = filter;
  // Update active filter button
  document.querySelectorAll('#notifications-tab .filter-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.textContent.toLowerCase().includes(filter.toLowerCase()) || 
        (filter === 'all' && btn.textContent === 'All')) {
      btn.classList.add('active');
    }
  });
  displayNotificationsTab();
}

function displayNotificationsTab() {
  const container = document.getElementById('notifications-container');

  let filtered = notificationsList;

  if (currentNotificationFilter === 'unread') {
    filtered = filtered.filter(n => !n.is_read);
  } else if (currentNotificationFilter === 'read') {
    filtered = filtered.filter(n => n.is_read);
  }

  if (filtered.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">🔔</div><div class="empty-text">No notifications</div></div>';
    return;
  }

  container.innerHTML = filtered.map((notif, index) => `
    <div class="notification-item ${!notif.is_read ? 'unread' : ''}" style="cursor: pointer;" onclick="viewNotificationDetail(${index})">
      <div class="item-header">
        <div>
          <div class="item-title">${notif.title}</div>
          ${!notif.is_read ? '<span class="status-badge submitted" style="font-size: 10px;">NEW</span>' : ''}
        </div>
      </div>
      <div class="item-description">${notif.message}</div>
      <div class="item-meta">
        <span>📅 ${formatDate(notif.created_date)}</span>
      </div>
    </div>
  `).join('');
}


// ============ PAYMENTS ============
async function loadPayments() {
  try {
    const token = getAuthToken();

    const response = await fetch(`${API_BASE_URL}/payments/my-payments`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!response.ok) {
      throw new Error('Failed to load payments');
    }
    
    const data = await response.json();
    console.log('Raw payments data:', data);
    
    // Handle both array and wrapped response formats
    if (Array.isArray(data)) {
      paymentsList = data;
    } else if (data.value && Array.isArray(data.value)) {
      paymentsList = data.value;
    } else if (data.payments && Array.isArray(data.payments)) {
      paymentsList = data.payments;
    } else {
      paymentsList = [];
    }
    
    console.log('Processed payments:', paymentsList);

  } catch (error) {
    console.error('Error loading payments:', error);
    paymentsList = [];
  }
}

function filterPayments(status) {
  currentPaymentFilter = status;
  // Update active filter button in both dashboard section and tab
  document.querySelectorAll('#payments-section .filter-btn, #payments-tab .filter-btn').forEach(btn => {
    btn.classList.remove('active');
    if (btn.textContent.toUpperCase().includes(status.toUpperCase()) || 
        (status === 'all' && btn.textContent === 'All')) {
      btn.classList.add('active');
    }
  });
  displayPaymentsFromDashboard();
  displayPayments();
}

function displayPaymentsFromDashboard() {
  const container = document.getElementById('payments-list');
  if (!container) {
    console.error('Payments container (dashboard) not found');
    return;
  }
  
  const searchInput = document.getElementById('payment-search');
  const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';

  let filtered = paymentsList;
  
  // Filter by status
  if (currentPaymentFilter && currentPaymentFilter !== 'all') {
    filtered = filtered.filter(p => p.status === currentPaymentFilter);
  }

  // Filter by search
  if (searchTerm) {
    filtered = filtered.filter(p => 
      p.payment_id.toString().includes(searchTerm) ||
      p.payment_method.toLowerCase().includes(searchTerm) ||
      (p.request_type && p.request_type.toLowerCase().includes(searchTerm))
    );
  }

  if (filtered.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">💳</div><div class="empty-text">No payments found</div></div>';
    return;
  }
  
  container.innerHTML = filtered.map(payment => {
    const statusClass = payment.status === 'COMPLETED' ? 'completed' : (payment.status === 'FAILED' ? 'rejected' : 'under-review');
    const statusIcon = payment.status === 'COMPLETED' ? '✅' : (payment.status === 'FAILED' ? '❌' : '⏳');
    const paymentIdText = payment.payment_id ? `Payment ID: ${payment.payment_id} | ` : '';
    const paymentMethod = payment.payment_method || 'Awaiting payment';
    const paymentDate = payment.payment_date || payment.request_date;
    
    // For PENDING payments without payment_id, show "Pay Now" button
    const actionButton = (!payment.payment_id && payment.status === 'PENDING') 
      ? `<a href="payment_services.html?request_id=${payment.request_id}" style="background: #d4b565; color: #060606; padding: 8px 16px; border-radius: 8px; text-decoration: none; font-weight: 600;">💳 Pay Now</a>`
      : (payment.status === 'COMPLETED' ? `<a href="payment_receipt.html?payment_id=${payment.payment_id}" target="_blank" style="color: #d4b565; text-decoration: none; font-weight: 600;">📄 View Receipt</a>` : '');
    
    return `
      <div class="request-item">
        <div class="item-header">
          <div>
            <div class="item-title">${payment.request_type || 'Service Payment'}</div>
            <div class="item-id">${paymentIdText}Request ID: ${payment.request_id}</div>
          </div>
          <div style="display: flex; gap: 10px; align-items: center;">
            <span class="status-badge ${statusClass}">${statusIcon} ${payment.status}</span>
            <div style="font-size: 18px; font-weight: 700; color: #d4b565;">$${payment.amount.toFixed(2)}</div>
          </div>
        </div>
        <div class="item-meta" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; align-items: center;">
          <span>💳 ${paymentMethod}</span>
          <span>📅 ${formatDate(paymentDate)}</span>
          ${actionButton}
        </div>
      </div>
    `;
  }).join('');

  // Add search event listener
  if (searchInput && !searchInput.dataset.listenerAdded) {
    searchInput.addEventListener('input', displayPaymentsFromDashboard);
    searchInput.dataset.listenerAdded = 'true';
  }
}

function displayPayments() {
  const container = document.getElementById('payments-list-tab');
  if (!container) {
    return; // Tab view not present, skip
  }
  
  const searchInput = document.getElementById('payment-search-tab');
  const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';

  let filtered = paymentsList;
  
  // Filter by status
  if (currentPaymentFilter && currentPaymentFilter !== 'all') {
    filtered = filtered.filter(p => p.status === currentPaymentFilter);
  }

  // Filter by search
  if (searchTerm) {
    filtered = filtered.filter(p => 
      (p.payment_id && p.payment_id.toString().includes(searchTerm)) ||
      (p.payment_method && p.payment_method.toLowerCase().includes(searchTerm)) ||
      (p.request_type && p.request_type.toLowerCase().includes(searchTerm)) ||
      (p.request_id && p.request_id.toString().includes(searchTerm))
    );
  }

  if (filtered.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">💳</div><div class="empty-text">No payments found</div></div>';
    return;
  }
  
  container.innerHTML = filtered.map(payment => {
    const statusClass = payment.status === 'COMPLETED' ? 'completed' : (payment.status === 'FAILED' ? 'rejected' : 'under-review');
    const statusIcon = payment.status === 'COMPLETED' ? '✅' : (payment.status === 'FAILED' ? '❌' : '⏳');
    const paymentIdText = payment.payment_id ? `Payment ID: ${payment.payment_id} | ` : '';
    const paymentMethod = payment.payment_method || 'Awaiting payment';
    const paymentDate = payment.payment_date || payment.request_date;
    
    // For PENDING payments without payment_id, show "Pay Now" button
    const actionButton = (!payment.payment_id && payment.status === 'PENDING') 
      ? `<a href="payment_services.html?request_id=${payment.request_id}" style="background: #d4b565; color: #060606; padding: 8px 16px; border-radius: 8px; text-decoration: none; font-weight: 600;">💳 Pay Now</a>`
      : (payment.status === 'COMPLETED' ? `<a href="payment_receipt.html?payment_id=${payment.payment_id}" target="_blank" style="color: #d4b565; text-decoration: none; font-weight: 600;">📄 View Receipt</a>` : '');
    
    return `
      <div class="request-item">
        <div class="item-header">
          <div>
            <div class="item-title">${payment.request_type || 'Service Payment'}</div>
            <div class="item-id">${paymentIdText}Request ID: ${payment.request_id}</div>
          </div>
          <div style="display: flex; gap: 10px; align-items: center;">
            <span class="status-badge ${statusClass}">${statusIcon} ${payment.status}</span>
            <div style="font-size: 18px; font-weight: 700; color: #d4b565;">$${payment.amount.toFixed(2)}</div>
          </div>
        </div>
        <div class="item-meta" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; align-items: center;">
          <span>💳 ${paymentMethod}</span>
          <span>📅 ${formatDate(paymentDate)}</span>
          ${actionButton}
        </div>
      </div>
    `;
  }).join('');

  // Add search event listener
  if (searchInput && !searchInput.dataset.listenerAdded) {
    searchInput.addEventListener('input', displayPayments);
    searchInput.dataset.listenerAdded = 'true';
  }
}

function getStatusTimeline(currentStatus) {
  const statuses = [
    { id: 'SUBMITTED', label: 'Submitted' },
    { id: 'UNDER_REVIEW', label: 'Under Review' },
    { id: 'APPROVED', label: 'Approved' },
    { id: 'PAID', label: 'Paid' },
    { id: 'COMPLETED', label: 'Completed' }
  ];

  if (currentStatus === 'REJECTED') {
    return [
      { id: 'SUBMITTED', label: 'Submitted' },
      { id: 'REJECTED', label: 'Rejected' }
    ];
  }

  return statuses;
}

function getStatusIndex(status) {
  const indices = {
    'SUBMITTED': 0,
    'UNDER_REVIEW': 1,
    'APPROVED': 2,
    'PAID': 3,
    'COMPLETED': 4,
    'REJECTED': 1
  };
  return indices[status] || 0;
}

// ============ UTILITY FUNCTIONS ============
function formatStatus(status) {
  const statusMap = {
    'SUBMITTED': 'Submitted',
    'UNDER_REVIEW': 'Under Review',
    'APPROVED': 'Approved',
    'REJECTED': 'Rejected',
    'PAID': 'Paid',
    'COMPLETED': 'Completed',
    'RESOLVED': 'Resolved'
  };
  return statusMap[status] || status;
}

function getStatusClass(status) {
  const classMap = {
    'SUBMITTED': 'submitted',
    'UNDER_REVIEW': 'under-review',
    'APPROVED': 'approved',
    'REJECTED': 'rejected',
    'PAID': 'paid',
    'COMPLETED': 'completed',
    'RESOLVED': 'completed'
  };
  return classMap[status] || 'submitted';
}

function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function updateDateTime() {
  const now = new Date();
  const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const dateString = now.toLocaleDateString('en-US', dateOptions);
  document.getElementById('date-display').textContent = dateString;
}

function showMessage(text, type = 'info') {
  // Create a temporary message element
  const messageEl = document.createElement('div');
  messageEl.className = `message ${type}`;
  messageEl.textContent = text;
  messageEl.style.position = 'fixed';
  messageEl.style.top = '20px';
  messageEl.style.right = '20px';
  messageEl.style.zIndex = '9999';
  messageEl.style.maxWidth = '400px';
  
  document.body.appendChild(messageEl);
  
  setTimeout(() => {
    messageEl.remove();
  }, 4000);
}

function showElementMessage(element, text, type = 'info') {
  element.textContent = text;
  element.className = `message ${type}`;
  element.style.display = 'block';
}

// ============ DELETE FUNCTIONS ============
async function deleteRequest(requestId) {
  if (!confirm('Are you sure you want to delete this request? This action cannot be undone.')) {
    return;
  }

  try {
    const token = getAuthToken();
    const response = await fetch(`${API_BASE_URL}/requests/${requestId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Failed to delete request');
    }

    showMessage('Request deleted successfully', 'success');
    
    // Remove from local list
    requestsList = requestsList.filter(r => r.request_id !== requestId);
    
    // Refresh display
    displayRequestsFromDashboard();
    updateDashboardSummaryCards();

  } catch (error) {
    console.error('Error deleting request:', error);
    showMessage(error.message || 'Failed to delete request', 'error');
  }
}

async function deleteComplaint(complaintId) {
  if (!confirm('Are you sure you want to delete this complaint? This action cannot be undone.')) {
    return;
  }

  try {
    const token = getAuthToken();
    const response = await fetch(`${API_BASE_URL}/complaints/${complaintId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Failed to delete complaint');
    }

    showMessage('Complaint deleted successfully', 'success');
    
    // Remove from local list
    complaintsList = complaintsList.filter(c => c.complaint_id !== complaintId);
    
    // Refresh display
    displayComplaintsFromDashboard();
    updateDashboardSummaryCards();

  } catch (error) {
    console.error('Error deleting complaint:', error);
    showMessage(error.message || 'Failed to delete complaint', 'error');
  }
}

// ============ FEEDBACK ============
function setupFeedbackRating() {
  const stars = document.querySelectorAll('.rating-star');
  const ratingInput = document.getElementById('feedback-rating-input');

  if (!stars.length) return;

  stars.forEach(star => {
    star.addEventListener('click', function() {
      const rating = this.getAttribute('data-rating');
      ratingInput.value = rating;

      // Update star appearance
      stars.forEach(s => {
        const starRating = s.getAttribute('data-rating');
        if (starRating <= rating) {
          s.style.opacity = '1';
          s.style.color = '#D4AF37';
        } else {
          s.style.opacity = '0.3';
          s.style.color = '#999';
        }
      });
    });

    // Hover effect
    star.addEventListener('mouseenter', function() {
      const rating = this.getAttribute('data-rating');
      stars.forEach(s => {
        const starRating = s.getAttribute('data-rating');
        if (starRating <= rating) {
          s.style.opacity = '0.8';
        } else {
          s.style.opacity = '0.2';
        }
      });
    });
  });

  // Reset on mouse leave
  document.querySelector('.rating-container')?.addEventListener('mouseleave', function() {
    const currentRating = ratingInput.value;
    stars.forEach(s => {
      const starRating = s.getAttribute('data-rating');
      if (currentRating > 0) {
        if (starRating <= currentRating) {
          s.style.opacity = '1';
          s.style.color = '#D4AF37';
        } else {
          s.style.opacity = '0.3';
          s.style.color = '#999';
        }
      } else {
        s.style.opacity = '0.5';
        s.style.color = '#999';
      }
    });
  });
}

function updateFeedbackCharCount() {
  const textarea = document.getElementById('feedback-comment');
  const counter = document.getElementById('feedback-char-count');
  if (counter && textarea) {
    counter.textContent = textarea.value.length + '/500 characters';
  }
}

function submitFeedback(e) {
  e.preventDefault();

  const ratingInput = document.getElementById('feedback-rating-input');
  const feedbackType = document.getElementById('feedback-type').value;
  const comment = document.getElementById('feedback-comment').value.trim();
  const messageEl = document.getElementById('feedback-modal-message');
  const submitBtn = e.target.querySelector('button[type="submit"]');

  if (!ratingInput.value || ratingInput.value === '0') {
    showElementMessage(messageEl, 'Please select a rating', 'error');
    return;
  }

  if (!feedbackType) {
    showElementMessage(messageEl, 'Please select a feedback type', 'error');
    return;
  }

  if (comment.length < 10 || comment.length > 500) {
    showElementMessage(messageEl, 'Feedback must be between 10 and 500 characters', 'error');
    return;
  }

  // Disable button during submission
  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting...';

  const feedbackData = {
    rating: parseInt(ratingInput.value),
    comment: comment
  };

  // Send to API
  const token = getAuthToken();
  fetch(`${API_BASE_URL}/feedbacks/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(feedbackData)
  })
    .then(response => {
      if (!response.ok) throw new Error('Failed to submit feedback');
      return response.json();
    })
    .then(data => {
      showElementMessage(messageEl, 'Thank you for your feedback! It has been submitted successfully.', 'success');
      
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Feedback';
        closeModal('feedback-modal');
      }, 1500);
    })
    .catch(error => {
      showElementMessage(messageEl, `Error: ${error.message}`, 'error');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Feedback';
    });
}

// Profile Modal Functions
function openProfile() {
  // Load user data into profile modal
  const profileName = document.getElementById('profile-name');
  const profileEmail = document.getElementById('profile-email');
  
  // Update header display
  const fullName = `${userData.first_name || ''} ${userData.last_name || ''}`.trim() || 'User';
  profileName.textContent = fullName;
  profileEmail.textContent = userData.email || 'user@example.com';

  // Populate all form fields
  document.getElementById('profile-firstname').value = userData.first_name || '';
  document.getElementById('profile-middlename').value = userData.middle_name || '';
  document.getElementById('profile-lastname').value = userData.last_name || '';
  document.getElementById('profile-nationalid').value = userData.national_id || '';
  document.getElementById('profile-dob').value = userData.date_of_birth || '';
  document.getElementById('profile-email-input').value = userData.email || '';
  document.getElementById('profile-phone').value = userData.phone || '';
  document.getElementById('profile-fathername').value = userData.father_name || '';
  document.getElementById('profile-mothername').value = userData.mother_name || '';
  document.getElementById('profile-maritalstatus').value = userData.marital_status || '';
  document.getElementById('profile-address').value = userData.address || '';

  // Clear previous messages
  const messageEl = document.getElementById('profile-message');
  messageEl.style.display = 'none';
  messageEl.innerHTML = '';

  openModal('profile-modal');
}

async function saveProfileChanges() {
  const firstName = document.getElementById('profile-firstname').value.trim();
  const middleName = document.getElementById('profile-middlename').value.trim();
  const lastName = document.getElementById('profile-lastname').value.trim();
  const dob = document.getElementById('profile-dob').value;
  const email = document.getElementById('profile-email-input').value.trim();
  const phone = document.getElementById('profile-phone').value.trim();
  const fatherName = document.getElementById('profile-fathername').value.trim();
  const motherName = document.getElementById('profile-mothername').value.trim();
  const maritalStatus = document.getElementById('profile-maritalstatus').value;
  const address = document.getElementById('profile-address').value.trim();
  const messageEl = document.getElementById('profile-message');

  // Validation
  if (!firstName || firstName.length < 2) {
    showElementMessage(messageEl, 'First name must be at least 2 characters', 'error');
    return;
  }

  if (!lastName || lastName.length < 2) {
    showElementMessage(messageEl, 'Last name must be at least 2 characters', 'error');
    return;
  }

  if (!email || !email.includes('@')) {
    showElementMessage(messageEl, 'Please enter a valid email address', 'error');
    return;
  }

  if (!phone || phone.length < 7) {
    showElementMessage(messageEl, 'Please enter a valid phone number', 'error');
    return;
  }

  if (!dob) {
    showElementMessage(messageEl, 'Please enter your date of birth', 'error');
    return;
  }

  try {
    const token = getAuthToken();
    const updateData = {
      first_name: firstName,
      middle_name: middleName,
      last_name: lastName,
      date_of_birth: dob,
      email: email,
      phone: phone,
      father_name: fatherName,
      mother_name: motherName,
      marital_status: maritalStatus,
      address: address
    };

    const response = await fetch(`${API_BASE_URL}/citizens/me`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(updateData)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Failed to update profile');
    }

    // Update local userData
    userData.first_name = firstName;
    userData.middle_name = middleName;
    userData.last_name = lastName;
    userData.date_of_birth = dob;
    userData.email = email;
    userData.phone = phone;
    userData.father_name = fatherName;
    userData.mother_name = motherName;
    userData.marital_status = maritalStatus;
    userData.address = address;

    // Update profile header
    const fullName = `${firstName} ${lastName}`;
    document.getElementById('profile-name').textContent = fullName;
    document.getElementById('profile-email').textContent = email;
    
    // Update welcome message
    document.getElementById('welcome-name').textContent = `Welcome, ${firstName}!`;

    showElementMessage(messageEl, 'Profile updated successfully!', 'success');

    // Close modal after success
    setTimeout(() => {
      closeModal('profile-modal');
    }, 1500);

  } catch (error) {
    console.error('Error updating profile:', error);
    showElementMessage(messageEl, error.message || 'Failed to update profile', 'error');
  }
}


// Notification Detail Functions
function viewNotificationDetail(notificationIndex) {
  // Find the actual notification in the filtered list
  let filtered = notificationsList;
  
  if (currentNotificationFilter === 'unread') {
    filtered = filtered.filter(n => !n.is_read);
  } else if (currentNotificationFilter === 'read') {
    filtered = filtered.filter(n => n.is_read);
  }

  const notification = filtered[notificationIndex];
  if (!notification) return;

  // Mark as read
  markNotificationAsRead(notification.notification_id);

  // Show alert with notification details
  alert(`${notification.title}\n\n${notification.message}\n\nDate: ${formatDate(notification.created_date)}`);

  // Refresh display
  displayNotificationsTab();
}

function markNotificationAsRead(notificationId) {
  const notif = notificationsList.find(n => n.notification_id === notificationId);
  if (notif) {
    notif.is_read = true;
    // Save to sessionStorage
    sessionStorage.setItem('notificationsList', JSON.stringify(notificationsList));
    updateNotificationBadge(notificationsList.filter(n => !n.is_read).length);
  }
}
