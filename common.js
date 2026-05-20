// ============================================================
// BABY STORE - common.js
// ============================================================

/* ===================== TOAST NOTIFICATION ===================== */
function showToast(message, type, duration) {
    type = type || 'info';
    duration = duration || 3000;
    var colors = {
        success: { bg: '#2e7d32', icon: '✅' },
        error:   { bg: '#c62828', icon: '❌' },
        warning: { bg: '#e65100', icon: '⚠️' },
        info:    { bg: '#1565c0', icon: 'ℹ️' }
    };
    var c = colors[type] || colors.info;

    var container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.style.cssText = 'position:fixed;top:70px;right:18px;z-index:99999;display:flex;flex-direction:column;gap:10px;max-width:340px;';
        document.body.appendChild(container);
    }

    var toast = document.createElement('div');
    toast.style.cssText = 'background:' + c.bg + ';color:#fff;padding:14px 18px;border-radius:8px;box-shadow:0 4px 18px rgba(0,0,0,0.28);font-size:14px;font-family:Arial,sans-serif;display:flex;align-items:flex-start;gap:10px;min-width:260px;opacity:0;transform:translateX(60px);transition:opacity 0.3s,transform 0.3s;';
    toast.innerHTML = '<span style="font-size:18px;line-height:1.2;flex-shrink:0;">' + c.icon + '</span><span style="flex:1;line-height:1.5;">' + message + '</span><span onclick="this.parentNode.remove()" style="cursor:pointer;font-size:20px;line-height:1;flex-shrink:0;opacity:0.8;margin-left:6px;">&times;</span>';
    container.appendChild(toast);

    requestAnimationFrame(function() {
        requestAnimationFrame(function() {
            toast.style.opacity = '1';
            toast.style.transform = 'translateX(0)';
        });
    });
    setTimeout(function() {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(60px)';
        setTimeout(function() { if(toast.parentNode) toast.remove(); }, 350);
    }, duration);
}

/* ===================== CONFIRM DIALOG ===================== */
function showConfirm(message, onOk, onCancel) {
    var overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.55);z-index:99998;display:flex;align-items:center;justify-content:center;';
    overlay.innerHTML =
        '<div style="background:#fff;border-radius:10px;padding:28px 26px;max-width:380px;width:90%;box-shadow:0 8px 32px rgba(0,0,0,0.25);font-family:Arial,sans-serif;">' +
            '<div style="font-size:15px;color:#333;margin-bottom:22px;line-height:1.6;">' + message + '</div>' +
            '<div style="display:flex;justify-content:flex-end;gap:10px;">' +
                '<button id="_confirm_cancel" style="padding:9px 20px;border:1px solid #ccc;background:#f5f5f5;border-radius:5px;cursor:pointer;font-size:14px;">Hủy</button>' +
                '<button id="_confirm_ok" style="padding:9px 22px;border:none;background:#a00000;color:#fff;border-radius:5px;cursor:pointer;font-size:14px;font-weight:bold;">Xác nhận</button>' +
            '</div>' +
        '</div>';
    document.body.appendChild(overlay);
    document.getElementById('_confirm_ok').onclick = function() { overlay.remove(); if (onOk) onOk(); };
    document.getElementById('_confirm_cancel').onclick = function() { overlay.remove(); if (onCancel) onCancel(); };
    overlay.onclick = function(e) { if (e.target === overlay) { overlay.remove(); if (onCancel) onCancel(); } };
}

/* ===================== HELPERS ===================== */
function getBasePath() {
    return window.location.pathname.indexOf('Login.sign') !== -1 ? '../' : '';
}
function isLoggedIn() { return localStorage.getItem('isLogin') === 'true'; }
function getCart() { return JSON.parse(localStorage.getItem('cart')) || []; }
function saveCart(cart) { localStorage.setItem('cart', JSON.stringify(cart)); }

function updateCartCount() {
    var cart = getCart(), total = 0;
    for (var i = 0; i < cart.length; i++) total += Number(cart[i].qty) || 1;
    var els = document.querySelectorAll('#cart-count');
    for (var i = 0; i < els.length; i++) els[i].innerHTML = total;
}

