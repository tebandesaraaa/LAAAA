// --- SISTEMA DE GESTIÓN DEL ESTADO (CARRITO) ---
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// --- SELECTORES DEL DOM ---
const themeToggle = document.getElementById('theme-toggle');
const cartToggle = document.getElementById('cart-toggle');
const cartClose = document.getElementById('cart-close');
const cartPanel = document.getElementById('cartPanel');
const cartOverlay = document.getElementById('cartOverlay');
const menuToggle = document.getElementById('menu-toggle');
const navMenu = document.getElementById('navMenu');
const cartItemsContainer = document.getElementById('cartItemsContainer');
const cartTotalValue = document.getElementById('cartTotalValue');
const cartCountBadges = document.querySelectorAll('.cart-count');
const btnCheckoutStart = document.getElementById('btn-checkout-start');

// Modales y Checkout
const checkoutModalOverlay = document.getElementById('checkoutModalOverlay');
const checkoutClose = document.getElementById('checkout-close');
const whatsappOrderForm = document.getElementById('whatsappOrderForm');

// --- MODO OSCURO ---
if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    if (themeToggle) themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        let currentTheme = document.documentElement.getAttribute('data-theme');

        if (currentTheme === 'dark') {
            document.documentElement.removeAttribute('data-theme');
            themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
            localStorage.setItem('theme', 'light');
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
            localStorage.setItem('theme', 'dark');
        }
    });
}

// --- MENÚ RESPONSIVE ---
if (menuToggle) {
    menuToggle.addEventListener('click', () => {
        if (navMenu) navMenu.classList.toggle('active');
        const isMenuOpen = navMenu && navMenu.classList.contains('active');
        menuToggle.innerHTML = isMenuOpen
            ? '<i class="fas fa-times"></i>'
            : '<i class="fas fa-bars"></i>';
    });
}

// Cerrar menú móvil al hacer clic en enlaces
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        if (navMenu) navMenu.classList.remove('active');
        if (menuToggle) menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
    });
});

// --- APERTURA/CIERRE PANEL CARRITO ---
const toggleCartPanel = (show) => {
    if (!cartPanel || !cartOverlay) return;
    if (show) {
        cartPanel.classList.add('open');
        cartOverlay.style.display = 'block';
    } else {
        cartPanel.classList.remove('open');
        cartOverlay.style.display = 'none';
    }
};

if (cartToggle) {
    cartToggle.addEventListener('click', () => toggleCartPanel(true));
}

if (cartClose) {
    cartClose.addEventListener('click', () => toggleCartPanel(false));
}

if (cartOverlay) {
    cartOverlay.addEventListener('click', () => toggleCartPanel(false));
}

// --- SISTEMA DEL CARRITO DE COMPRAS LÓGICA ---
const updateCartDOM = () => {
    if (!cartItemsContainer || !cartTotalValue || !btnCheckoutStart) return;
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-message">Tu carrito está esperando por detalles hermosos.</p>';
        cartTotalValue.innerText = '$0';
        cartCountBadges.forEach(b => b.innerText = '0');
        btnCheckoutStart.disabled = true;
        return;
    }

    let total = 0;
    let totalItems = 0;

    cart.forEach(item => {
        total += item.price * item.qty;
        totalItems += item.qty;

        const itemRow = document.createElement('div');
        itemRow.classList.add('cart-item');
        itemRow.innerHTML = `
            <img src="${item.img}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>${item.talla ? 'Talla: ' + item.talla : ''}</p>
                <p>$${(item.price * item.qty).toLocaleString()}</p>
                <div class="cart-item-qty">
                    <button class="qty-btn dec-btn" data-id="${item.id}">-</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn inc-btn" data-id="${item.id}">+</button>
                </div>
            </div>
            <button class="cart-item-remove" data-id="${item.id}"><i class="fas fa-trash-alt"></i></button>
        `;
        cartItemsContainer.appendChild(itemRow);
    });

    cartTotalValue.innerText = `$${total.toLocaleString()}`;
    cartCountBadges.forEach(b => b.innerText = totalItems);
    btnCheckoutStart.disabled = false;

    localStorage.setItem('cart', JSON.stringify(cart));
};

const addToCart = (id, name, price, img, talla) => {
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ id, name, price: Number(price), img, talla, qty: 1 });
    }

    updateCartDOM();
    toggleCartPanel(true);
};

// Escuchador de clics en tarjetas de productos de manera delegada
document.body.addEventListener('click', (e) => {
    const targetButton = e.target.closest('.btn-add-cart');
    if (targetButton) {
        const id = targetButton.getAttribute('data-id');
        const name = targetButton.getAttribute('data-name');
        const price = targetButton.getAttribute('data-price');
        const img = targetButton.getAttribute('data-img');

        const card = targetButton.closest('.product-card');
        const talla = card ? card.querySelector('.product-size')?.value || '' : '';

        addToCart(id, name, price, img, talla);
    }

    // Lógica interna botones cantidades dentro del panel
    if (e.target.classList.contains('inc-btn')) {
        const id = e.target.getAttribute('data-id');
        const item = cart.find(i => i.id === id);
        if (item) {
            item.qty += 1;
            updateCartDOM();
        }
    }
    if (e.target.classList.contains('dec-btn')) {
        const id = e.target.getAttribute('data-id');
        const item = cart.find(i => i.id === id);
        if (item) {
            if (item.qty > 1) {
                item.qty -= 1;
            } else {
                cart = cart.filter(i => i.id !== id);
            }
            updateCartDOM();
        }
    }
    // Botón eliminar fila completa
    if (e.target.closest('.cart-item-remove')) {
        const id = e.target.closest('.cart-item-remove').getAttribute('data-id');
        cart = cart.filter(i => i.id !== id);
        updateCartDOM();
    }
});

