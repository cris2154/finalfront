// Main JavaScript for Academia Triunfadores Frontend (Desacoplado del Backend API)

const API_BASE_URL = (
  (window.APP_CONFIG && window.APP_CONFIG.API_URL) ||
  'http://localhost:3000'
).replace(/\/+$/, '');

const AUTH_TOKEN_KEY = 'academia_auth_token';
const AUTH_USER_KEY = 'academia_auth_user';

async function apiFetch(endpoint, options = {}) {
  const token = sessionStorage.getItem(AUTH_TOKEN_KEY);
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  return { response, data };
}

document.addEventListener('DOMContentLoaded', () => {
  // 1. Slider Setup (if slider exists on current page)
  const slides = document.querySelectorAll('.slide');
  const prevBtn = document.querySelector('.slider-btn.prev');
  const nextBtn = document.querySelector('.slider-btn.next');

  if (slides.length > 0) {
    let currentSlide = 0;
    let slideInterval;

    const showSlide = (index) => {
      slides.forEach((s) => s.classList.remove('active'));
      currentSlide = (index + slides.length) % slides.length;
      slides[currentSlide].classList.add('active');
    };

    const nextSlide = () => showSlide(currentSlide + 1);
    const prevSlide = () => showSlide(currentSlide - 1);

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        nextSlide();
        resetAutoSlide();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        prevSlide();
        resetAutoSlide();
      });
    }

    const startAutoSlide = () => {
      slideInterval = setInterval(nextSlide, 5000);
    };

    const resetAutoSlide = () => {
      clearInterval(slideInterval);
      startAutoSlide();
    };

    startAutoSlide();
  }

  // 2. Contact Form Handler (POST /api/contactos)
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    const alertBox = document.getElementById('contact-alert');
    const submitBtn = contactForm.querySelector('button[type="submit"]');

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const nombres = document.getElementById('nombres').value.trim();
      const direccion = document.getElementById('direccion').value.trim();
      const correo = document.getElementById('correo').value.trim();
      const comentarios = document.getElementById('comentarios').value.trim();

      if (!nombres || !correo) {
        showAlert(alertBox, 'Por favor completa al menos Nombre y Correo.', 'error');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.innerText = 'Enviando...';

      try {
        const { response, data } = await apiFetch('/api/contactos', {
          method: 'POST',
          body: JSON.stringify({ nombres, direccion, correo, comentarios }),
        });

        if (response.ok && data && data.success) {
          showAlert(alertBox, data.message || '¡Datos guardados exitosamente!', 'success');
          contactForm.reset();
        } else {
          showAlert(alertBox, (data && data.message) || 'Error al guardar los datos.', 'error');
        }
      } catch (err) {
        console.error('Error al enviar contacto:', err);
        showAlert(
          alertBox,
          'No se pudo conectar con el servidor Backend. Verifica API_URL.',
          'error'
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = 'Enviar';
      }
    });
  }

  // 3. Login Form Handler (POST /api/auth/login)
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    const alertBox = document.getElementById('login-alert');
    const submitBtn = loginForm.querySelector('button[type="submit"]');

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const usuario = document.getElementById('usuario').value.trim();
      const password = document.getElementById('password').value.trim();

      if (!usuario || !password) {
        showAlert(alertBox, 'Ingresa usuario y contraseña.', 'error');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.innerText = 'Ingresando...';

      try {
        const { response, data } = await apiFetch('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ usuario, password }),
        });

        if (response.ok && data && data.success) {
          if (data.token) {
            sessionStorage.setItem(AUTH_TOKEN_KEY, data.token);
          }
          if (data.user) {
            sessionStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.user));
          }
          showAlert(alertBox, `${data.message} Redirigiendo al panel...`, 'success');
          setTimeout(() => {
            window.location.href = '/admin.html';
          }, 800);
        } else {
          showAlert(alertBox, (data && data.message) || 'Credenciales incorrectas.', 'error');
        }
      } catch (err) {
        console.error('Error al iniciar sesión:', err, 'API_BASE_URL =', API_BASE_URL);
        showAlert(
          alertBox,
          `Error de comunicación con el servidor Backend (${API_BASE_URL}). Verifica API_URL y CORS_ORIGIN.`,
          'error'
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = 'INGRESAR';
      }
    });
  }

  // 4. Admin CRUD Dashboard Handler (Contactos + Usuarios)
  const contactsTableBody = document.getElementById('contacts-tbody');
  const usersTableBody = document.getElementById('users-tbody');
  if (contactsTableBody && usersTableBody) {
    initAdminCrud();
  }

  // 5. Gallery Lightbox Zoom on Click
  const lightbox = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  if (lightbox && lightboxImg) {
    document.querySelectorAll('.gallery-card img').forEach((img) => {
      const card = img.closest('.gallery-card');
      card.addEventListener('click', () => {
        lightboxImg.src = img.src;
        if (lightboxCaption) {
          lightboxCaption.innerText = img.alt || 'Galería Academia Triunfadores';
        }
        lightbox.classList.add('show');
      });
    });

    const closeLightbox = () => {
      lightbox.classList.remove('show');
    };

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('lightbox-content')) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('show')) {
        closeLightbox();
      }
    });
  }

  // ======================== HELPERS ======================== //

  function showAlert(element, message, type) {
    if (!element) return;
    element.className = `alert alert-${type} show`;
    element.innerText = message;
    element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function setupDialogClosedByFallback() {
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => {
          pressedOutside = outside(e, dialog);
        });
        dialog.addEventListener('pointerup', (e) => {
          if (pressedOutside && outside(e, dialog)) dialog.close();
        });
      }
    }
  }

  // ======================== ADMIN CRUD ======================== //

  function initAdminCrud() {
    setupDialogClosedByFallback();

    const alertBox = document.getElementById('admin-alert');
    const apiStatusPill = document.getElementById('api-status-pill');
    const sessionBadge = document.getElementById('session-user-badge');
    const logoutBtn = document.getElementById('logout-btn');

    const countContactosEl = document.getElementById('count-contactos');
    const countUsuariosEl = document.getElementById('count-usuarios');

    const searchContactos = document.getElementById('search-contactos');
    const searchUsuarios = document.getElementById('search-usuarios');

    const contactoDialog = document.getElementById('contacto-dialog');
    const contactoForm = document.getElementById('contacto-modal-form');
    const contactoDialogTitle = document.getElementById('contacto-dialog-title');
    const contactoModalAlert = document.getElementById('contacto-modal-alert');

    const usuarioDialog = document.getElementById('usuario-dialog');
    const usuarioForm = document.getElementById('usuario-modal-form');
    const usuarioDialogTitle = document.getElementById('usuario-dialog-title');
    const usuarioModalAlert = document.getElementById('usuario-modal-alert');
    const usuarioPasswordInput = document.getElementById('modal-u-password');
    const usuarioPasswordLabel = document.getElementById('modal-u-password-label');
    const usuarioPasswordHint = document.getElementById('modal-u-password-hint');

    function hideAlert(element) {
      if (!element) return;
      element.className = 'alert';
      element.innerText = '';
    }

    const confirmDialog = document.getElementById('confirm-dialog');
    const confirmMessage = document.getElementById('confirm-dialog-message');

    let contactosCache = [];
    let usuariosCache = [];
    let pendingDeleteAction = null;

    // Close dialog buttons
    document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.closeDialog);
        if (target && target.open) target.close();
      });
    });

    // Confirmation dialog close handler (always resets returnValue)
    confirmDialog.addEventListener('close', async () => {
      const choice = confirmDialog.returnValue;
      confirmDialog.returnValue = '';
      const action = pendingDeleteAction;
      pendingDeleteAction = null;
      if (choice === 'confirm' && typeof action === 'function') {
        await action();
      }
    });

    function openConfirmDialog(message, onConfirm) {
      confirmMessage.innerText = message;
      pendingDeleteAction = onConfirm;
      confirmDialog.returnValue = '';
      confirmDialog.showModal();
    }

    // Accessible Tabs (supports focusgroup + roving tabindex fallback + beforematch)
    const tablist = document.querySelector('.admin-tablist');
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((tab) =>
      document.querySelector(`[role="tabpanel"][aria-labelledby="${tab.id}"]`)
    );
    const hasFocusGroup = Object.hasOwn(HTMLElement.prototype, 'focusGroup');

    function selectTab(selectedTab, shouldFocus = false) {
      tabs.forEach((tab, index) => {
        const isSelected = tab === selectedTab;
        tab.setAttribute('aria-selected', String(isSelected));
        tab.toggleAttribute('focusgroupstart', isSelected);
        if (!hasFocusGroup) {
          tab.tabIndex = isSelected ? 0 : -1;
        }
        const panel = panels[index];
        if (panel) {
          if (isSelected) {
            panel.hidden = false;
          } else {
            panel.hidden = 'until-found';
          }
        }
      });
      selectedTab.scrollIntoView({
        block: 'nearest',
        inline: 'nearest',
        container: 'nearest',
      });
      if (shouldFocus) selectedTab.focus();
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => selectTab(tab));
    });

    // Sync selection if browser find-in-page reveals a hidden=until-found panel
    panels.forEach((panel, index) => {
      if (!panel) return;
      panel.addEventListener('beforematch', () => {
        selectTab(tabs[index]);
      });
    });

    // Roving tabindex keyboard fallback when native focusgroup is unsupported
    if (!hasFocusGroup) {
      tablist.addEventListener('keydown', (e) => {
        const currentIndex = tabs.indexOf(document.activeElement);
        if (currentIndex === -1) return;
        let nextIndex = null;
        if (e.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
        if (e.key === 'ArrowLeft')
          nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') nextIndex = 0;
        if (e.key === 'End') nextIndex = tabs.length - 1;
        if (nextIndex !== null) {
          e.preventDefault();
          selectTab(tabs[nextIndex], true);
        }
      });
    }

    // Session & Logout
    async function checkSession() {
      try {
        const { response, data } = await apiFetch('/api/auth/session');
        if (response.ok && data && data.loggedIn && data.user) {
          sessionBadge.innerText = `Sesión: ${data.user.usuario}`;
          sessionBadge.hidden = false;
          logoutBtn.innerText = 'Cerrar Sesión';
        } else {
          sessionBadge.hidden = true;
          logoutBtn.innerText = 'Iniciar Sesión';
        }
      } catch {
        sessionBadge.hidden = true;
      }
    }

    logoutBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      try {
        await apiFetch('/api/auth/logout', { method: 'POST' });
      } catch {
        // Ignore network errors on logout
      }
      sessionStorage.removeItem(AUTH_TOKEN_KEY);
      sessionStorage.removeItem(AUTH_USER_KEY);
      window.location.href = '/login.html';
    });

    // Backend health status pill
    apiStatusPill.title = `Backend API: ${API_BASE_URL}`;
    async function checkBackendHealth() {
      try {
        const { response, data } = await apiFetch('/api/health');
        if (response.ok && data && data.status === 'OK') {
          apiStatusPill.innerText = 'API y MySQL Conectados';
          apiStatusPill.className = 'admin-status is-ok';
        } else {
          apiStatusPill.innerText = 'API sin conexión a MySQL';
          apiStatusPill.className = 'admin-status is-error';
        }
      } catch {
        apiStatusPill.innerText = `Backend no disponible (${API_BASE_URL})`;
        apiStatusPill.className = 'admin-status is-error';
      }
    }

    // ---- CRUD CONTACTOS ----

    async function loadContactos(search = '') {
      try {
        const qs = search ? `?search=${encodeURIComponent(search)}` : '';
        const { response, data } = await apiFetch(`/api/contactos${qs}`);
        if (!response.ok || !data || !data.success) {
          throw new Error((data && data.message) || 'Error al cargar contactos');
        }
        contactosCache = data.data || [];
        countContactosEl.innerText = String(contactosCache.length);
        renderContactos(contactosCache);
      } catch (err) {
        contactsTableBody.innerHTML = `
          <tr>
            <td colspan="7" class="empty-cell">${escapeHtml(err.message)}</td>
          </tr>
        `;
      }
    }

    function renderContactos(items) {
      if (items.length === 0) {
        contactsTableBody.innerHTML = `
          <tr>
            <td colspan="7" class="empty-cell">No hay contactos registrados.</td>
          </tr>
        `;
        return;
      }

      contactsTableBody.innerHTML = items
        .map(
          (c) => `
          <tr>
            <th scope="row">#${c.id}</th>
            <td>${escapeHtml(c.nombres)}</td>
            <td>${escapeHtml(c.direccion || '-')}</td>
            <td><a href="mailto:${escapeHtml(c.correo)}">${escapeHtml(c.correo)}</a></td>
            <td>${escapeHtml(c.comentarios || '-')}</td>
            <td>${new Date(c.creado_en).toLocaleString()}</td>
            <td>
              <div class="action-group">
                <button type="button" class="btn-sm btn-edit" data-edit-contacto="${c.id}">Editar</button>
                <button type="button" class="btn-sm btn-delete" data-delete-contacto="${c.id}">Eliminar</button>
              </div>
            </td>
          </tr>
        `
        )
        .join('');
    }

    function openContactoModal(contacto = null) {
      contactoForm.reset();
      hideAlert(contactoModalAlert);
      if (contacto) {
        contactoDialogTitle.innerText = `Editar Contacto #${contacto.id}`;
        document.getElementById('modal-c-id').value = String(contacto.id);
        document.getElementById('modal-c-nombres').value = contacto.nombres || '';
        document.getElementById('modal-c-correo').value = contacto.correo || '';
        document.getElementById('modal-c-direccion').value = contacto.direccion || '';
        document.getElementById('modal-c-comentarios').value = contacto.comentarios || '';
      } else {
        contactoDialogTitle.innerText = 'Nuevo Contacto';
        document.getElementById('modal-c-id').value = '';
      }
      contactoDialog.showModal();
    }

    document.getElementById('new-contacto-btn').addEventListener('click', () => {
      openContactoModal(null);
    });

    document.getElementById('refresh-contactos-btn').addEventListener('click', () => {
      loadContactos(searchContactos.value.trim());
    });

    let contactosSearchTimer;
    searchContactos.addEventListener('input', () => {
      clearTimeout(contactosSearchTimer);
      contactosSearchTimer = setTimeout(() => {
        loadContactos(searchContactos.value.trim());
      }, 250);
    });

    contactsTableBody.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-contacto]');
      if (editBtn) {
        const id = Number(editBtn.dataset.editContacto);
        const found = contactosCache.find((item) => item.id === id);
        if (found) openContactoModal(found);
        return;
      }

      const deleteBtn = e.target.closest('[data-delete-contacto]');
      if (deleteBtn) {
        const id = Number(deleteBtn.dataset.deleteContacto);
        const found = contactosCache.find((item) => item.id === id);
        const label = found ? `"${found.nombres}" (#${id})` : `#${id}`;
        openConfirmDialog(`¿Eliminar el contacto ${label}? Esta acción no se puede deshacer.`, async () => {
          try {
            const { response, data } = await apiFetch(`/api/contactos/${id}`, {
              method: 'DELETE',
            });
            if (response.ok && data && data.success) {
              showAlert(alertBox, data.message || 'Contacto eliminado.', 'success');
              await loadContactos(searchContactos.value.trim());
            } else {
              showAlert(alertBox, (data && data.message) || 'No se pudo eliminar.', 'error');
            }
          } catch {
            showAlert(alertBox, 'Error de conexión al eliminar contacto.', 'error');
          }
        });
      }
    });

    contactoForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('modal-c-id').value.trim();
      const payload = {
        nombres: document.getElementById('modal-c-nombres').value.trim(),
        correo: document.getElementById('modal-c-correo').value.trim(),
        direccion: document.getElementById('modal-c-direccion').value.trim(),
        comentarios: document.getElementById('modal-c-comentarios').value.trim(),
      };
      const submitBtn = document.getElementById('contacto-modal-submit');
      submitBtn.disabled = true;
      submitBtn.innerText = 'Guardando...';

      try {
        const isEdit = Boolean(id);
        const { response, data } = await apiFetch(
          isEdit ? `/api/contactos/${id}` : '/api/contactos',
          {
            method: isEdit ? 'PUT' : 'POST',
            body: JSON.stringify(payload),
          }
        );

        if (response.ok && data && data.success) {
          contactoDialog.close();
          showAlert(
            alertBox,
            data.message || (isEdit ? 'Contacto actualizado.' : 'Contacto creado.'),
            'success'
          );
          await loadContactos(searchContactos.value.trim());
        } else {
          showAlert(
            contactoModalAlert,
            (data && data.message) || 'Error al guardar contacto.',
            'error'
          );
        }
      } catch {
        showAlert(
          contactoModalAlert,
          'Error de conexión al guardar contacto.',
          'error'
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = 'Guardar';
      }
    });

    // ---- CRUD USUARIOS ----

    async function loadUsuarios(search = '') {
      try {
        const qs = search ? `?search=${encodeURIComponent(search)}` : '';
        const { response, data } = await apiFetch(`/api/usuarios${qs}`);
        if (!response.ok || !data || !data.success) {
          throw new Error((data && data.message) || 'Error al cargar usuarios');
        }
        usuariosCache = data.data || [];
        countUsuariosEl.innerText = String(usuariosCache.length);
        renderUsuarios(usuariosCache);
      } catch (err) {
        usersTableBody.innerHTML = `
          <tr>
            <td colspan="4" class="empty-cell">${escapeHtml(err.message)}</td>
          </tr>
        `;
      }
    }

    function renderUsuarios(items) {
      if (items.length === 0) {
        usersTableBody.innerHTML = `
          <tr>
            <td colspan="4" class="empty-cell">No hay usuarios registrados.</td>
          </tr>
        `;
        return;
      }

      usersTableBody.innerHTML = items
        .map(
          (u) => `
          <tr>
            <th scope="row">#${u.id}</th>
            <td>${escapeHtml(u.usuario)}</td>
            <td>${new Date(u.creado_en).toLocaleString()}</td>
            <td>
              <div class="action-group">
                <button type="button" class="btn-sm btn-edit" data-edit-usuario="${u.id}">Editar</button>
                <button type="button" class="btn-sm btn-delete" data-delete-usuario="${u.id}">Eliminar</button>
              </div>
            </td>
          </tr>
        `
        )
        .join('');
    }

    function openUsuarioModal(user = null) {
      usuarioForm.reset();
      hideAlert(usuarioModalAlert);
      if (user) {
        usuarioDialogTitle.innerText = `Editar Usuario #${user.id}`;
        document.getElementById('modal-u-id').value = String(user.id);
        document.getElementById('modal-u-usuario').value = user.usuario || '';
        usuarioPasswordInput.required = false;
        usuarioPasswordLabel.innerText = 'Nueva Contraseña (opcional)';
        usuarioPasswordHint.hidden = false;
      } else {
        usuarioDialogTitle.innerText = 'Nuevo Usuario';
        document.getElementById('modal-u-id').value = '';
        usuarioPasswordInput.required = true;
        usuarioPasswordLabel.innerText = 'Contraseña *';
        usuarioPasswordHint.hidden = true;
      }
      usuarioDialog.showModal();
    }

    document.getElementById('new-usuario-btn').addEventListener('click', () => {
      openUsuarioModal(null);
    });

    document.getElementById('refresh-usuarios-btn').addEventListener('click', () => {
      loadUsuarios(searchUsuarios.value.trim());
    });

    let usuariosSearchTimer;
    searchUsuarios.addEventListener('input', () => {
      clearTimeout(usuariosSearchTimer);
      usuariosSearchTimer = setTimeout(() => {
        loadUsuarios(searchUsuarios.value.trim());
      }, 250);
    });

    usersTableBody.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-usuario]');
      if (editBtn) {
        const id = Number(editBtn.dataset.editUsuario);
        const found = usuariosCache.find((item) => item.id === id);
        if (found) openUsuarioModal(found);
        return;
      }

      const deleteBtn = e.target.closest('[data-delete-usuario]');
      if (deleteBtn) {
        const id = Number(deleteBtn.dataset.deleteUsuario);
        const found = usuariosCache.find((item) => item.id === id);
        const label = found ? `"${found.usuario}" (#${id})` : `#${id}`;
        openConfirmDialog(`¿Eliminar el usuario ${label}? Esta acción no se puede deshacer.`, async () => {
          try {
            const { response, data } = await apiFetch(`/api/usuarios/${id}`, {
              method: 'DELETE',
            });
            if (response.ok && data && data.success) {
              showAlert(alertBox, data.message || 'Usuario eliminado.', 'success');
              await loadUsuarios(searchUsuarios.value.trim());
            } else {
              showAlert(alertBox, (data && data.message) || 'No se pudo eliminar.', 'error');
            }
          } catch {
            showAlert(alertBox, 'Error de conexión al eliminar usuario.', 'error');
          }
        });
      }
    });

    usuarioForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('modal-u-id').value.trim();
      const usuario = document.getElementById('modal-u-usuario').value.trim();
      const password = usuarioPasswordInput.value.trim();
      const payload = password ? { usuario, password } : { usuario };

      const submitBtn = document.getElementById('usuario-modal-submit');
      submitBtn.disabled = true;
      submitBtn.innerText = 'Guardando...';

      try {
        const isEdit = Boolean(id);
        const { response, data } = await apiFetch(
          isEdit ? `/api/usuarios/${id}` : '/api/usuarios',
          {
            method: isEdit ? 'PUT' : 'POST',
            body: JSON.stringify(payload),
          }
        );

        if (response.ok && data && data.success) {
          usuarioDialog.close();
          showAlert(
            alertBox,
            data.message || (isEdit ? 'Usuario actualizado.' : 'Usuario creado.'),
            'success'
          );
          await loadUsuarios(searchUsuarios.value.trim());
        } else {
          showAlert(
            usuarioModalAlert,
            (data && data.message) || 'Error al guardar usuario.',
            'error'
          );
        }
      } catch {
        showAlert(
          usuarioModalAlert,
          'Error de conexión al guardar usuario.',
          'error'
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = 'Guardar';
      }
    });

    // Initial load
    checkSession();
    checkBackendHealth();
    loadContactos();
    loadUsuarios();
  }
});
