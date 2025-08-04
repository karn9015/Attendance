
let currentUser = null;
let users = JSON.parse(localStorage.getItem('users')) || {
  admin: { password: 'admin@123', role: 'admin' }
};
let attendance = JSON.parse(localStorage.getItem('attendance')) || {};

function login() {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  if (users[username] && users[username].password === password) {
    currentUser = username;
    document.getElementById('login-screen').classList.add('hidden');
    if (users[username].role === 'admin') {
      document.getElementById('admin-dashboard').classList.remove('hidden');
      showAdminStats();
    } else {
      document.getElementById('user-dashboard').classList.remove('hidden');
      document.getElementById('user-name').textContent = username;
      showUserStats();
    }
  } else {
    document.getElementById('login-error').textContent = 'Invalid credentials';
  }
}

function logout() {
  currentUser = null;
  location.reload();
}

function markLogin() {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const time = now.toTimeString().split(' ')[0];
  const loginTime = `${now.getHours()}:${now.getMinutes()}`;
  const isLate = now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 40);

  attendance[currentUser] = attendance[currentUser] || {};
  attendance[currentUser][today] = attendance[currentUser][today] || {};
  attendance[currentUser][today].login = time;

  if (isLate) {
    attendance[currentUser][today].flag = true;
    document.getElementById('flag-warning').textContent = 'You are late! Red flag issued.';
  }
  saveData();
  showUserStats();
}

function markLunchOut() {
  updateTime('lunchOut');
}

function markLunchIn() {
  updateTime('lunchIn');
}

function markLogout() {
  updateTime('logout');
}

function updateTime(type) {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const time = now.toTimeString().split(' ')[0];

  attendance[currentUser] = attendance[currentUser] || {};
  attendance[currentUser][today] = attendance[currentUser][today] || {};
  attendance[currentUser][today][type] = time;
  saveData();
  showUserStats();
}

function showUserStats() {
  const data = attendance[currentUser] || {};
  let html = '<h3>Your Attendance</h3>';
  for (let date in data) {
    const entry = data[date];
    html += `<p><strong>${date}</strong> - Login: ${entry.login || '❌'}, Lunch: ${entry.lunchOut || '-'} to ${entry.lunchIn || '-'}, Logout: ${entry.logout || '❌'} ${entry.flag ? '🚩' : ''}</p>`;
  }
  document.getElementById('user-stats').innerHTML = html;
}

function showAdminStats() {
  let leaderboard = {};
  let statsHTML = '';

  for (let user in attendance) {
    let userEntries = attendance[user];
    let present = 0, absent = 0, late = 0;
    for (let date in userEntries) {
      let entry = userEntries[date];
      if (entry.logout) present++;
      else absent++;
      if (entry.flag) late++;
    }
    leaderboard[user] = present;
    statsHTML += `<p><strong>${user}</strong> - Present: ${present}, Absent: ${absent}, Late: ${late}</p>`;
  }

  const sorted = Object.keys(leaderboard).sort((a, b) => leaderboard[b] - leaderboard[a]);
  let topHTML = '<h3>🏆 Top Performers</h3>';
  sorted.forEach((user, i) => {
    topHTML += `<p>${i + 1}. ${user} (${leaderboard[user]} days)</p>`;
  });

  document.getElementById('all-user-stats').innerHTML = statsHTML;
  document.getElementById('leaderboard').innerHTML = topHTML;
}

function showAddUserForm() {
  document.getElementById('add-user-form').classList.toggle('hidden');
}

function addUser() {
  const uname = document.getElementById('new-username').value;
  const pass = document.getElementById('new-password').value;
  if (!uname || !pass) return alert('Enter valid details');
  users[uname] = { password: pass, role: 'employee' };
  saveData();
  alert('User added successfully!');
  document.getElementById('new-username').value = '';
  document.getElementById('new-password').value = '';
  document.getElementById('add-user-form').classList.add('hidden');
}

function exportData() {
  let csv = 'User,Date,Login,Lunch Out,Lunch In,Logout,Flag\n';
  for (let user in attendance) {
    for (let date in attendance[user]) {
      const e = attendance[user][date];
      csv += `${user},${date},${e.login || ''},${e.lunchOut || ''},${e.lunchIn || ''},${e.logout || ''},${e.flag ? 'Yes' : 'No'}\n`;
    }
  }
  const blob = new Blob([csv], { type: 'text/csv' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'attendance_report.csv';
  link.click();
}

function saveData() {
  localStorage.setItem('users', JSON.stringify(users));
  localStorage.setItem('attendance', JSON.stringify(attendance));
}
