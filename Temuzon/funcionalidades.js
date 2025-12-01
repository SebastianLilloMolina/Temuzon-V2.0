document.addEventListener('DOMContentLoaded', () => {
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
    let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    let usuarioActual = JSON.parse(localStorage.getItem('usuarioActual'));

    const gridDestacados = document.getElementById('grid-destacados');
    const trackCarrusel = document.querySelector('.track');
    const gridNuevos = document.getElementById('grid-nuevos');
    const gridSugeridos = document.getElementById('grid-sugeridos');
    const cartCountEl = document.getElementById('cartCount');
    const searchInput = document.getElementById('searchInput');
    const formBusqueda = document.getElementById('form-busqueda');
    const themeToggle = document.getElementById('themeToggle');
    const navUser = document.querySelector('a[href="login.html"]');

    if (usuarioActual && navUser) {
        navUser.textContent = `👤 ${usuarioActual.nombre.split(' ')[0]}`;
        navUser.href = 'perfil.html';
    }

    function crearTarjeta(prod, esSlim = false) {
        const esFavorito = wishlist.some(item => item.id === prod.id);
        return `
        <article class="card ${esSlim ? 'slim' : ''}">
            <div class="thumb">
                <img src="${prod.imagen}" alt="${prod.nombre}" loading="lazy">
            </div>
            <div class="card-content">
                ${!esSlim ? `<span class="category">${prod.categoria}</span>` : ''}
                <h3 class="title">${prod.nombre}</h3>
                <div class="price">$${prod.precio.toLocaleString('es-CL')}</div>
            </div>
            <div class="${esSlim ? '' : 'card-actions'}">
                <button class="btn btn-primary btn-add" style="width:100%" onclick="agregarAlCarrito(${prod.id})">
                    Agregar
                </button>
                ${!esSlim ? `<button class="btn btn-ghost btn-icon" onclick="toggleWishlist(${prod.id})">${esFavorito ? '❤️' : '🤍'}</button>` : ''}
            </div>
        </article>
        `;
    }

    function renderizarSecciones() {
        if (typeof productosDB === 'undefined') return;

        if (gridDestacados) {
            gridDestacados.innerHTML = productosDB
                .filter(p => p.seccion === 'destacado')
                .map(p => crearTarjeta(p))
                .join('');
        }

        if (trackCarrusel) {
            trackCarrusel.innerHTML = productosDB
                .filter(p => p.seccion === 'top')
                .map(p => crearTarjeta(p, true))
                .join('');
        }

        if (gridNuevos) {
            gridNuevos.innerHTML = productosDB
                .filter(p => p.seccion === 'nuevo')
                .map(p => crearTarjeta(p))
                .join('');
        }

        if (gridSugeridos) {
            gridSugeridos.innerHTML = productosDB
                .filter(p => p.seccion === 'sugerido')
                .map(p => crearTarjeta(p, true))
                .join('');
        }
    }

    renderizarSecciones();

    const carrusel = document.querySelector('[data-carousel]');
    if (carrusel) {
        const track = carrusel.querySelector('.track');
        const btnPrev = carrusel.querySelector('[data-prev]');
        const btnNext = carrusel.querySelector('[data-next]');
        let scrollAmount = 0;

        btnNext.addEventListener('click', () => {
            track.scrollBy({ left: 300, behavior: 'smooth' });
        });

        btnPrev.addEventListener('click', () => {
            track.scrollBy({ left: -300, behavior: 'smooth' });
        });
    }

    if (formBusqueda) {
        formBusqueda.addEventListener('submit', (e) => {
            e.preventDefault();
            const val = document.getElementById('q').value;
            window.location.href = `index.html?buscar=${val}`;
        });
    }

    const params = new URLSearchParams(window.location.search);
    const busquedaURL = params.get('buscar');
    
    if (busquedaURL && gridDestacados) {
        const query = busquedaURL.toLowerCase();
        const resultados = productosDB.filter(p => p.nombre.toLowerCase().includes(query) || p.categoria.includes(query));
        
        document.querySelector('.hero').style.display = 'none';
        document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
        
        const sectionResultados = document.createElement('section');
        sectionResultados.className = 'section wrap';
        sectionResultados.innerHTML = `<h2 class="section-title">Resultados para: "${busquedaURL}"</h2><div class="grid">${resultados.map(p => crearTarjeta(p)).join('')}</div>`;
        
        if(resultados.length === 0) sectionResultados.innerHTML += '<p>No se encontraron productos.</p>';
        
        document.querySelector('main').prepend(sectionResultados);
    }

    window.agregarAlCarrito = (id) => {
        const prod = productosDB.find(p => p.id === id);
        const existe = carrito.find(p => p.id === id);
        if (existe) {
            existe.cantidad++;
            showToast(`Más unidades de: ${prod.nombre}`, 'info');
        } else {
            carrito.push({ ...prod, cantidad: 1 });
            showToast(`Agregado: ${prod.nombre}`, 'success');
        }
        localStorage.setItem('carrito', JSON.stringify(carrito));
        actualizarContador();
    };

    window.toggleWishlist = (id) => {
        const idx = wishlist.findIndex(p => p.id === id);
        if (idx >= 0) {
            wishlist.splice(idx, 1);
            showToast('Eliminado de favoritos');
        } else {
            wishlist.push(productosDB.find(p => p.id === id));
            showToast('Agregado a favoritos');
        }
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
        renderizarSecciones(); 
    };

    function actualizarContador() {
        const total = carrito.reduce((acc, item) => acc + item.cantidad, 0);
        if (cartCountEl) {
            cartCountEl.textContent = total;
            cartCountEl.classList.remove('pop');
            void cartCountEl.offsetWidth;
            cartCountEl.classList.add('pop');
        }
    }
    actualizarContador();

    function showToast(msg, tipo = 'success') {
        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        const t = document.createElement('div');
        t.className = `toast ${tipo}`;
        t.innerText = msg;
        container.appendChild(t);
        setTimeout(() => t.remove(), 3000);
    }
    window.showToast = showToast;

    const formLogin = document.getElementById('login-form');
    if (formLogin) {
        formLogin.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const pass = document.getElementById('password').value;
            const usuarios = JSON.parse(localStorage.getItem('usuariosRegistrados')) || [];
            
            const user = usuarios.find(u => u.email === email && u.password === pass);
            
            if (user) {
                localStorage.setItem('usuarioActual', JSON.stringify(user));
                showToast('Bienvenido ' + user.nombre);
                setTimeout(() => window.location.href = 'index.html', 1500);
            } else {
                showToast('Credenciales incorrectas', 'error');
            }
        });
    }

    const formRegister = document.getElementById('form-register');
    if (formRegister) {
        formRegister.addEventListener('submit', (e) => {
            e.preventDefault();
            const nombre = document.getElementById('name').value;
            const email = document.getElementById('email-reg').value;
            const pass = document.getElementById('password-reg').value;
            
            const usuarios = JSON.parse(localStorage.getItem('usuariosRegistrados')) || [];
            if (usuarios.find(u => u.email === email)) {
                showToast('El correo ya está registrado', 'error');
                return;
            }
            
            usuarios.push({ nombre, email, password: pass });
            localStorage.setItem('usuariosRegistrados', JSON.stringify(usuarios));
            showToast('Cuenta creada. Inicia sesión.');
            setTimeout(() => window.location.href = 'login.html', 1500);
        });
    }

    const formProfile = document.getElementById('form-profile');
    if (formProfile && usuarioActual) {
        document.getElementById('name').value = usuarioActual.nombre;
        document.getElementById('email').value = usuarioActual.email;
        document.getElementById('phone').value = usuarioActual.telefono || '';
        document.getElementById('address').value = usuarioActual.direccion || '';

        formProfile.addEventListener('submit', (e) => {
            e.preventDefault();
            usuarioActual.nombre = document.getElementById('name').value;
            usuarioActual.telefono = document.getElementById('phone').value;
            usuarioActual.direccion = document.getElementById('address').value;
            
            localStorage.setItem('usuarioActual', JSON.stringify(usuarioActual));
            
            const usuarios = JSON.parse(localStorage.getItem('usuariosRegistrados')) || [];
            const idx = usuarios.findIndex(u => u.email === usuarioActual.email);
            if(idx >= 0) {
                usuarios[idx] = usuarioActual;
                localStorage.setItem('usuariosRegistrados', JSON.stringify(usuarios));
            }
            showToast('Perfil actualizado');
        });

        document.getElementById('cancelBtn').addEventListener('click', () => {
            localStorage.removeItem('usuarioActual');
            window.location.href = 'index.html';
        });
    }

    const currentTheme = localStorage.getItem('theme');
    if (currentTheme) document.documentElement.setAttribute('data-theme', currentTheme);
});