function updateAccountMenu() {
    var base = getBasePath();
    var isLogin = localStorage.getItem('isLogin');
    var loginUser = localStorage.getItem('loginUser');
    var loginEmail = localStorage.getItem('loginEmail');
    var accountName = document.getElementById('account-name');
    var accountMenu = document.getElementById('account-menu');
    if (!accountName || !accountMenu) return;
    if (isLogin === 'true') {
        if (!loginUser || loginUser === 'undefined' || loginUser === 'null') loginUser = loginEmail || 'Tài khoản';
        accountName.innerHTML = '<span class="glyphicon glyphicon-user"></span> ' + loginUser + ' <span class="caret"></span>';
        accountMenu.innerHTML =
            '<li><a href="#" onclick="showMyInfo()">Thông tin tài khoản</a></li>' +
            '<li><a href="' + base + 'donhang.html">Đơn mua của tôi</a></li>' +
            '<li><a href="' + base + 'quan-ly-tk.html"><span class="glyphicon glyphicon-cog"></span> Quản lý tài khoản</a></li>' +
            '<li role="separator" class="divider"></li>' +
            '<li><a href="#" onclick="doLogout()"><span class="glyphicon glyphicon-log-out"></span> Đăng xuất</a></li>';
    } else {
        accountName.innerHTML = '<span class="glyphicon glyphicon-user"></span> Tài Khoản <span class="caret"></span>';
        accountMenu.innerHTML =
            '<li><a href="' + base + 'Login.sign/login.html"><span class="glyphicon glyphicon-log-in"></span> Đăng nhập</a></li>' +
            '<li><a href="' + base + 'Login.sign/register.html"><span class="glyphicon glyphicon-user"></span> Đăng ký</a></li>';
    }
}

function showMyInfo() {
    var loginUser  = localStorage.getItem('loginUser')  || 'Chưa có tên';
    var loginEmail = localStorage.getItem('loginEmail') || 'Chưa có email';
    var users = JSON.parse(localStorage.getItem('users')) || [];
    var phone = '—';
    for (var i = 0; i < users.length; i++) {
        if (users[i].email && users[i].email.toLowerCase() === loginEmail.toLowerCase()) { phone = users[i].phone || '—'; break; }
    }
    var overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:99998;display:flex;align-items:center;justify-content:center;';
    overlay.innerHTML =
        '<div style="background:#fff;border-radius:10px;padding:30px;max-width:360px;width:90%;box-shadow:0 8px 32px rgba(0,0,0,0.25);font-family:Arial,sans-serif;">' +
            '<h4 style="text-align:center;color:#a00000;margin:0 0 20px;font-size:18px;">👤 Thông tin tài khoản</h4>' +
            '<table style="width:100%;border-collapse:collapse;font-size:14px;">' +
                '<tr><td style="padding:9px 0;color:#888;width:80px;">Họ tên:</td><td style="padding:9px 0;font-weight:bold;">' + loginUser + '</td></tr>' +
                '<tr><td style="padding:9px 0;color:#888;">Email:</td><td style="padding:9px 0;">' + loginEmail + '</td></tr>' +
                '<tr><td style="padding:9px 0;color:#888;">SĐT:</td><td style="padding:9px 0;">' + phone + '</td></tr>' +
            '</table>' +
            '<div style="display:flex;gap:10px;margin-top:22px;">' +
                '<button id="_info_logout" style="flex:1;padding:9px;border:1px solid #a00000;background:#fff;color:#a00000;border-radius:5px;cursor:pointer;font-size:13px;">Đăng xuất</button>' +
                '<button id="_info_close" style="flex:1;padding:9px;border:none;background:#a00000;color:#fff;border-radius:5px;cursor:pointer;font-size:13px;font-weight:bold;">Đóng</button>' +
            '</div>' +
        '</div>';
    document.body.appendChild(overlay);
    document.getElementById('_info_close').onclick = function() { overlay.remove(); };
    document.getElementById('_info_logout').onclick = function() { overlay.remove(); doLogout(); };
    overlay.onclick = function(e) { if (e.target === overlay) overlay.remove(); };
}

function doLogout() {
    localStorage.removeItem('isLogin');
    localStorage.removeItem('loginUser');
    localStorage.removeItem('loginEmail');
    localStorage.removeItem('cart');
    showToast('Bạn đã đăng xuất thành công!', 'info', 2000);
    setTimeout(function() { window.location.href = getBasePath() + 'index.html'; }, 900);
}

function requireLogin() {
    showToast('Vui lòng đăng nhập để thực hiện thao tác này!', 'warning', 2500);
    setTimeout(function() { window.location.href = getBasePath() + 'Login.sign/login.html'; }, 1400);
}

/* ===================== PRODUCTS ===================== */
function getProductFromButton(button) {
    var card = button.closest('.product-card');
    if (!card) { showToast('Lỗi: Không tìm thấy sản phẩm!', 'error'); return null; }
    var qtyInput = card.querySelector('.qty-input');
    return { id: card.getAttribute('data-id'), name: card.getAttribute('data-name'), price: Number(card.getAttribute('data-price')), img: card.getAttribute('data-img'), qty: Number(qtyInput ? qtyInput.value : 1) || 1, checked: true };
}

