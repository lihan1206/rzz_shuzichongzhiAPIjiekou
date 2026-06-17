/**
 * 数字充值API接口服务系统 — 前端核心逻辑
 * v3.0 商用版 · 含完整 CRUD + 安全鉴权
 */

// ==========================================
// 工具函数
// ==========================================

function getToken() { return sessionStorage.getItem('admin_token') || ''; }

async function authFetch(url, options = {}) {
    const headers = Object.assign({}, options.headers || {}, {
        'Content-Type': 'application/json',
        'X-Admin-Token': getToken()
    });
    const resp = await fetch(url, { ...options, headers });
    if (resp.status === 401) {
        sessionStorage.clear();
        window.location.href = 'login.html';
        throw new Error('会话过期');
    }
    return resp;
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const colors = { info: '#6366f1', success: '#10b981', error: '#ef4444', warn: '#f59e0b' };
    const toast = document.createElement('div');
    toast.style.cssText = `background:rgba(15,22,45,0.96);border:1px solid ${colors[type]}40;border-left:3px solid ${colors[type]};color:#e2e8f0;padding:12px 16px;border-radius:10px;font-size:13px;min-width:240px;max-width:360px;backdrop-filter:blur(12px);box-shadow:0 8px 24px rgba(0,0,0,0.4);pointer-events:all;opacity:0;transform:translateX(20px);transition:all 0.3s ease;`;
    toast.textContent = message;
    container.appendChild(toast);
    requestAnimationFrame(() => { toast.style.opacity = '1'; toast.style.transform = 'translateX(0)'; });
    setTimeout(() => {
        toast.style.opacity = '0'; toast.style.transform = 'translateX(20px)';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

window.copyText = function (text, label) {
    navigator.clipboard.writeText(text).then(() => showToast(`${label} 已复制到剪贴板`, 'success')).catch(() => showToast('复制失败', 'error'));
};

// ==========================================
// MD5 实现
// ==========================================
function md5(string) {
    function RotateLeft(lValue, iShiftBits) { return (lValue << iShiftBits) | (lValue >>> (32 - iShiftBits)); }
    function AddUnsigned(lX, lY) { var lX4, lY4, lX8, lY8, lResult; lX8 = (lX & 0x80000000); lY8 = (lY & 0x80000000); lX4 = (lX & 0x40000000); lY4 = (lY & 0x40000000); lResult = (lX & 0x3FFFFFFF) + (lY & 0x3FFFFFFF); if (lX4 & lY4) { return (lResult ^ 0x80000000 ^ lX8 ^ lY8); } if (lX4 | lY4) { if (lResult & 0x40000000) { return (lResult ^ 0xC0000000 ^ lX8 ^ lY8); } else { return (lResult ^ 0x40000000 ^ lX8 ^ lY8); } } else { return (lResult ^ lX8 ^ lY8); } }
    function F(x, y, z) { return (x & y) | ((~x) & z); } function G(x, y, z) { return (x & z) | (y & (~z)); } function H(x, y, z) { return (x ^ y ^ z); } function I(x, y, z) { return (y ^ (x | (~z))); }
    function FF(a, b, c, d, x, s, ac) { a = AddUnsigned(a, AddUnsigned(AddUnsigned(F(b, c, d), x), ac)); return AddUnsigned(RotateLeft(a, s), b); }
    function GG(a, b, c, d, x, s, ac) { a = AddUnsigned(a, AddUnsigned(AddUnsigned(G(b, c, d), x), ac)); return AddUnsigned(RotateLeft(a, s), b); }
    function HH(a, b, c, d, x, s, ac) { a = AddUnsigned(a, AddUnsigned(AddUnsigned(H(b, c, d), x), ac)); return AddUnsigned(RotateLeft(a, s), b); }
    function II(a, b, c, d, x, s, ac) { a = AddUnsigned(a, AddUnsigned(AddUnsigned(I(b, c, d), x), ac)); return AddUnsigned(RotateLeft(a, s), b); }
    function ConvertToWordArray(s) { var lML = s.length, lNWt1 = lML + 8, lNWt2 = (lNWt1 - (lNWt1 % 64)) / 64, lNW = (lNWt2 + 1) * 16, lWA = Array(lNW - 1), lBP = 0, lBC = 0; while (lBC < lML) { var lWI = (lBC - (lBC % 4)) / 4; lBP = (lBC % 4) * 8; lWA[lWI] = (lWA[lWI] | (s.charCodeAt(lBC) << lBP)); lBC++; } var lWI = (lBC - (lBC % 4)) / 4; lBP = (lBC % 4) * 8; lWA[lWI] = lWA[lWI] | (0x80 << lBP); lWA[lNW - 2] = lML << 3; lWA[lNW - 1] = lML >>> 29; return lWA; }
    function WordToHex(lV) { var WTH = "", WTHt = "", lB, lC; for (lC = 0; lC <= 3; lC++) { lB = (lV >>> (lC * 8)) & 255; WTHt = "0" + lB.toString(16); WTH = WTH + WTHt.substr(WTHt.length - 2, 2); } return WTH; }
    function Utf8Encode(str) { str = str.replace(/\r\n/g, "\n"); var ut = ""; for (var n = 0; n < str.length; n++) { var c = str.charCodeAt(n); if (c < 128) { ut += String.fromCharCode(c); } else if ((c > 127) && (c < 2048)) { ut += String.fromCharCode((c >> 6) | 192); ut += String.fromCharCode((c & 63) | 128); } else { ut += String.fromCharCode((c >> 12) | 224); ut += String.fromCharCode(((c >> 6) & 63) | 128); ut += String.fromCharCode((c & 63) | 128); } } return ut; }
    var x = [], k, AA, BB, CC, DD, a, b, c, d, S11 = 7, S12 = 12, S13 = 17, S14 = 22, S21 = 5, S22 = 9, S23 = 14, S24 = 20, S31 = 4, S32 = 11, S33 = 16, S34 = 23, S41 = 6, S42 = 10, S43 = 15, S44 = 21;
    string = Utf8Encode(string); x = ConvertToWordArray(string); a = 0x67452301; b = 0xEFCDAB89; c = 0x98BADCFE; d = 0x10325476;
    for (k = 0; k < x.length; k += 16) { AA = a; BB = b; CC = c; DD = d; a = FF(a, b, c, d, x[k + 0], S11, 0xD76AA478); d = FF(d, a, b, c, x[k + 1], S12, 0xE8C7B756); c = FF(c, d, a, b, x[k + 2], S13, 0x242070DB); b = FF(b, c, d, a, x[k + 3], S14, 0xC1BDCEEE); a = FF(a, b, c, d, x[k + 4], S11, 0xF57C0FAF); d = FF(d, a, b, c, x[k + 5], S12, 0x4787C62A); c = FF(c, d, a, b, x[k + 6], S13, 0xA8304613); b = FF(b, c, d, a, x[k + 7], S14, 0xFD469501); a = FF(a, b, c, d, x[k + 8], S11, 0x698098D8); d = FF(d, a, b, c, x[k + 9], S12, 0x8B44F7AF); c = FF(c, d, a, b, x[k + 10], S13, 0xFFFF5BB1); b = FF(b, c, d, a, x[k + 11], S14, 0x895CD7BE); a = FF(a, b, c, d, x[k + 12], S11, 0x6B901122); d = FF(d, a, b, c, x[k + 13], S12, 0xFD987193); c = FF(c, d, a, b, x[k + 14], S13, 0xA679438E); b = FF(b, c, d, a, x[k + 15], S14, 0x49B40821); a = GG(a, b, c, d, x[k + 1], S21, 0xF61E2562); d = GG(d, a, b, c, x[k + 6], S22, 0xC040B340); c = GG(c, d, a, b, x[k + 11], S23, 0x265E5A51); b = GG(b, c, d, a, x[k + 0], S24, 0xE9B6C7AA); a = GG(a, b, c, d, x[k + 5], S21, 0xD62F105D); d = GG(d, a, b, c, x[k + 10], S22, 0x2441453); c = GG(c, d, a, b, x[k + 15], S23, 0xD8A1E681); b = GG(b, c, d, a, x[k + 4], S24, 0xE7D3FBC8); a = GG(a, b, c, d, x[k + 9], S21, 0x21E1CDE6); d = GG(d, a, b, c, x[k + 14], S22, 0xC33707D6); c = GG(c, d, a, b, x[k + 3], S23, 0xF4D50D87); b = GG(b, c, d, a, x[k + 8], S24, 0x455A14ED); a = GG(a, b, c, d, x[k + 13], S21, 0xA9E3E905); d = GG(d, a, b, c, x[k + 2], S22, 0xFCEFA3F8); c = GG(c, d, a, b, x[k + 7], S23, 0x676F02D9); b = GG(b, c, d, a, x[k + 12], S24, 0x8D2A4C8A); a = HH(a, b, c, d, x[k + 5], S31, 0xFFFA3942); d = HH(d, a, b, c, x[k + 8], S32, 0x8771F681); c = HH(c, d, a, b, x[k + 11], S33, 0x6D9D6122); b = HH(b, c, d, a, x[k + 14], S34, 0xFDE5380C); a = HH(a, b, c, d, x[k + 1], S31, 0xA4BEEA44); d = HH(d, a, b, c, x[k + 4], S32, 0x4BDECFA9); c = HH(c, d, a, b, x[k + 7], S33, 0xF6BB4B60); b = HH(b, c, d, a, x[k + 10], S34, 0xBEBFBC70); a = HH(a, b, c, d, x[k + 13], S31, 0x289B7EC6); d = HH(d, a, b, c, x[k + 0], S32, 0xEAA127FA); c = HH(c, d, a, b, x[k + 3], S33, 0xD4EF3085); b = HH(b, c, d, a, x[k + 6], S34, 0x4881D05); a = HH(a, b, c, d, x[k + 9], S31, 0xD9D4D039); d = HH(d, a, b, c, x[k + 12], S32, 0xE6DB99E5); c = HH(c, d, a, b, x[k + 15], S33, 0x1FA27CF8); b = HH(b, c, d, a, x[k + 2], S34, 0xC4AC5665); a = II(a, b, c, d, x[k + 0], S41, 0xF4292244); d = II(d, a, b, c, x[k + 7], S42, 0x432AFF97); c = II(c, d, a, b, x[k + 14], S43, 0xAB9423A7); b = II(b, c, d, a, x[k + 5], S44, 0xFC93A039); a = II(a, b, c, d, x[k + 12], S41, 0x655B59C3); d = II(d, a, b, c, x[k + 3], S42, 0x8F0CCC92); c = II(c, d, a, b, x[k + 10], S43, 0xFFeff47D); b = II(b, c, d, a, x[k + 1], S44, 0x85845DD1); a = II(a, b, c, d, x[k + 8], S41, 0x6FA87E4F); d = II(d, a, b, c, x[k + 15], S42, 0xFE2CE6E0); c = II(c, d, a, b, x[k + 6], S43, 0xA3014314); b = II(b, c, d, a, x[k + 13], S44, 0x4E0811A1); a = II(a, b, c, d, x[k + 4], S41, 0xF7537E82); d = II(d, a, b, c, x[k + 11], S42, 0xBD3AF235); c = II(c, d, a, b, x[k + 2], S43, 0x2AD7D2BB); b = II(b, c, d, a, x[k + 9], S44, 0xEB86D391); a = AddUnsigned(a, AA); b = AddUnsigned(b, BB); c = AddUnsigned(c, CC); d = AddUnsigned(d, DD); }
    return (WordToHex(a) + WordToHex(b) + WordToHex(c) + WordToHex(d)).toLowerCase();
}

// ==========================================
// 登录页逻辑
// ==========================================
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    const savedUser = localStorage.getItem('admin_saved_username');
    if (savedUser) { document.getElementById('username').value = savedUser; document.getElementById('rememberMe').checked = true; }

    fetch('/api/products').then(r => r.json()).then(products => {
        const el = document.getElementById('statProductCount'); if (el) el.textContent = products.length;
    }).catch(() => { });
    const apiCountEl = document.getElementById('statApiCount'); if (apiCountEl) apiCountEl.textContent = '4';

    // 密码显示切换
    document.getElementById('eyeBtn')?.addEventListener('click', function () {
        const pw = document.getElementById('password');
        const isPass = pw.type === 'password';
        pw.type = isPass ? 'text' : 'password';
        document.getElementById('eyeIcon').innerHTML = isPass
            ? `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>`
            : `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>`;
    });

    loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const errorBar = document.getElementById('errorBar');
        const errorMsg = document.getElementById('errorMsg');
        const loginBtn = document.getElementById('loginBtn');
        const loginCard = document.getElementById('loginCard');

        errorBar.classList.remove('show');
        loginBtn.classList.add('loading');
        loginBtn.disabled = true;

        fetch('/api/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        }).then(r => r.json()).then(data => {
            loginBtn.classList.remove('loading');
            loginBtn.disabled = false;
            if (data.code === 200) {
                sessionStorage.setItem('admin_token', data.token);
                sessionStorage.setItem('admin_nickname', data.nickname);
                sessionStorage.setItem('admin_username', data.username);
                if (document.getElementById('rememberMe').checked) {
                    localStorage.setItem('admin_saved_username', username);
                } else {
                    localStorage.removeItem('admin_saved_username');
                }
                window.location.href = 'index.html';
            } else {
                errorMsg.textContent = data.message || '账号或密码错误';
                errorBar.classList.add('show');
                loginCard.classList.add('shake');
                ['username', 'password'].forEach(id => document.getElementById(id).classList.add('error'));
                setTimeout(() => {
                    loginCard.classList.remove('shake');
                    ['username', 'password'].forEach(id => document.getElementById(id).classList.remove('error'));
                }, 600);
            }
        }).catch(() => {
            loginBtn.classList.remove('loading');
            loginBtn.disabled = false;
            errorMsg.textContent = '无法连接到服务器';
            errorBar.classList.add('show');
        });
    });
}

