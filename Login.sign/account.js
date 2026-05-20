// ============================================================
// BABY STORE - account.js
// ============================================================

/* -------- Helpers -------- */
function getUsers() {
    return JSON.parse(localStorage.getItem('users')) || [];
}
function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

/* -------- Inline Alert (dùng trong trang Login/Register) -------- */
function showInlineMsg(elId, message, type) {
    // type: success | error | warning | info
    var icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
    var colors = {
        success: { bg: '#e8f5e9', border: '#a5d6a7', color: '#2e7d32' },
        error:   { bg: '#ffebee', border: '#ef9a9a', color: '#c62828' },
        warning: { bg: '#fff3e0', border: '#ffcc80', color: '#e65100' },
        info:    { bg: '#e3f2fd', border: '#90caf9', color: '#1565c0' }
    };
    var c = colors[type] || colors.info;
    var el = document.getElementById(elId);
    if (!el) return;
    el.style.cssText = 'display:flex;align-items:flex-start;gap:10px;padding:12px 16px;border-radius:6px;margin-bottom:14px;font-size:14px;background:' + c.bg + ';border:1px solid ' + c.border + ';color:' + c.color + ';';
    el.innerHTML = '<span style="font-size:17px;flex-shrink:0;">' + (icons[type]||'ℹ️') + '</span><span>' + message + '</span>';
}
function clearInlineMsg(elId) {
    var el = document.getElementById(elId);
    if (el) { el.removeAttribute('style'); el.style.display = 'none'; el.innerHTML = ''; }
}

/* -------- ĐĂNG KÝ -------- */
function registerUser() {
    var fullname        = document.getElementById('fullname').value.trim();
    var email           = document.getElementById('email').value.trim();
    var phone           = document.getElementById('phone').value.trim();
    var password        = document.getElementById('password').value;
    var confirmPassword = document.getElementById('confirmPassword').value;

    clearInlineMsg('reg-msg');

    // Validate
    if (!fullname || !email || !phone || !password || !confirmPassword) {
        showInlineMsg('reg-msg', 'Vui lòng điền đầy đủ tất cả thông tin bắt buộc!', 'warning');
        return;
    }

    var emailRegex = /^[^\s@]+@gmail\.com$/i;
    if (!emailRegex.test(email)) {
        showInlineMsg('reg-msg', 'Email không hợp lệ! Chỉ chấp nhận địa chỉ <strong>@gmail.com</strong> (ví dụ: ten@gmail.com).', 'error');
        return;
    }

    if (phone.replace(/\D/g,'').length < 9) {
        showInlineMsg('reg-msg', 'Số điện thoại không hợp lệ! Vui lòng nhập ít nhất 9 chữ số.', 'error');
        return;
    }

    if (password.length < 6) {
        showInlineMsg('reg-msg', 'Mật khẩu phải có ít nhất <strong>6 ký tự</strong>!', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showInlineMsg('reg-msg', 'Mật khẩu nhập lại <strong>không khớp</strong>! Vui lòng kiểm tra lại.', 'error');
        return;
    }

    // Kiểm tra email trùng
    var users = getUsers();
    for (var i = 0; i < users.length; i++) {
        if (users[i].email && users[i].email.toLowerCase() === email.toLowerCase()) {
            showInlineMsg('reg-msg',
                '📧 Email <strong>"' + email + '"</strong> đã được đăng ký trước đó!<br>' +
                'Vui lòng sử dụng email khác hoặc <a href="login.html" style="color:#c62828;font-weight:bold;">đăng nhập</a> nếu đây là tài khoản của bạn.',
                'error');
            return;
        }
    }

    // Lưu tài khoản mới
    var newUser = {
        id:        'U' + Date.now(),
        fullname:  fullname,
        email:     email,
        phone:     phone,
        password:  password,
        createdAt: new Date().toLocaleString('vi-VN'),
        status:    'active'
    };
    users.push(newUser);
    saveUsers(users);

    // Gửi thông tin tài khoản mới lên Formspree để backup
    var FORMSPREE_URL = 'https://formspree.io/f/meennowo';
    fetch(FORMSPREE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
            _subject: '[BabyStore] Tài khoản mới: ' + fullname,
            ho_ten: fullname,
            email: email,
            so_dien_thoai: phone,
            ngay_dang_ky: newUser.createdAt,
            ma_tai_khoan: newUser.id
        })
    }).catch(function() {}); // Bỏ qua lỗi mạng, không ảnh hưởng UX

    showInlineMsg('reg-msg', '🎉 Đăng ký thành công! Đang chuyển đến trang đăng nhập...', 'success');
    setTimeout(function() { window.location.href = 'login.html'; }, 1800);
}