function addToCart(button) {
    if (!isLoggedIn()) { requireLogin(); return false; }
    var product = getProductFromButton(button);
    if (!product) return false;
    var cart = getCart(), found = false;
    for (var i = 0; i < cart.length; i++) {
        if (cart[i].id === product.id) { cart[i].qty = Number(cart[i].qty) + product.qty; cart[i].checked = true; found = true; break; }
    }
    if (!found) cart.push(product);
    saveCart(cart); updateCartCount();
    showToast('Đã thêm <strong>"' + product.name + '"</strong> vào giỏ hàng!', 'success');
    return true;
}

function buyNow(button) {
    if (!isLoggedIn()) { requireLogin(); return false; }
    var product = getProductFromButton(button);
    if (!product) return false;
    var cart = getCart(), found = false;
    for (var i = 0; i < cart.length; i++) {
        cart[i].checked = false;
        if (cart[i].id === product.id) { cart[i].qty = product.qty; cart[i].checked = true; found = true; }
    }
    if (!found) cart.push(product);
    saveCart(cart); updateCartCount();
    window.location.href = getBasePath() + 'dathang.html';
}

/* ===================== SEARCH ORDER ===================== */
function searchOrder(keyword) {
    keyword = (keyword || '').trim().toLowerCase();
    if (!keyword) { showToast('Vui lòng nhập mã đơn hoặc tên sản phẩm!', 'warning'); return; }
    var loginEmail = localStorage.getItem('loginEmail') || '';
    var orders = JSON.parse(localStorage.getItem('orders')) || [];
    var myOrders = orders.filter(function(o) {
        return !o.email || !loginEmail || o.email.toLowerCase() === loginEmail.toLowerCase();
    });
    var found = myOrders.filter(function(o) { return JSON.stringify(o).toLowerCase().indexOf(keyword) !== -1; });
    if (found.length > 0) {
        window.location.href = getBasePath() + 'donhang.html?search=' + encodeURIComponent(keyword);
    } else {
        showToast('Không tìm thấy đơn hàng khớp với <strong>"' + keyword + '"</strong>', 'warning', 4000);
    }
}

/* ===================== SIDEBAR TOGGLE ===================== */
function initSidebarToggle() {
    var sidebar = document.querySelector('.sidebar-category');
    var toggleBtn = document.getElementById('sidebar-toggle-btn');
    if (!sidebar || !toggleBtn) return;
    var collapsed = localStorage.getItem('sidebarCollapsed') === '1';
    if (collapsed) {
        sidebar.classList.add('sidebar-collapsed');
        toggleBtn.innerHTML = '<span class="glyphicon glyphicon-chevron-right"></span>';
        toggleBtn.title = 'Mở danh mục';
    }
    toggleBtn.addEventListener('click', function() {
        sidebar.classList.toggle('sidebar-collapsed');
        var isNow = sidebar.classList.contains('sidebar-collapsed');
        localStorage.setItem('sidebarCollapsed', isNow ? '1' : '0');
        toggleBtn.innerHTML = isNow ? '<span class="glyphicon glyphicon-chevron-right"></span>' : '<span class="glyphicon glyphicon-chevron-left"></span>';
        toggleBtn.title = isNow ? 'Mở danh mục' : 'Thu gọn danh mục';
    });
}

/* ===================== FIX BOOTSTRAP 3 NAVBAR TOGGLE ===================== */
function setNavbarToggleIcon(btn, isOpen) {
    if (isOpen) {
        btn.innerHTML = '<span style="font-size:18px;line-height:1;color:#ff6b9d;font-weight:300;">&times;</span>';
    } else {
        btn.innerHTML = '<span class="icon-bar"></span><span class="icon-bar"></span><span class="icon-bar"></span>';
    }
}

function initNavbarToggleFix() {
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
                    btn.classList.remove('open');
                    btn.setAttribute('aria-expanded', 'false');
                    setNavbarToggleIcon(btn, false);
                } else {
                    target.classList.add('in');
                    target.style.height = 'auto';
                    btn.classList.add('open');
                    btn.setAttribute('aria-expanded', 'true');
                    setNavbarToggleIcon(btn, true);
                }
            });
        })(toggleBtns[i]);
    }
}

/* ===================== INIT ===================== */
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    updateAccountMenu();
    initSidebarToggle();
    initNavbarToggleFix();
    var sf = document.getElementById('order-search-form');
    if (sf) sf.addEventListener('submit', function(e) {
        e.preventDefault();
        var inp = document.getElementById('order-search-input');
        if (inp) searchOrder(inp.value);
    });
});