// Inicializar vista del carrito al cargar
updateCartDOM();

// --- FLUJO DE PEDIDO FINAL POR WHATSAPP ---
if (btnCheckoutStart) {
    btnCheckoutStart.addEventListener('click', () => {
        toggleCartPanel(false);
        if (checkoutModalOverlay) checkoutModalOverlay.style.display = 'flex';
    });
}

if (checkoutClose) {
    checkoutClose.addEventListener('click', () => {
        if (checkoutModalOverlay) checkoutModalOverlay.style.display = 'none';
    });
}

if (whatsappOrderForm) {
    whatsappOrderForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('order-name').value;
        const phone = document.getElementById('order-phone').value;
        const city = document.getElementById('order-city').value;
        const neighborhood = document.getElementById('order-neighborhood').value;
        const address = document.getElementById('order-address').value;
        const method = document.getElementById('order-method').value;
        const obs = document.getElementById('order-obs').value || 'Ninguna';

        const chkGiftPackaging = document.getElementById('chk-gift-packaging');
        let regaloTexto = "No"; 
        if (chkGiftPackaging && chkGiftPackaging.checked) {
            regaloTexto = "¡SÍ, POR FAVOR! 🎁💕";
        }

        let productDetailsText = '';
        let grandTotal = 0;

        cart.forEach(item => {
            if (!item.name || !item.price) return;
            const subtotal = item.price * item.qty;
            grandTotal += subtotal;
            productDetailsText += `• ${item.name} ${item.talla ? '('+item.talla+')' : ''} x${item.qty} - $${Number(item.price).toLocaleString()} c/u (Subtotal: $${subtotal.toLocaleString()})\n`;
        });


        const whatsappMessage = 
`🧸 NUEVO PEDIDO - LA COSITERÍA

*Datos del cliente:*
👤 Nombre: ${name}
📞 Teléfono: ${phone}
📍 Ciudad: ${city}
🏡 Dirección: ${address}
🏙️ Barrio: ${neighborhood}
🚚 Método de entrega: ${method}
🎁 ¿Empaque de regalo?: ${regaloTexto}


*Productos solicitados:*
${productDetailsText}
*Total del pedido:* $${grandTotal.toLocaleString()}
*Observaciones:* ${obs}

_Hola, deseo realizar este pedido. Por favor envíame el QR para efectuar el pago._`;

        const storePhoneNumber = "573235237551"; 
        const cleanMessageURL = encodeURIComponent(whatsappMessage);
        const fullURL = `https://wa.me/${storePhoneNumber}?text=${cleanMessageURL}`;

        window.open(fullURL, '_blank');
        if (checkoutModalOverlay) checkoutModalOverlay.style.display = 'none';
        cart = [];
        updateCartDOM();
    });
}

// --- ACORDEÓN (FAQ) ---
const accordionHeaders = document.querySelectorAll('.accordion-header');
accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
        const content = header.nextElementSibling;
        const icon = header.querySelector('i');
        
        if (content && content.style.maxHeight) {
            content.style.maxHeight = null;
            if (icon) icon.style.transform = 'rotate(0deg)';
        } else if (content) {
            document.querySelectorAll('.accordion-content').forEach(c => c.style.maxHeight = null);
            document.querySelectorAll('.accordion-header i').forEach(i => i.style.transform = 'rotate(0deg)');
            
            content.style.maxHeight = content.scrollHeight + "px";
            if (icon) icon.style.transform = 'rotate(180deg)';
        }
    });
});

// --- LIGHTBOX INTERFAZ GALERÍA ---
const lightbox = document.getElementById('globalLightbox');
const lightboxImg = document.getElementById('lightboxImg');
const closeBtn = document.querySelector('.lightbox-close');

document.querySelectorAll('.product-card').forEach(card => {
    // Busca la imagen grande dentro de ESTA tarjeta
    const mainImg = card.querySelector('.main-product-img, .product-img-container img');
    // Busca las miniaturas dentro de ESTA tarjeta
    const thumbs = card.querySelectorAll('.thumb-img');

    if (mainImg && thumbs.length > 0) {
        thumbs.forEach(thumb => {
            // Cambia la imagen de inmediato al pasar el mouse (mouseenter)
            thumb.addEventListener('mouseenter', function() {
                mainImg.src = this.src;
                
                // Quita el borde rosa activo a las otras miniaturas de esta tarjeta
                thumbs.forEach(t => t.classList.remove('active'));
                // Se lo pone a la miniatura actual
                this.classList.add('active');
            });
        });
    }
});