/* -------- ĐĂNG NHẬP -------- */
function loginUser() {
    var email    = document.getElementById('loginEmail').value.trim();
    var password = document.getElementById('loginPassword').value;

    clearInlineMsg('login-msg');

    if (!email || !password) {
        showInlineMsg('login-msg', 'Vui lòng nhập đầy đủ email và mật khẩu!', 'warning');
        return;
    }

    var emailLower = email.toLowerCase();
    var users = getUsers();
    var foundUser = null;

    for (var i = 0; i < users.length; i++) {
        if (users[i].email && users[i].email.toLowerCase() === emailLower && users[i].password === password) {
            foundUser = users[i]; break;
        }
    }

    if (!foundUser) {
        // Thử fallback cho tài khoản cũ lưu đơn lẻ
        var sEmail = localStorage.getItem('email') || localStorage.getItem('userEmail') || localStorage.getItem('registeredEmail') || '';
        var sPass  = localStorage.getItem('password') || localStorage.getItem('userPassword') || localStorage.getItem('registeredPassword') || '';
        var sName  = localStorage.getItem('username') || localStorage.getItem('fullname') || '';
        if (sEmail && sEmail.toLowerCase() === emailLower && sPass === password) {
            foundUser = { fullname: sName || email, email: email };
        }
    }

    if (!foundUser) {
        showInlineMsg('login-msg', 'Sai email hoặc mật khẩu! Vui lòng thử lại.', 'error');
        return;
    }

    var displayName = foundUser.fullname || foundUser.name || foundUser.username || email;
    localStorage.setItem('isLogin', 'true');
    localStorage.setItem('loginUser', displayName);
    localStorage.setItem('loginEmail', email);

    showInlineMsg('login-msg', '✅ Đăng nhập thành công! Đang chuyển trang...', 'success');
    setTimeout(function() { window.location.href = '../index.html'; }, 1200);
}

/* -------- ĐĂNG XUẤT -------- */
function logoutUser() {
    localStorage.removeItem('isLogin');
    localStorage.removeItem('loginUser');
    localStorage.removeItem('loginEmail');
    localStorage.removeItem('cart');
    window.location.href = '../index.html';
}

/* -------- ADMIN: Lấy DS tài khoản -------- */
function getAllUsers() { return getUsers(); }
function deleteUser(userId) {
    var users = getUsers().filter(function(u) { return u.id !== userId; });
    saveUsers(users);
}
function toggleUserStatus(userId) {
    var users = getUsers();
    for (var i = 0; i < users.length; i++) {
        if (users[i].id === userId) {
            users[i].status = (users[i].status === 'locked') ? 'active' : 'locked';
            break;
        }
    }
    saveUsers(users);
}

/* -------- REAL-TIME EMAIL VALIDATION -------- */
function validateEmailField(inputEl, feedbackId) {
    var email = inputEl.value.trim();
    var emailRegex = /^[^\s@]+@gmail\.com$/i;
    var feedback = feedbackId ? document.getElementById(feedbackId) : null;
    if (!email) {
        inputEl.style.borderColor = '';
        if (feedback) { feedback.style.display = 'none'; feedback.innerHTML = ''; }
        return;
    }
    if (emailRegex.test(email)) {
        inputEl.style.borderColor = '#4caf50';
        inputEl.style.boxShadow = '0 0 0 3px rgba(76,175,80,0.15)';
        if (feedback) {
            feedback.style.display = 'block';
            feedback.style.color = '#2e7d32';
            feedback.style.fontSize = '12px';
            feedback.style.marginTop = '4px';
            feedback.innerHTML = '✅ Email hợp lệ';
        }
    } else {
        inputEl.style.borderColor = '#e53935';
        inputEl.style.boxShadow = '0 0 0 3px rgba(229,57,53,0.15)';
        if (feedback) {
            feedback.style.display = 'block';
            feedback.style.color = '#c62828';
            feedback.style.fontSize = '12px';
            feedback.style.marginTop = '4px';
            feedback.innerHTML = '❌ Chỉ chấp nhận @gmail.com (ví dụ: ten@gmail.com)';
        }
    }
}

/* -------- FIX BOOTSTRAP 3 NAVBAR TOGGLE -------- */
document.addEventListener('DOMContentLoaded', function() {
    // Attach real-time email validation
    var emailInput = document.getElementById('email');
    if (emailInput) {
        // Tạo feedback element nếu chưa có
        var feedbackEl = document.getElementById('email-feedback');
        if (!feedbackEl) {
            feedbackEl = document.createElement('div');
            feedbackEl.id = 'email-feedback';
            feedbackEl.style.display = 'none';
            emailInput.parentNode.insertAdjacentElement('afterend', feedbackEl);
        }
        emailInput.addEventListener('input', function() {
            validateEmailField(emailInput, 'email-feedback');
        });
        emailInput.addEventListener('blur', function() {
            validateEmailField(emailInput, 'email-feedback');
        });
    }

    // Fix Bootstrap 3 navbar toggle
    var toggleBtns = document.querySelectorAll('.navbar-toggle[data-toggle="collapse"]');
    for (var i = 0; i < toggleBtns.length; i++) {
        (function(btn) {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                var targetSel = btn.getAttribute('data-target');
                if (!targetSel) return;
                var target = document.querySelector(targetSel);
                if (!target) return;
                var isOpen = target.classList.contains('in');
                if (isOpen) {
                    target.classList.remove('in');
                    target.style.height = '0';
                    btn.setAttribute('aria-expanded', 'false');
                } else {
                    target.classList.add('in');
                    target.style.height = 'auto';
                    btn.setAttribute('aria-expanded', 'true');
                }
            });
        })(toggleBtns[i]);
    }
});
