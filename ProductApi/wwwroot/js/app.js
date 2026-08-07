document.addEventListener('DOMContentLoaded', () => {
    // API Configuration
    const API_BASE = '/api';

    // State Variables
    let currentUser = null;
    let jwtToken = localStorage.getItem('jwt_token') || null;
    let username = localStorage.getItem('jwt_username') || null;

    // DOM Elements
    const btnLoginModal = document.getElementById('btnLoginModal');
    const btnLogout = document.getElementById('btnLogout');
    const userInfo = document.getElementById('userInfo');
    const lblUsername = document.getElementById('lblUsername');
    const guestNotice = document.getElementById('guestNotice');
    
    const searchFilterForm = document.getElementById('searchFilterForm');
    const searchName = document.getElementById('searchName');
    const minPrice = document.getElementById('minPrice');
    const maxPrice = document.getElementById('maxPrice');
    const btnResetFilter = document.getElementById('btnResetFilter');

    const productGrid = document.getElementById('productGrid');
    const productCount = document.getElementById('productCount');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const emptyState = document.getElementById('emptyState');
    
    const btnOpenAddModal = document.getElementById('btnOpenAddModal');
    const productForm = document.getElementById('productForm');
    const productIdInput = document.getElementById('productId');
    const prodNameInput = document.getElementById('prodName');
    const prodPriceInput = document.getElementById('prodPrice');
    const prodDescInput = document.getElementById('prodDesc');
    const productModalTitle = document.getElementById('productModalTitle');

    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    // Bootstrap Modal & Toast Instances
    const authModal = new bootstrap.Modal(document.getElementById('authModal'));
    const productModal = new bootstrap.Modal(document.getElementById('productModal'));
    const toastEl = document.getElementById('liveToast');
    const liveToast = new bootstrap.Toast(toastEl);
    const toastMessage = document.getElementById('toastMessage');
    const toastIcon = document.getElementById('toastIcon');

    // Initialize Auth UI
    updateAuthUI();

    // Load Initial Products
    fetchProducts();

    // Event Listeners
    searchFilterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        fetchProducts();
    });

    btnResetFilter.addEventListener('click', () => {
        searchName.value = '';
        minPrice.value = '';
        maxPrice.value = '';
        fetchProducts();
    });

    btnLoginModal.addEventListener('click', () => {
        document.getElementById('loginForm').reset();
        document.getElementById('registerForm').reset();
    });

    btnLogout.addEventListener('click', logout);

    btnOpenAddModal.addEventListener('click', () => {
        if (!jwtToken) {
            showToast('Please login first to add a product.', 'warning');
            authModal.show();
            return;
        }
        openProductModal();
    });

    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);
    productForm.addEventListener('submit', handleSaveProduct);

    // Auth Functions
    function updateAuthUI() {
        if (jwtToken && username) {
            userInfo.classList.remove('d-none');
            lblUsername.textContent = username;
            btnLoginModal.classList.add('d-none');
            btnLogout.classList.remove('d-none');
            guestNotice.classList.add('d-none');
        } else {
            userInfo.classList.add('d-none');
            btnLoginModal.classList.remove('d-none');
            btnLogout.classList.add('d-none');
            guestNotice.classList.remove('d-none');
        }
    }

    async function handleLogin(e) {
        e.preventDefault();
        const usernameOrEmail = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;

        try {
            const res = await fetch(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ usernameOrEmail, password })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Login failed. Invalid credentials.');
            }

            jwtToken = data.token;
            username = data.username;
            localStorage.setItem('jwt_token', jwtToken);
            localStorage.setItem('jwt_username', username);

            updateAuthUI();
            authModal.hide();
            showToast(`Welcome back, ${username}! Login successful.`, 'success');
            fetchProducts();
        } catch (err) {
            showToast(err.message, 'danger');
        }
    }

    async function handleRegister(e) {
        e.preventDefault();
        const regUsername = document.getElementById('regUsername').value.trim();
        const regEmail = document.getElementById('regEmail').value.trim();
        const regPassword = document.getElementById('regPassword').value;

        try {
            const res = await fetch(`${API_BASE}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: regUsername, email: regEmail, password: regPassword })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Registration failed.');
            }

            jwtToken = data.token;
            username = data.username;
            localStorage.setItem('jwt_token', jwtToken);
            localStorage.setItem('jwt_username', username);

            updateAuthUI();
            authModal.hide();
            showToast(`Account created successfully! Logged in as ${username}.`, 'success');
            fetchProducts();
        } catch (err) {
            showToast(err.message, 'danger');
        }
    }

    function logout() {
        jwtToken = null;
        username = null;
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('jwt_username');
        updateAuthUI();
        showToast('Logged out successfully.', 'info');
        fetchProducts();
    }

    // Product Functions
    async function fetchProducts() {
        loadingSpinner.classList.remove('d-none');
        productGrid.innerHTML = '';
        emptyState.classList.add('d-none');

        const nameVal = searchName.value.trim();
        const minVal = minPrice.value;
        const maxVal = maxPrice.value;

        const params = new URLSearchParams();
        if (nameVal) params.append('name', nameVal);
        if (minVal) params.append('minPrice', minVal);
        if (maxVal) params.append('maxPrice', maxVal);

        try {
            const res = await fetch(`${API_BASE}/products?${params.toString()}`);
            if (!res.ok) throw new Error('Failed to fetch products.');

            const products = await res.json();
            loadingSpinner.classList.add('d-none');
            productCount.textContent = products.length;

            if (products.length === 0) {
                emptyState.classList.remove('d-none');
                return;
            }

            renderProducts(products);
        } catch (err) {
            loadingSpinner.classList.add('d-none');
            showToast(err.message, 'danger');
        }
    }

    function renderProducts(products) {
        productGrid.innerHTML = products.map(p => {
            const dateStr = new Date(p.createdAt).toLocaleDateString('en-US', {
                year: 'numeric', month: 'short', day: 'numeric'
            });

            return `
                <div class="col-md-6 col-lg-4">
                    <div class="card product-card h-100 p-3">
                        <div class="card-body d-flex flex-column justify-content-between">
                            <div>
                                <div class="d-flex justify-content-between align-items-start mb-2">
                                    <h5 class="card-title fw-bold text-dark mb-0">${escapeHtml(p.name)}</h5>
                                    <span class="price-tag">$${p.price.toFixed(2)}</span>
                                </div>
                                <p class="card-text text-muted mb-3">${escapeHtml(p.description || 'No description provided.')}</p>
                            </div>
                            
                            <div>
                                <hr class="my-3 text-muted opacity-25">
                                <div class="d-flex justify-content-between align-items-center">
                                    <small class="text-muted"><i class="fa-regular fa-clock me-1"></i>${dateStr}</small>
                                    ${jwtToken ? `
                                        <div class="btn-group btn-group-sm">
                                            <button class="btn btn-outline-primary rounded-2 btn-edit" data-id="${p.id}" data-name="${escapeHtml(p.name)}" data-price="${p.price}" data-desc="${escapeHtml(p.description || '')}">
                                                <i class="fa-solid fa-pen-to-square me-1"></i>Edit
                                            </button>
                                            <button class="btn btn-outline-danger rounded-2 btn-delete me-0 ms-1" data-id="${p.id}">
                                                <i class="fa-solid fa-trash me-1"></i>Delete
                                            </button>
                                        </div>
                                    ` : `
                                        <span class="badge bg-light text-secondary border">Read-Only</span>
                                    `}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Attach edit/delete action listeners
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const target = e.currentTarget;
                openProductModal({
                    id: target.getAttribute('data-id'),
                    name: target.getAttribute('data-name'),
                    price: target.getAttribute('data-price'),
                    description: target.getAttribute('data-desc')
                });
            });
        });

        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                deleteProduct(id);
            });
        });
    }

    function openProductModal(prod = null) {
        if (prod) {
            productModalTitle.textContent = 'Edit Product';
            productIdInput.value = prod.id;
            prodNameInput.value = prod.name;
            prodPriceInput.value = prod.price;
            prodDescInput.value = prod.description;
        } else {
            productModalTitle.textContent = 'Add New Product';
            productIdInput.value = '0';
            productForm.reset();
        }
        productModal.show();
    }

    async function handleSaveProduct(e) {
        e.preventDefault();
        if (!jwtToken) {
            showToast('Authorization required.', 'danger');
            return;
        }

        const id = parseInt(productIdInput.value, 10);
        const name = prodNameInput.value.trim();
        const price = parseFloat(prodPriceInput.value);
        const description = prodDescInput.value.trim();

        const isUpdate = id > 0;
        const url = isUpdate ? `${API_BASE}/products/${id}` : `${API_BASE}/products`;
        const method = isUpdate ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${jwtToken}`
                },
                body: JSON.stringify({ name, price, description })
            });

            const data = await res.json();

            if (!res.ok) {
                if (data.errors) {
                    const errMsgs = Object.values(data.errors).flat().join(' ');
                    throw new Error(errMsgs);
                }
                throw new Error(data.message || 'Failed to save product.');
            }

            productModal.hide();
            showToast(isUpdate ? 'Product updated successfully.' : 'Product created successfully.', 'success');
            fetchProducts();
        } catch (err) {
            showToast(err.message, 'danger');
        }
    }

    async function deleteProduct(id) {
        if (!confirm('Are you sure you want to delete this product?')) return;

        try {
            const res = await fetch(`${API_BASE}/products/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${jwtToken}`
                }
            });

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.message || 'Failed to delete product.');
            }

            showToast('Product deleted successfully.', 'success');
            fetchProducts();
        } catch (err) {
            showToast(err.message, 'danger');
        }
    }

    // Helper Toast Notification
    function showToast(message, type = 'info') {
        toastMessage.textContent = message;
        toastEl.className = `toast align-items-center text-white border-0 shadow-lg rounded-3 bg-${type === 'danger' ? 'danger' : type === 'success' ? 'success' : type === 'warning' ? 'warning text-dark' : 'primary'}`;
        toastIcon.className = `fa-solid ${type === 'danger' ? 'fa-triangle-exclamation' : type === 'success' ? 'fa-circle-check' : 'fa-circle-info'} fs-5 me-2`;
        liveToast.show();
    }

    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>"']/g, (m) => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
        })[m]);
    }
});
