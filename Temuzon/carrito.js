document.addEventListener('DOMContentLoaded', () => {
    const listaCarritoEl = document.getElementById('lista-carrito');
    const totalPrecioEl = document.getElementById('total-precio');
    const btnVaciar = document.getElementById('btn-vaciar');
    const btnPagar = document.getElementById('btn-pagar');
    const cartCountEl = document.getElementById('cartCount');
    const modal = document.getElementById('checkoutModal');
    const formCheckout = document.getElementById('checkoutForm');
    const btnCancelCheckout = document.getElementById('cancelCheckout');

    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];

    const formatoMoneda = new Intl.NumberFormat('es-CL', {
        style: 'currency',
        currency: 'CLP',
        minimumFractionDigits: 0
    });

    const notificar = (mensaje, tipo = 'success') => {
        if (window.showToast) window.showToast(mensaje, tipo);
        else alert(mensaje);
    };

    const guardarYRenderizar = () => {
        localStorage.setItem('carrito', JSON.stringify(carrito));
        renderizarCarrito();
    };

    const actualizarContadorHeader = () => {
        if (cartCountEl) {
            const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
            cartCountEl.textContent = totalItems;
            cartCountEl.classList.remove('pop');
            void cartCountEl.offsetWidth; 
            cartCountEl.classList.add('pop');
        }
    };

    const renderizarCarrito = () => {
        listaCarritoEl.innerHTML = '';

        if (carrito.length === 0) {
            listaCarritoEl.innerHTML = `
                <div style="text-align: center; padding: 40px; color: var(--text-muted);">
                    <p style="font-size: 1.2rem;">Tu carrito está vacío 🛒</p>
                    <a href="index.html" class="btn btn-primary">Ir a comprar</a>
                </div>
            `;
            totalPrecioEl.textContent = formatoMoneda.format(0);
            actualizarContadorHeader();
            return;
        }

        let granTotal = 0;

        carrito.forEach(producto => {
            const precio = producto.precio;
            const subtotal = precio * producto.cantidad;
            granTotal += subtotal;

            const itemDiv = document.createElement('div');
            itemDiv.className = 'card'; 
            itemDiv.style.flexDirection = 'row';
            itemDiv.style.alignItems = 'center';
            itemDiv.style.marginBottom = '15px';
            itemDiv.style.padding = '10px';
            itemDiv.style.gap = '15px';

            itemDiv.innerHTML = `
                <div style="width: 80px; height: 80px; flex-shrink: 0; background: #fff; border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                    <img src="${producto.imagen}" style="max-width: 100%; max-height: 100%; object-fit: contain;">
                </div>
                <div style="flex: 1;">
                    <h4 style="margin: 0 0 5px; font-size: 1rem;">${producto.nombre}</h4>
                    <span style="color: var(--text-muted); font-size: 0.9rem;">${formatoMoneda.format(precio)}</span>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <button class="btn btn-ghost btn-sm btn-cantidad" data-id="${producto.id}" data-action="restar">-</button>
                    <span style="font-weight: bold; width: 20px; text-align: center;">${producto.cantidad}</span>
                    <button class="btn btn-ghost btn-sm btn-cantidad" data-id="${producto.id}" data-action="sumar">+</button>
                </div>
                <div style="font-weight: 800; min-width: 80px; text-align: right;">${formatoMoneda.format(subtotal)}</div>
                <button class="btn btn-ghost btn-eliminar" data-id="${producto.id}" style="color: var(--danger);">✖</button>
            `;
            listaCarritoEl.appendChild(itemDiv);
        });

        totalPrecioEl.textContent = formatoMoneda.format(granTotal);
        actualizarContadorHeader();
    };

    listaCarritoEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const id = parseInt(btn.dataset.id);

        if (btn.classList.contains('btn-eliminar')) {
            carrito = carrito.filter(item => item.id !== id);
            notificar('Producto eliminado', 'info');
            guardarYRenderizar();
        }

        if (btn.classList.contains('btn-cantidad')) {
            const action = btn.dataset.action;
            const item = carrito.find(i => i.id === id);
            if (item) {
                if (action === 'sumar') item.cantidad++;
                if (action === 'restar') {
                    if (item.cantidad > 1) item.cantidad--;
                    else {
                        if (confirm('¿Eliminar producto?')) carrito = carrito.filter(i => i.id !== id);
                    }
                }
                guardarYRenderizar();
            }
        }
    });

    if (btnVaciar) {
        btnVaciar.addEventListener('click', () => {
            if (carrito.length > 0 && confirm('¿Vaciar carrito?')) {
                carrito = [];
                guardarYRenderizar();
            }
        });
    }

    if (btnPagar) {
        btnPagar.addEventListener('click', () => {
            if (carrito.length === 0) notificar('Carrito vacío', 'error');
            else modal.classList.add('open');
        });
    }

    if (btnCancelCheckout) {
        btnCancelCheckout.addEventListener('click', () => modal.classList.remove('open'));
    }

    if (formCheckout) {
        formCheckout.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = formCheckout.querySelector('button[type="submit"]');
            btn.textContent = 'Procesando...';
            btn.disabled = true;

            setTimeout(() => {
                carrito = [];
                guardarYRenderizar();
                modal.classList.remove('open');
                formCheckout.reset();
                btn.textContent = 'Pagar Ahora';
                btn.disabled = false;
                notificar('¡Compra exitosa! 🎉');
            }, 2000);
        });
    }

    renderizarCarrito();
});