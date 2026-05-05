// API Base URL
const API_BASE = 'http://localhost:3000/api';

// Hiển thị thông báo
function showMessage(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    alertDiv.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 5000;';
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => alertDiv.remove(), 3000);
}

// Kiểm tra user đã đăng nhập
async function checkAuth() {
    try {
        const response = await fetch(`${API_BASE}/auth/me`, {
            credentials: 'include'
        });
        if (response.ok) {
            return await response.json();
        }
        return null;
    } catch (err) {
        console.error('Auth check error:', err);
        return null;
    }
}

// Lấy user đã đăng nhập
async function getCurrentUser() {
    const result = await checkAuth();
    return result?.user || null;
}

// Cập nhật navbar dựa trên trạng thái đăng nhập
async function updateNavbar() {
    const user = await getCurrentUser();
    const authLinks = document.getElementById('auth-links');
    
    if (!authLinks) return;
    
    if (user) {
        authLinks.innerHTML = `
            <li><a href="/tours">Tours</a></li>
            <li><a href="/booking">Đặt Tour</a></li>
            <li><a href="/history">Lịch Sử</a></li>
            ${user.role === 'admin' ? '<li><a href="/admin">Admin</a></li>' : ''}
            <li><a href="#" onclick="logout(); return false;">Đăng Xuất (${user.name})</a></li>
        `;
    } else {
        authLinks.innerHTML = `
            <li><a href="/tours">Tours</a></li>
            <li><a href="/login">Đăng Nhập</a></li>
            <li><a href="/register">Đăng Ký</a></li>
        `;
    }
}

// Đăng xuất
async function logout() {
    try {
        const response = await fetch(`${API_BASE}/auth/logout`, {
            credentials: 'include'
        });
        if (response.ok) {
            window.location.href = '/';
        }
    } catch (err) {
        showMessage('Lỗi đăng xuất', 'danger');
    }
}

// Lấy danh sách tours
async function fetchTours() {
    try {
        const response = await fetch(`${API_BASE}/tours`, {
            credentials: 'include'
        });
        return await response.json();
    } catch (err) {
        console.error('Error fetching tours:', err);
        return [];
    }
}

// Lấy chi tiết tour
async function fetchTourDetail(id) {
    try {
        const response = await fetch(`${API_BASE}/tours/${id}`, {
            credentials: 'include'
        });
        return await response.json();
    } catch (err) {
        console.error('Error fetching tour:', err);
        return null;
    }
}

// Tạo booking
async function createBooking(tourId, guests, bookingDate) {
    try {
        const response = await fetch(`${API_BASE}/bookings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
                tour_id: tourId,
                guests: parseInt(guests),
                booking_date: bookingDate
            })
        });
        
        if (response.ok) {
            const result = await response.json();
            showMessage('Đặt tour thành công!', 'success');
            return result.booking;
        } else {
            const error = await response.json();
            showMessage(error.error || 'Lỗi đặt tour', 'danger');
            return null;
        }
    } catch (err) {
        showMessage('Lỗi: ' + err.message, 'danger');
        return null;
    }
}

// Lấy lịch sử booking
async function fetchBookingHistory() {
    try {
        const response = await fetch(`${API_BASE}/bookings/my-bookings`, {
            credentials: 'include'
        });
        if (response.ok) {
            return await response.json();
        }
        return [];
    } catch (err) {
        console.error('Error fetching bookings:', err);
        return [];
    }
}

// Hủy booking
async function cancelBooking(bookingId) {
    try {
        const response = await fetch(`${API_BASE}/bookings/${bookingId}`, {
            method: 'DELETE',
            credentials: 'include'
        });
        
        if (response.ok) {
            showMessage('Hủy booking thành công', 'success');
            return true;
        } else {
            const error = await response.json();
            showMessage(error.error || 'Lỗi hủy booking', 'danger');
            return false;
        }
    } catch (err) {
        showMessage('Lỗi: ' + err.message, 'danger');
        return false;
    }
}

// Format tiền tệ
function formatCurrency(value) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(value);
}

// Format ngày
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('vi-VN');
}

// Khởi tạo
document.addEventListener('DOMContentLoaded', updateNavbar);
