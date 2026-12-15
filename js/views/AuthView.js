/**
 * AuthView.js
 * ------------------------------------------------------------------
 * Tampilan halaman Login READMATE (AuthView extends BaseView).
 */
(function (global) {
    'use strict';

    const ReadMate = (global.ReadMate = global.ReadMate || {});
    const BaseView = ReadMate.Views.BaseView;

    class LoginView extends BaseView {
        getTitle() {
            return 'Login READMATE';
        }

        render() {
            return `
            <main class="auth-layout">
                <div class="card auth-card">
                    <div class="row g-0">
                        <div class="col-lg-6 auth-panel-left d-flex flex-column justify-content-center">
                            <div class="brand">
                                <img src="assets/images/readmate-logo.svg" alt="READMATE" width="56">
                                <span>READMATE</span>
                            </div>
                            <h2>Your Reading Journey, Your Achievement.</h2>
                            <p>Kelola perpustakaan digital Anda dengan katalog buku, mission membaca, poin, badge, dan statistik aktivitas membaca yang terukur.</p>
                            <div class="feature-pills">
                                <span>Katalog Buku</span>
                                <span>Reading Mission</span>
                                <span>Badge &amp; Poin</span>
                            </div>
                        </div>
                        <div class="col-lg-6 auth-panel-right">
                            <div class="login-title">Masuk</div>
                            <p class="login-subtitle">Masuk untuk melanjutkan perjalanan membaca Anda.</p>

                            <div id="loginErrorAlert" class="alert alert-danger py-2 small d-none" role="alert"></div>

                            <form id="loginForm">
                                <div class="mb-3">
                                    <label for="username" class="form-label">Nama pengguna</label>
                                    <input type="text" class="form-control" id="username" name="username" placeholder="Masukkan username" required>
                                </div>
                                <div class="mb-3">
                                    <label for="password" class="form-label">Kata sandi</label>
                                    <div class="input-group">
                                        <input type="password" class="form-control" id="password" name="password" placeholder="Masukkan password" required>
                                        <button type="button" class="btn btn-outline-secondary" id="togglePassword" aria-label="Tampilkan password">
                                            <i class="bi bi-eye-slash"></i>
                                        </button>
                                    </div>
                                </div>
                                <button type="submit" class="btn btn-primary w-100">Masuk</button>
                            </form>

                            <div class="mt-4 small text-muted border-top pt-3">
                                <div class="mb-2">Akun demo (klik untuk isi otomatis):</div>
                                <div class="d-flex flex-wrap gap-2">
                                    <button type="button" class="btn btn-sm btn-outline-secondary demo-fill-btn" data-user="admin" data-pass="admin123">
                                        Admin: <strong>admin</strong> / <strong>admin123</strong>
                                    </button>
                                    <button type="button" class="btn btn-sm btn-outline-secondary demo-fill-btn" data-user="member1" data-pass="member123">
                                        Anggota: <strong>member1</strong> / <strong>member123</strong>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>`;
        }

        bindEvents(container) {
            const toggleBtn = container.querySelector('#togglePassword');
            const passwordInput = container.querySelector('#password');
            if (toggleBtn && passwordInput) {
                toggleBtn.addEventListener('click', () => {
                    const show = passwordInput.type === 'password';
                    passwordInput.type = show ? 'text' : 'password';
                    toggleBtn.innerHTML = show ? '<i class="bi bi-eye"></i>' : '<i class="bi bi-eye-slash"></i>';
                });
            }

            container.querySelectorAll('.demo-fill-btn').forEach((btn) => {
                btn.addEventListener('click', () => {
                    container.querySelector('#username').value = btn.dataset.user;
                    container.querySelector('#password').value = btn.dataset.pass;
                });
            });

            const form = container.querySelector('#loginForm');
            const errBox = container.querySelector('#loginErrorAlert');
            if (form) {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    errBox.classList.add('d-none');
                    try {
                        const user = this.service.login(
                            form.username.value,
                            form.password.value
                        );
                        this.showToast(`Selamat datang, ${user.nama}!`, 'success');
                        this.app.navigate('dashboard');
                    } catch (err) {
                        errBox.textContent = err.message;
                        errBox.classList.remove('d-none');
                    }
                });
            }
        }
    }

    ReadMate.Views.LoginView = LoginView;
})(window);