if (closeBtn) {
    closeBtn.addEventListener('click', () => {
        if (lightbox) lightbox.style.display = 'none';
    });
}

if (lightbox) {
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            lightbox.style.display = 'none';
        }
    });
}

// --- CARRUSEL AUTOMÁTICO DE TESTIMONIOS ---
const track = document.getElementById('carouselTrack');
let index = 0;

if (track) {
    setInterval(() => {
        const cards = document.querySelectorAll('.testimonial-card');
        if (cards.length === 0) return;
        index++;
        if (index >= cards.length) {
            index = 0;
        }
        track.style.transform = `translateX(-${index * 100}%)`;
    }, 5000);
}

// --- ANIMACIÓN ENTRADA SCROLL REVEAL ---
const revealElements = document.querySelectorAll('.scroll-reveal');
if (revealElements.length > 0) {
    const checkReveal = () => {
        const triggerBottom = window.innerHeight * 0.85;
        revealElements.forEach(el => {
            const elTop = el.getBoundingClientRect().top;
            if (elTop < triggerBottom) {
                el.classList.add('appeared');
            }
        });
    };
    window.addEventListener('scroll', checkReveal);
    window.addEventListener('load', checkReveal);
}

// --- FORMULARIO DE CONTACTO DIRECTO ---
const directContactForm = document.getElementById('directContactForm');
if (directContactForm) {
    directContactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        alert('¡Muchas gracias por escribirnos! 💕');
        e.target.reset();
    });
}

// --- SISTEMA INTERACTIVO DE MINIATURAS Y FILTROS PROTEGIDO POR PÁGINA ---
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Manejo de Miniaturas
    const productCards = document.querySelectorAll('.product-card');
    if (productCards.length > 0) {
        productCards.forEach(card => {
            const mainImg = card.querySelector('.main-product-img');
            const thumbs = card.querySelectorAll('.thumb-img');
            
            thumbs.forEach(thumb => {
                const updateImage = () => {
                    thumbs.forEach(t => t.classList.remove('active'));
                    thumb.classList.add('active');
                    if (mainImg) mainImg.src = thumb.src;
                };
                thumb.addEventListener('click', updateImage);
                thumb.addEventListener('mouseenter', updateImage);
            });
        });
    }

    // 2. Sistema de Filtros
    const filterBtns = document.querySelectorAll('.filter-btn');
    const catalogProducts = document.querySelectorAll('.catalog-item');

    if (filterBtns.length > 0 && catalogProducts.length > 0) {
        const urlParams = new URLSearchParams(window.location.search);
        const categoriaSolicitada = urlParams.get('cat');

        const aplicarFiltroDirecto = (categoria) => {
            if (!categoria) return;

            filterBtns.forEach(btn => {
                if (btn.getAttribute('data-filter') === categoria) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });

            catalogProducts.forEach(item => {
                if (categoria === 'all' || item.getAttribute('data-category') === categoria) {
                    item.style.display = 'flex';
                    item.style.animation = 'fadeIn 0.4s ease-out forwards';
                } else {
                    item.style.display = 'none';
                }
            });
        };

        if (categoriaSolicitada) {
            aplicarFiltroDirecto(categoriaSolicitada);
        }

        filterBtns.forEach(button => {
            button.addEventListener('click', () => {
                const filterValue = button.getAttribute('data-filter');
                aplicarFiltroDirecto(filterValue);
            });
        });
    }
});


// --- LÓGICA DE LA VITRINA INTERACTIVA DE PELUCHES ---
document.addEventListener("DOMContentLoaded", () => {
    const vitrinaCards = document.querySelectorAll('.vitrina-card');

    if (vitrinaCards.length > 0) {
        vitrinaCards.forEach(card => {
            // Cuando el mouse entra a una tira, le quita el activo a las demás y se lo queda ella
            card.addEventListener('mouseenter', () => {
                vitrinaCards.forEach(c => c.classList.remove('active'));
                card.classList.add('active');
            });
        });
    }
});


window.addEventListener('scroll', () => {
    const barra = document.getElementById("myBar");
    
    if (barra) {
        // Detecta cuánto ha bajado la pantalla
        const posicionActual = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop;
        
        // Calcula la altura total de la página restando lo que mide tu pantalla visible
        const alturaMaxima = document.documentElement.scrollHeight - window.innerHeight;
        
        if (alturaMaxima > 0) {
            const porcentaje = (posicionActual / alturaMaxima) * 100;
            barra.style.width = porcentaje + "%";
        } else {
            barra.style.width = "0%";
        }
    }
});
// Barra de progreso al hacer scroll
window.addEventListener("scroll", () => {
    const scrollTop = document.documentElement.scrollTop;
    const scrollHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;

    const progreso = (scrollTop / scrollHeight) * 100;

    const barra = document.getElementById("myBar");
    if (barra) {
        barra.style.width = progreso + "%";
    }
});

console.log("Script cargado completamente y protegido de errores null");