// ==========================================
// 主控制台逻辑
// ==========================================
if (document.querySelector('.app-wrapper')) {

    // —— 身份验证 ——
    const authGuard = document.getElementById('authGuard');
    if (!getToken()) {
        window.location.href = 'login.html';
    } else {
        fetch('/api/admin/me', { headers: { 'X-Admin-Token': getToken() } })
            .then(r => r.json()).then(data => {
                if (data.code === 200) {
                    document.getElementById('currentUserNickname').textContent = data.nickname;
                    document.getElementById('currentUsername').textContent = '@' + data.username;
                    authGuard.style.opacity = '0'; authGuard.style.transition = 'opacity 0.3s';
                    setTimeout(() => authGuard.remove(), 300);
                    initConsole();
                } else { sessionStorage.clear(); window.location.href = 'login.html'; }
            }).catch(() => { sessionStorage.clear(); window.location.href = 'login.html'; });
    }

    // —— 退出 ——
    document.getElementById('logoutBtn')?.addEventListener('click', () => {
        fetch('/api/admin/logout', { method: 'POST', headers: { 'X-Admin-Token': getToken(), 'Content-Type': 'application/json' } })
            .finally(() => { sessionStorage.clear(); window.location.href = 'login.html'; });
    });

    // —— 时钟 ——
    function updateClock() {
        const el = document.getElementById('headerTime');
        if (el) el.textContent = new Date().toLocaleString('zh-CN', { hour12: false });
    }
    updateClock(); setInterval(updateClock, 1000);

    // —— 菜单路由 ——
    let currentView = 'admin-dashboard';
    const sectionTitles = {
        'admin-dashboard': '业务数据看板', 'admin-orders': '充值订单流水',
        'admin-logs': '接口监控日志', 'product-manage': '充值商品管理',
        'developer-manage': '开发者账号管理', 'api-docs': '接口规范文档', 'api-sandbox': '接口联调工具'
    };
    document.querySelectorAll('.sidebar-menu .menu-item').forEach(item => {
        item.addEventListener('click', function () {
            const target = this.getAttribute('data-target');
            document.querySelectorAll('.sidebar-menu .menu-item').forEach(m => m.classList.remove('active'));
            this.classList.add('active');
            document.querySelectorAll('.view-section').forEach(s => s.classList.remove('active'));
            document.getElementById(target)?.classList.add('active');
            document.getElementById('sectionTitle').textContent = sectionTitles[target] || '';
            currentView = target;
            onViewChange(target, true);
        });
    });

    document.getElementById('viewAllOrdersLink')?.addEventListener('click', () => {
        document.querySelector('[data-target="admin-orders"]').click();
    });

    window.refreshCurrentView = function () { onViewChange(currentView, true); };

    function onViewChange(view, reset = false) {
        if (view === 'admin-dashboard') loadDashboardStats();
        else if (view === 'admin-orders') { if (reset) ordersPage = 0; loadAdminOrders(); }
        else if (view === 'admin-logs') { if (reset) logsPage = 0; loadAdminLogs(); }
        else if (view === 'product-manage') { if (reset) productsPage = 0; loadProducts(); }
        else if (view === 'developer-manage') { if (reset) developersPage = 0; loadDevelopers(); }
    }

    // ==========================================
    // 通用分页渲染
    // ==========================================
    function renderPagination(containerId, currentPage, totalPages, onPageChange) {
        const container = document.getElementById(containerId);
        if (!container) return;
        if (totalPages <= 1) { container.innerHTML = ''; return; }
        let html = '<div class="pager">';
        html += `<button class="pager-btn" ${currentPage === 0 ? 'disabled' : ''} onclick="(${onPageChange.toString()})(${currentPage - 1})">‹ 上一页</button>`;
        const start = Math.max(0, currentPage - 2), end = Math.min(totalPages - 1, currentPage + 2);
        if (start > 0) html += `<button class="pager-btn" onclick="(${onPageChange.toString()})(0)">1</button>${start > 1 ? '<span class="pager-ellipsis">…</span>' : ''}`;
        for (let i = start; i <= end; i++) html += `<button class="pager-btn ${i === currentPage ? 'active' : ''}" onclick="(${onPageChange.toString()})(${i})">${i + 1}</button>`;
        if (end < totalPages - 1) html += `${end < totalPages - 2 ? '<span class="pager-ellipsis">…</span>' : ''}<button class="pager-btn" onclick="(${onPageChange.toString()})(${totalPages - 1})">${totalPages}</button>`;
        html += `<span class="pager-info">第 ${currentPage + 1} / ${totalPages} 页</span></div>`;
        container.innerHTML = html;
    }

    // ==========================================
    // 看板统计
    // ==========================================
    function loadDashboardStats() {
        authFetch('/api/admin/stats').then(r => r.json()).then(data => {
            const toNum = (v) => parseFloat(v) || 0;
            document.getElementById('statTotalAmount').textContent = `¥${toNum(data.totalAmount).toFixed(2)}`;
            document.getElementById('statTotalOrders').textContent = `${toNum(data.totalOrders)} 笔`;
            document.getElementById('statSuccessRate').textContent = `${data.apiSuccessRate || '0.00'}%`;
            document.getElementById('statAvgDuration').textContent = `${data.avgDuration || '0'} ms`;

            const chart = document.getElementById('categoryChartContainer');
            if (chart) {
                const catStats = data.categoryStats || {};
                const cats = { MOBILE: '话费直充', VIDEO: '视频会员', GAME: '游戏点卡' };
                const grandSum = Object.values(catStats).reduce((s, v) => s + parseFloat(v || 0), 0) || 1;
                chart.innerHTML = Object.entries(cats).map(([k, name]) => {
                    const sum = parseFloat(catStats[k] || 0);
                    const pct = (sum / grandSum * 100).toFixed(1);
                    return `<div class="bar-row"><div class="bar-info"><span>${name}</span><span style="font-weight:600;">¥${sum.toFixed(2)} (${pct}%)</span></div><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div></div>`;
                }).join('');
            }
        }).catch(() => showToast('看板数据加载失败', 'error'));

        authFetch('/api/admin/orders?page=0&size=5').then(r => r.json()).then(data => {
            const orders = data.list || [], body = document.getElementById('dashboardOrdersBody');
            if (body) body.innerHTML = orders.length === 0
                ? `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:20px;">暂无交易记录</td></tr>`
                : orders.map(o => `<tr>
                    <td><code style="font-size:11px;cursor:pointer;" onclick="copyText('${o.orderId}','订单号')">${o.orderId}</code></td>
                    <td>${o.userId}</td><td>${o.productName}</td>
                    <td style="font-weight:600;">¥${parseFloat(o.amount).toFixed(2)}</td>
                    <td><span class="badge ${o.status === 'SUCCESS' ? 'badge-success' : 'badge-error'}">${o.status === 'SUCCESS' ? '成功' : '失败'}</span></td>
                    <td style="color:var(--text-secondary);font-size:11px;">${(o.createdTime || '').replace('T', ' ')}</td>
                </tr>`).join('');
        }).catch(() => { });
    }

    // ==========================================
    // 充值订单流水（Read + Delete）
    // ==========================================
    let ordersPage = 0;
    const PAGE_SIZE = 15;

    function loadAdminOrders() {
        const body = document.getElementById('adminOrdersBody');
        if (body) body.innerHTML = `<tr><td colspan="9" style="text-align:center;color:var(--text-muted);padding:24px;">加载中...</td></tr>`;
        authFetch(`/api/admin/orders?page=${ordersPage}&size=${PAGE_SIZE}`).then(r => r.json()).then(data => {
            const orders = data.list || [];
            document.getElementById('ordersTotal').textContent = `共 ${data.total || 0} 条`;
            window._currentOrders = orders;
            if (body) body.innerHTML = orders.length === 0
                ? `<tr><td colspan="9" style="text-align:center;color:var(--text-muted);padding:24px;">暂无订单记录</td></tr>`
                : orders.map((o, idx) => `<tr>
                    <td><code style="font-size:11px;cursor:pointer;" onclick="copyText('${o.orderId}','订单号')" title="点击复制">${o.orderId}</code></td>
                    <td><code style="cursor:pointer;font-size:11px;" onclick="copyText('${o.appKey}','AppKey')">${o.appKey}</code></td>
                    <td>${o.userId}</td><td>${o.productName}</td>
                    <td style="font-weight:600;">¥${parseFloat(o.amount).toFixed(2)}</td>
                    <td><span class="badge ${o.status === 'SUCCESS' ? 'badge-success' : 'badge-error'}">${o.status === 'SUCCESS' ? '交易成功' : '交易失败'}</span></td>
                    <td style="color:var(--color-error);font-size:12px;">${o.errorMsg || '—'}</td>
                    <td style="color:var(--text-secondary);font-size:12px;">${(o.createdTime || '').replace('T', ' ')}</td>
                    <td class="action-cell">
                        <button class="action-btn" onclick="openOrderModal(window._currentOrders[${idx}])">编辑</button>
                        <button class="action-btn action-btn-danger" onclick="confirmDeleteOrder('${o.orderId}')">删除</button>
                    </td>
                </tr>`).join('');
            renderPagination('ordersPagination', ordersPage, data.totalPages || 1, (p) => { ordersPage = p; loadAdminOrders(); });
        }).catch(() => showToast('订单数据加载失败', 'error'));
    }

    window.openOrderModal = function (order = null) {
        const isEdit = order !== null;
        Promise.all([
            authFetch('/api/admin/developers?page=0&size=100').then(r => r.json()),
            fetch('/api/products').then(r => r.json())
        ]).then(([devData, products]) => {
            const devList = devData.list || [];
            const activeDevs = devList.filter(d => d.status === 'ACTIVE');
            const activeProducts = products.filter(p => p.status === 'ACTIVE');
            
            const devOptions = activeDevs.map(d => 
                `<option value="${d.appKey}" ${isEdit && order.appKey === d.appKey ? 'selected' : ''}>${d.appKey} (${d.appName})</option>`
            ).join('') || '<option value="">无可用开发者账号</option>';
            
            const prodOptions = activeProducts.map(p => 
                `<option value="${p.id}" data-value="${p.faceValue}" ${isEdit && order.productId === p.id ? 'selected' : ''}>${p.name} (¥${parseFloat(p.faceValue).toFixed(2)})</option>`
            ).join('') || '<option value="">无可用充值商品</option>';

            setModal(
                isEdit ? '编辑充值订单' : '新增充值订单',
                `<div class="modal-form">
                    <div class="mf-group">
                        <label>订单号</label>
                        <input id="mf_oId" type="text" class="mf-input" placeholder="不输入则自动生成" value="${isEdit ? order.orderId : ''}" ${isEdit ? 'readonly' : ''}>
                    </div>
                    <div class="mf-row">
                        <div class="mf-group">
                            <label>开发者 AppKey <span class="req">*</span></label>
                            <select id="mf_oAppKey" class="mf-input">${devOptions}</select>
                        </div>
                        <div class="mf-group">
                            <label>充值账号 (userId) <span class="req">*</span></label>
                            <input id="mf_oUserId" type="text" class="mf-input" placeholder="如 13800138000" value="${isEdit ? order.userId : ''}">
                        </div>
                    </div>
                    <div class="mf-row">
                        <div class="mf-group">
                            <label>充值商品 <span class="req">*</span></label>
                            <select id="mf_oProduct" class="mf-input">${prodOptions}</select>
                        </div>
                        <div class="mf-group">
                            <label>充值金额（元）<span class="req">*</span></label>
                            <input id="mf_oAmount" type="number" step="0.01" min="0.01" class="mf-input" placeholder="50.00" value="${isEdit ? parseFloat(order.amount).toFixed(2) : ''}">
                        </div>
                    </div>
                    <div class="mf-group">
                        <label>订单交易状态</label>
                        <select id="mf_oStatus" class="mf-input" onchange="toggleOrderErrorMsg()">
                            <option value="SUCCESS" ${!isEdit || order.status === 'SUCCESS' ? 'selected' : ''}>交易成功 (SUCCESS)</option>
                            <option value="FAILED" ${isEdit && order.status === 'FAILED' ? 'selected' : ''}>交易失败 (FAILED)</option>
                        </select>
                    </div>
                    <div class="mf-group" id="mf_oErrorMsgGroup" style="display: ${isEdit && order.status === 'FAILED' ? 'block' : 'none'};">
                        <label>失败原因 (errorMsg)</label>
                        <input id="mf_oErrorMsg" type="text" class="mf-input" placeholder="请输入失败原因" value="${isEdit ? (order.errorMsg || '') : ''}">
                    </div>
                </div>`,
                isEdit ? '保存修改' : '创建订单',
                async () => {
                    const orderId = document.getElementById('mf_oId').value.trim();
                    const appKey = document.getElementById('mf_oAppKey').value;
                    const userId = document.getElementById('mf_oUserId').value.trim();
                    const productId = document.getElementById('mf_oProduct').value;
                    const amount = document.getElementById('mf_oAmount').value;
                    const status = document.getElementById('mf_oStatus').value;
                    const errorMsg = document.getElementById('mf_oErrorMsg').value.trim();

                    if (!appKey || !userId || !productId || !amount) {
                        showToast('请填写所有必填项', 'warn');
                        return;
                    }

                    const body = {
                        orderId,
                        appKey,
                        userId,
                        productId,
                        amount: parseFloat(amount),
                        status,
                        errorMsg: status === 'FAILED' ? errorMsg : null
                    };

                    const url = isEdit ? `/api/admin/orders/${order.orderId}` : '/api/admin/orders';
                    const method = isEdit ? 'PUT' : 'POST';

                    const resp = await authFetch(url, { method, body: JSON.stringify(body) });
                    const data = await resp.json();
                    showToast(data.message, data.code === 200 ? 'success' : 'error');
                    if (data.code === 200) {
                        closeModal();
                        loadAdminOrders();
                        loadDashboardStats();
                    }
                }
            );

            // 当切换商品时，自动将面额填入充值金额
            const selectProd = document.getElementById('mf_oProduct');
            if (selectProd && !isEdit) {
                const updateAmount = () => {
                    const opt = selectProd.selectedOptions[0];
                    if (opt && opt.dataset.value) {
                        document.getElementById('mf_oAmount').value = parseFloat(opt.dataset.value).toFixed(2);
                    }
                };
                selectProd.addEventListener('change', updateAmount);
                updateAmount();
            }

            // 定义全局辅助切换函数
            window.toggleOrderErrorMsg = function() {
                const status = document.getElementById('mf_oStatus').value;
                const errorGroup = document.getElementById('mf_oErrorMsgGroup');
                if (errorGroup) {
                    errorGroup.style.display = status === 'FAILED' ? 'block' : 'none';
                }
            };
        }).catch(() => showToast('加载关联元数据失败', 'error'));
    };

    window.confirmDeleteOrder = function (orderId) {
        showConfirm(`确定要删除订单 <strong>${orderId}</strong> 吗？`, () => {
            authFetch(`/api/admin/orders/${orderId}`, { method: 'DELETE' }).then(r => r.json()).then(data => {
                showToast(data.message, data.code === 200 ? 'success' : 'error');
                if (data.code === 200) {
                    loadAdminOrders();
                    loadDashboardStats();
                }
            });
        });
    };

    // ==========================================
    // API 日志（Read + Delete + Clear）
    // ==========================================
    let logsPage = 0;

    function loadAdminLogs() {
        const body = document.getElementById('adminLogsBody');
        if (body) body.innerHTML = `<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:24px;">加载中...</td></tr>`;
        authFetch(`/api/admin/logs?page=${logsPage}&size=${PAGE_SIZE}`).then(r => r.json()).then(data => {
            const logs = data.list || [];
            document.getElementById('logsTotal').textContent = `共 ${data.total || 0} 条`;
            if (body) body.innerHTML = logs.length === 0
                ? `<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:24px;">暂无日志记录</td></tr>`
                : logs.map(l => `<tr>
                    <td><code style="font-size:11px;">${l.id}</code></td>
                    <td style="color:var(--text-secondary);font-size:12px;">${(l.requestTime || '').replace('T', ' ')}</td>
                    <td><code style="font-size:11px;">${l.clientIp}</code></td>
                    <td><code style="font-size:11px;">${l.apiPath}</code></td>
                    <td><span class="badge ${l.httpStatus === 200 ? 'badge-success' : (l.httpStatus >= 500 ? 'badge-error' : 'badge-secondary')}">${l.httpStatus}</span></td>
                    <td style="font-weight:500;">${l.duration} ms</td>
                    <td style="font-size:12px;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${l.responseMsg}">${l.responseMsg}</td>
                    <td><button class="action-btn action-btn-danger" onclick="confirmDeleteLog(${l.id})">删除</button></td>
                </tr>`).join('');
            renderPagination('logsPagination', logsPage, data.totalPages || 1, (p) => { logsPage = p; loadAdminLogs(); });
        }).catch(() => showToast('日志数据加载失败', 'error'));
    }

    window.confirmDeleteLog = function (id) {
        showConfirm(`确定要删除日志 ID <strong>${id}</strong> 吗？`, () => {
            authFetch(`/api/admin/logs/${id}`, { method: 'DELETE' }).then(r => r.json()).then(data => {
                showToast(data.message, data.code === 200 ? 'success' : 'error');
                if (data.code === 200) loadAdminLogs();
            });
        });
    };

    window.confirmClearLogs = function () {
        showConfirm('确定要<strong>清空全部</strong>接口监控日志吗？此操作将不可恢复！', () => {
            authFetch('/api/admin/logs', { method: 'DELETE' }).then(r => r.json()).then(data => {
                showToast(data.message, data.code === 200 ? 'success' : 'error');
                if (data.code === 200) loadAdminLogs();
            });
        }, '确认清空');
    };

    // ==========================================
    // 充值商品管理 CRUD
    // ==========================================
    let productsPage = 0;

    function loadProducts() {
        const body = document.getElementById('productManageBody');
        if (body) body.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:24px;">加载中...</td></tr>`;
        authFetch(`/api/admin/products?page=${productsPage}&size=${PAGE_SIZE}`).then(r => r.json()).then(data => {
            const products = data.list || [];
            document.getElementById('productsTotal').textContent = `共 ${data.total || 0} 个商品`;
            const catNames = { MOBILE: '话费直充', VIDEO: '视频会员', GAME: '游戏点卡' };
            if (body) body.innerHTML = products.length === 0
                ? `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:24px;">暂无商品数据</td></tr>`
                : products.map(p => `<tr>
                    <td><code style="cursor:pointer;" onclick="copyText('${p.id}','商品ID')">${p.id}</code></td>
                    <td style="font-weight:500;">${p.name}</td>
                    <td>¥${parseFloat(p.faceValue).toFixed(2)}</td>
                    <td>${catNames[p.category] || p.category}</td>
                    <td><span class="badge ${p.status === 'ACTIVE' ? 'badge-success' : 'badge-secondary'}">${p.status === 'ACTIVE' ? '上架中' : '已下架'}</span></td>
                    <td class="action-cell">
                        <button class="action-btn" onclick='openProductModal(${JSON.stringify(p)})'>编辑</button>
                        <button class="action-btn action-btn-danger" onclick="confirmDeleteProduct('${p.id}')">删除</button>
                    </td>
                </tr>`).join('');
            renderPagination('productsPagination', productsPage, data.totalPages || 1, (p) => { productsPage = p; loadProducts(); });
        }).catch(() => showToast('商品数据加载失败', 'error'));
    }

    window.openProductModal = function (product = null) {
        const isEdit = product !== null;
        setModal(
            isEdit ? '编辑商品' : '新增充值商品',
            `<div class="modal-form">
                <div class="mf-group">
                    <label>商品ID <span class="req">*</span></label>
                    <input id="mf_pId" type="text" class="mf-input" placeholder="如 SP_PHONE_CN_50" value="${isEdit ? product.id : ''}" ${isEdit ? 'readonly' : ''}>
                </div>
                <div class="mf-group">
                    <label>商品名称 <span class="req">*</span></label>
                    <input id="mf_pName" type="text" class="mf-input" placeholder="如 中国联通50元话费充值" value="${isEdit ? product.name : ''}">
                </div>
                <div class="mf-row">
                    <div class="mf-group">
                        <label>面值（元）<span class="req">*</span></label>
                        <input id="mf_pValue" type="number" step="0.01" min="0.01" class="mf-input" placeholder="50.00" value="${isEdit ? parseFloat(product.faceValue).toFixed(2) : ''}">
                    </div>
                    <div class="mf-group">
                        <label>商品分类 <span class="req">*</span></label>
                        <select id="mf_pCat" class="mf-input">
                            <option value="MOBILE" ${isEdit && product.category === 'MOBILE' ? 'selected' : ''}>话费直充</option>
                            <option value="VIDEO" ${isEdit && product.category === 'VIDEO' ? 'selected' : ''}>视频会员</option>
                            <option value="GAME" ${isEdit && product.category === 'GAME' ? 'selected' : ''}>游戏点卡</option>
                        </select>
                    </div>
                </div>
                <div class="mf-group">
                    <label>上架状态</label>
                    <select id="mf_pStatus" class="mf-input">
                        <option value="ACTIVE" ${!isEdit || product.status === 'ACTIVE' ? 'selected' : ''}>上架中</option>
                        <option value="INACTIVE" ${isEdit && product.status === 'INACTIVE' ? 'selected' : ''}>已下架</option>
                    </select>
                </div>
            </div>`,
            isEdit ? '保存修改' : '创建商品',
            async () => {
                const id = document.getElementById('mf_pId').value.trim();
                const name = document.getElementById('mf_pName').value.trim();
                const faceValue = document.getElementById('mf_pValue').value;
                const category = document.getElementById('mf_pCat').value;
                const status = document.getElementById('mf_pStatus').value;
                if (!id || !name || !faceValue) { showToast('请填写所有必填项', 'warn'); return; }
                const body = { id, name, faceValue: parseFloat(faceValue), category, status };
                const url = isEdit ? `/api/admin/products/${id}` : '/api/admin/products';
                const method = isEdit ? 'PUT' : 'POST';
                const resp = await authFetch(url, { method, body: JSON.stringify(body) });
                const data = await resp.json();
                showToast(data.message, data.code === 200 ? 'success' : 'error');
                if (data.code === 200) { closeModal(); loadProducts(); loadProductCatalogForSandbox(); }
            }
        );
    };

    window.confirmDeleteProduct = function (id) {
        showConfirm(`确定要删除商品 <strong>${id}</strong> 吗？相关订单数据不受影响。`, () => {
            authFetch(`/api/admin/products/${id}`, { method: 'DELETE' }).then(r => r.json()).then(data => {
                showToast(data.message, data.code === 200 ? 'success' : 'error');
                if (data.code === 200) { loadProducts(); loadProductCatalogForSandbox(); }
            });
        });
    };

    // ==========================================
    // 开发者账号管理 CRUD
    // ==========================================
    let developersPage = 0;

    function loadDevelopers() {
        const body = document.getElementById('developerManageBody');
        if (body) body.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:24px;">加载中...</td></tr>`;
        authFetch(`/api/admin/developers?page=${developersPage}&size=${PAGE_SIZE}`).then(r => r.json()).then(data => {
            const devs = data.list || [];
            document.getElementById('developersTotal').textContent = `共 ${data.total || 0} 个账号`;
            if (body) body.innerHTML = devs.length === 0
                ? `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:24px;">暂无开发者账号</td></tr>`
                : devs.map(d => `<tr>
                    <td><code style="cursor:pointer;" onclick="copyText('${d.appKey}','AppKey')">${d.appKey}</code></td>
                    <td style="font-weight:500;">${d.appName}</td>
                    <td>
                        <div style="display:flex;align-items:center;gap:8px;">
                            <code style="font-size:11px;cursor:pointer;" onclick="copyText('${d.appSecret}','AppSecret')">${d.appSecret.substring(0, 16)}...</code>
                            <button class="action-btn" onclick="doResetSecret('${d.appKey}')" style="font-size:11px;padding:2px 8px;">重置</button>
                        </div>
                    </td>
                    <td><span class="badge ${d.status === 'ACTIVE' ? 'badge-success' : 'badge-error'}">${d.status === 'ACTIVE' ? '启用' : '禁用'}</span></td>
                    <td class="action-cell">
                        <button class="action-btn" onclick='openDevModal(${JSON.stringify(d)})'>编辑</button>
                        <button class="action-btn action-btn-danger" onclick="confirmDeleteDev('${d.appKey}')">删除</button>
                    </td>
                </tr>`).join('');
            renderPagination('developersPagination', developersPage, data.totalPages || 1, (p) => { developersPage = p; loadDevelopers(); });
        }).catch(() => showToast('开发者数据加载失败', 'error'));
    }

    window.openDevModal = function (dev = null) {
        const isEdit = dev !== null;
        setModal(
            isEdit ? '编辑开发者账号' : '新增开发者账号',
            `<div class="modal-form">
                <div class="mf-group">
                    <label>AppKey（唯一标识）<span class="req">*</span></label>
                    <input id="mf_dKey" type="text" class="mf-input" placeholder="如 dev_my_app_001" value="${isEdit ? dev.appKey : ''}" ${isEdit ? 'readonly' : ''}>
                </div>
                <div class="mf-group">
                    <label>应用名称 <span class="req">*</span></label>
                    <input id="mf_dName" type="text" class="mf-input" placeholder="如 我的充值应用" value="${isEdit ? dev.appName : ''}">
                </div>
                ${!isEdit ? `<div class="mf-group"><label>AppSecret（留空则自动生成）</label><input id="mf_dSecret" type="text" class="mf-input" placeholder="留空自动生成安全密钥"></div>` : ''}
                <div class="mf-group">
                    <label>账号状态</label>
                    <select id="mf_dStatus" class="mf-input">
                        <option value="ACTIVE" ${!isEdit || dev.status === 'ACTIVE' ? 'selected' : ''}>启用</option>
                        <option value="INACTIVE" ${isEdit && dev.status === 'INACTIVE' ? 'selected' : ''}>禁用</option>
                    </select>
                </div>
            </div>`,
            isEdit ? '保存修改' : '创建账号',
            async () => {
                const appKey = document.getElementById('mf_dKey').value.trim();
                const appName = document.getElementById('mf_dName').value.trim();
                const status = document.getElementById('mf_dStatus').value;
                if (!appKey || !appName) { showToast('AppKey 和应用名称不可为空', 'warn'); return; }
                let body;
                let url, method;
                if (isEdit) {
                    body = { appName, status };
                    url = `/api/admin/developers/${appKey}`; method = 'PUT';
                } else {
                    const secretEl = document.getElementById('mf_dSecret');
                    body = { appKey, appName, appSecret: secretEl ? secretEl.value.trim() : '', status };
                    url = '/api/admin/developers'; method = 'POST';
                }
                const resp = await authFetch(url, { method, body: JSON.stringify(body) });
                const data = await resp.json();
                if (data.code === 200 && data.appSecret) {
                    showToast(`创建成功！AppSecret: ${data.appSecret}（请妥善保存）`, 'success');
                } else {
                    showToast(data.message, data.code === 200 ? 'success' : 'error');
                }
                if (data.code === 200) { closeModal(); loadDevelopers(); }
            }
        );
    };

    window.confirmDeleteDev = function (appKey) {
        showConfirm(`确定要删除开发者账号 <strong>${appKey}</strong> 吗？`, () => {
            authFetch(`/api/admin/developers/${appKey}`, { method: 'DELETE' }).then(r => r.json()).then(data => {
                showToast(data.message, data.code === 200 ? 'success' : 'error');
                if (data.code === 200) loadDevelopers();
            });
        });
    };

    window.doResetSecret = function (appKey) {
        showConfirm(`确定要重置 <strong>${appKey}</strong> 的 AppSecret 吗？旧密钥将立即失效！`, () => {
            authFetch(`/api/admin/developers/${appKey}/reset-secret`, { method: 'POST' }).then(r => r.json()).then(data => {
                if (data.code === 200) {
                    showToast(`新 AppSecret: ${data.appSecret}（请妥善保存）`, 'success');
                    loadDevelopers();
                } else showToast(data.message, 'error');
            });
        }, '确认重置');
    };

    // ==========================================
    // 接口调试沙箱
    // ==========================================
    function loadProductCatalogForSandbox() {
        fetch('/api/products').then(r => r.json()).then(products => {
            const sbAppKeySelect = document.getElementById('sbAppKey');
            const sbProduct = document.getElementById('sbProduct');
            if (!sbAppKeySelect || !sbProduct) return;

            // 从已有开发者账号中加载 AppKey 选项
            authFetch('/api/admin/developers?page=0&size=100').then(r => r.json()).then(devData => {
                const devList = devData.list || [];
                sbAppKeySelect.innerHTML = devList.filter(d => d.status === 'ACTIVE').map(d =>
                    `<option value="${d.appKey}" data-secret="${d.appSecret}">${d.appKey} (${d.appName})</option>`
                ).join('') || '<option value="">暂无启用的开发者账号</option>';
                updateSandboxSecret();
            }).catch(() => {
                sbAppKeySelect.innerHTML = '<option value="dev_platform_lightning">dev_platform_lightning</option>';
            });

            sbProduct.innerHTML = products.filter(p => p.status === 'ACTIVE').map(p =>
                `<option value="${p.id}" data-value="${p.faceValue}">${p.name} (¥${parseFloat(p.faceValue).toFixed(2)})</option>`
            ).join('');
            updateSandboxSignature();
        }).catch(() => { });
    }

    function updateSandboxSecret() {
        const sel = document.getElementById('sbAppKey');
        const secretInput = document.getElementById('sbAppSecret');
        if (sel && sel.selectedOptions[0] && secretInput) {
            secretInput.value = sel.selectedOptions[0].dataset.secret || '';
        }
        updateSandboxSignature();
    }

    function updateSandboxSignature() {
        const appKeySel = document.getElementById('sbAppKey');
        const secretInput = document.getElementById('sbAppSecret');
        const userIdInput = document.getElementById('sbUserId');
        const productSel = document.getElementById('sbProduct');
        const amountInput = document.getElementById('sbAmount');
        const sbRawSignStr = document.getElementById('sbRawSignStr');
        const sbSignMD5 = document.getElementById('sbSignMD5');
        const sbSendBtn = document.getElementById('sbSendBtn');
        if (!appKeySel || !productSel) return;
        const appKey = appKeySel.value;
        const appSecret = secretInput?.value || '';
        const userId = userIdInput?.value || '';
        const productId = productSel.value || '';
        const amount = (parseFloat(amountInput?.value) || 0).toFixed(2);
        const timestamp = Date.now();
        const rawString = `appKey=${appKey}&userId=${userId}&productId=${productId}&amount=${amount}&timestamp=${timestamp}&appSecret=${appSecret}`;
        const signature = md5(rawString);
        if (sbRawSignStr) sbRawSignStr.textContent = rawString;
        if (sbSignMD5) sbSignMD5.textContent = signature;
        if (sbSendBtn) { sbSendBtn.dataset.timestamp = timestamp; sbSendBtn.dataset.signature = signature; }
    }

    document.getElementById('sbAppKey')?.addEventListener('change', updateSandboxSecret);
    ['sbUserId', 'sbAmount'].forEach(id => document.getElementById(id)?.addEventListener('input', updateSandboxSignature));
    document.getElementById('sbProduct')?.addEventListener('change', function () {
        const opt = this.selectedOptions[0];
        if (opt?.dataset.value) { document.getElementById('sbAmount').value = parseFloat(opt.dataset.value).toFixed(2); }
        updateSandboxSignature();
    });

    const sandboxForm = document.getElementById('sandboxForm');
    const consoleBody = document.getElementById('consoleBody');
    const sbStatusText = document.getElementById('sbStatusText');
    if (sandboxForm) {
        sandboxForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const appKey = document.getElementById('sbAppKey').value;
            const userId = document.getElementById('sbUserId').value;
            const productId = document.getElementById('sbProduct').value;
            const amount = parseFloat(document.getElementById('sbAmount').value);
            const sbSendBtn = document.getElementById('sbSendBtn');
            const timestamp = parseInt(sbSendBtn.dataset.timestamp);
            const sign = document.getElementById('sbSignMD5').textContent;
            sbStatusText.textContent = 'SENDING...';
            sbStatusText.style.color = 'var(--color-accent)';
            const requestBody = { appKey, userId, productId, amount, timestamp, sign };
            consoleBody.innerHTML = `<span style="color:var(--text-secondary)">>> [HTTP POST REQUEST]</span>
<span style="color:var(--color-primary)">POST http://localhost:8080/api/recharge HTTP/1.1</span>
<span style="color:var(--text-muted)">Content-Type: application/json</span>

<span style="color:#38bdf8">${JSON.stringify(requestBody, null, 4)}</span>
<span style="color:var(--text-secondary)">-----------------------------------------</span>`;
            fetch('/api/recharge', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(requestBody) })
                .then(r => { const s = r.status; sbStatusText.textContent = s === 200 ? 'SUCCESS' : 'ERROR'; sbStatusText.style.color = s === 200 ? 'var(--color-success)' : 'var(--color-error)'; return r.json().then(d => ({ status: s, data: d })); })
                .then(res => {
                    const color = res.status === 200 ? 'var(--color-success)' : 'var(--color-error)';
                    consoleBody.innerHTML += `\n<span style="color:var(--text-secondary)"><<< [HTTP RESPONSE]</span>
<span style="color:${color}">HTTP/1.1 ${res.status}</span>

<span style="color:${color}">${JSON.stringify(res.data, null, 4)}</span>`;
                    setTimeout(updateSandboxSignature, 1500);
                }).catch(() => {
                    sbStatusText.textContent = 'FAIL'; sbStatusText.style.color = 'var(--color-error)';
                    consoleBody.innerHTML += `\n<span style="color:var(--color-error)">[通信链路异常] 无法连接充值网关服务。</span>`;
                });
        });
    }

    // ==========================================
    // 模态框系统
    // ==========================================
    let _modalConfirmCb = null;

    function setModal(title, bodyHtml, confirmText, confirmCb) {
        document.getElementById('modalTitle').textContent = title;
        document.getElementById('modalBody').innerHTML = bodyHtml;
        document.getElementById('modalConfirmBtn').textContent = confirmText;
        _modalConfirmCb = confirmCb;
        document.getElementById('modalOverlay').style.display = 'flex';
        requestAnimationFrame(() => document.getElementById('modalBox').style.transform = 'scale(1)');
    }

    window.modalConfirmAction = function () { if (_modalConfirmCb) _modalConfirmCb(); };

    window.closeModal = function (e) {
        if (e && e.target !== document.getElementById('modalOverlay')) return;
        document.getElementById('modalOverlay').style.display = 'none';
        _modalConfirmCb = null;
    };

    let _confirmCb = null;
    function showConfirm(message, cb, confirmText = '确认删除') {
        document.getElementById('confirmMessage').innerHTML = message;
        document.getElementById('confirmActionBtn').textContent = confirmText;
        _confirmCb = cb;
        const overlay = document.getElementById('confirmOverlay');
        overlay.style.display = 'flex';
        document.getElementById('confirmActionBtn').onclick = function () { if (_confirmCb) _confirmCb(); closeConfirm(); };
    }

    window.closeConfirm = function (e) {
        if (e && e.target !== document.getElementById('confirmOverlay')) return;
        document.getElementById('confirmOverlay').style.display = 'none';
        _confirmCb = null;
    };

    // ==========================================
    // 初始化
    // ==========================================
    function initConsole() {
        loadProductCatalogForSandbox();
        loadDashboardStats();
    }
}
