/**
 * NexStore - Modern E-Commerce Frontend Logic
 * Uses jQuery for DOM manipulation and animations, LocalStorage for persistence.
 */

$(document).ready(function () {
    // --- State ---
    const STORAGE_KEY = 'nexstore_products';
    let products = [];
    
    // Default dummy product if empty (optional, for aesthetics)
    const seedData = [
        {
            id: generateId(),
            title: "Premium Wireless Headphones",
            type: "Electronics",
            serial: "S-5992B",
            price: 299.99,
            desc: "Experience pure sound with these noise-cancelling premium headphones. Features 40 hours of battery life and spatial audio support.",
            createdAt: Date.now()
        },
        {
            id: generateId(),
            title: "Minimalist Workspace Desk",
            type: "Hardware",
            serial: "F-102X",
            price: 450.00,
            desc: "A beautifully crafted wooden desk designed to elevate your home office setup. Pure minimalist design with hidden cable management.",
            createdAt: Date.now() - 1000
        }
    ];

    // --- Initialization ---
    init();

    function init() {
        loadData();
        renderProducts();
        setupEventListeners();
    }

    // --- Data Persistence ---
    function loadData() {
        const storedStr = localStorage.getItem(STORAGE_KEY);
        if (storedStr) {
            products = JSON.parse(storedStr);
        } else {
            // Seed initial data for a nicer first impression
            products = [...seedData];
            saveData();
        }
    }

    function saveData() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    }

    // --- Render Logic ---
    function renderProducts() {
        const $container = $('#productGridContainer');
        const $emptyState = $('#emptyState');
        
        $container.empty();
        
        // Apply filters & sorting
        const searchQuery = $('#searchInput').val().toLowerCase().trim();
        const typeFilter = $('#typeFilter').val();
        const sortFilter = $('#sortFilter').val();
        
        let filteredProducts = products.filter(p => {
            const matchesSearch = p.title.toLowerCase().includes(searchQuery) || 
                                  p.serial.toLowerCase().includes(searchQuery);
            const matchesType = typeFilter === 'all' || p.type.toLowerCase() === typeFilter.toLowerCase();
            return matchesSearch && matchesType;
        });
        
        // Sorting
        filteredProducts.sort((a, b) => {
            if (sortFilter === 'newest') return b.createdAt - a.createdAt;
            if (sortFilter === 'price-low') return parseFloat(a.price) - parseFloat(b.price);
            if (sortFilter === 'price-high') return parseFloat(b.price) - parseFloat(a.price);
            if (sortFilter === 'name-asc') return a.title.localeCompare(b.title);
            return 0;
        });

        if (filteredProducts.length === 0) {
            $container.hide();
            $emptyState.fadeIn(300);
        } else {
            $emptyState.hide();
            $container.show();
            
            // Render items
            filteredProducts.forEach((product, index) => {
                const cardHtml = createProductCard(product, index);
                $container.append(cardHtml);
            });
            
            // Staggered animation entry
            $('.product-card').each(function(i) {
                $(this).delay(i * 50).animate({ opacity: 1 }, {
                    step: function(now, fx) {
                        if (fx.prop === 'opacity') {
                            const y = 20 * (1 - now);
                            $(this).css('transform', `translateY(${y}px)`);
                        }
                    },
                    duration: 400,
                    easing: 'swing'
                });
            });
        }
    }

    function createProductCard(p, index) {
        // Aesthetic color mappings for badges
        const badgeColors = {
            'Electronics': 'bg-blue-50 text-blue-600 border-blue-200',
            'Clothing': 'bg-pink-50 text-pink-600 border-pink-200',
            'Software': 'bg-purple-50 text-purple-600 border-purple-200',
            'Hardware': 'bg-orange-50 text-orange-600 border-orange-200',
            'Services': 'bg-emerald-50 text-emerald-600 border-emerald-200',
            'default': 'bg-gray-50 text-gray-600 border-gray-200'
        };
        const bColor = badgeColors[p.type] || badgeColors['default'];
        
        // Map types to random elegant gradient patterns for placeholders
        const gradientStyles = [
            'from-indigo-400 to-purple-400 mix-blend-overlay',
            'from-blue-400 to-emerald-400 mix-blend-overlay',
            'from-rose-400 to-orange-300 mix-blend-overlay',
            'from-amber-300 to-red-400 mix-blend-overlay',
            'from-fuchsia-400 to-pink-400 mix-blend-overlay'
        ];
        // Deterministic gradient based on ID
        const gIndex = p.id.charCodeAt(0) % gradientStyles.length;
        const gradientClass = gradientStyles[gIndex];

        return `
            <div class="product-card glass-card rounded-2xl overflow-hidden group hover:-translate-y-1 hover:shadow-xl transition-all duration-300 flex flex-col h-full cursor-pointer relative" data-id="${p.id}">
                
                <!-- Image Header -->
                <div class="h-48 bg-gray-50 relative flex items-center justify-center overflow-hidden border-b border-gray-100/50">
                    <div class="absolute inset-0 bg-white group-hover:bg-gray-50 transition-colors"></div>
                    <div class="relative z-10 w-24 h-24 rounded-2xl bg-white shadow-sm flex items-center justify-center text-4xl text-gray-300 group-hover:scale-110 transition-transform duration-500">
                        <i class="fa-solid fa-image"></i>
                        <div class="absolute inset-0 rounded-2xl bg-gradient-to-tr ${gradientClass} opacity-60"></div>
                    </div>
                    
                    <!-- Quick actions (hover) -->
                    <div class="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 translate-y-2 group-hover:translate-y-0">
                        <button class="btn-quick-edit w-8 h-8 rounded-full bg-white/90 backdrop-blur shadow-sm text-gray-500 hover:text-brand-accent flex items-center justify-center transition-colors" data-id="${p.id}" title="Edit">
                            <i class="fa-solid fa-pen text-xs"></i>
                        </button>
                        <button class="btn-quick-delete w-8 h-8 rounded-full bg-white/90 backdrop-blur shadow-sm text-red-400 hover:text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors" data-id="${p.id}" title="Delete">
                            <i class="fa-solid fa-trash text-xs"></i>
                        </button>
                    </div>

                    <!-- Badge -->
                    <div class="absolute top-3 left-3 z-20">
                        <span class="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${bColor} border shadow-sm backdrop-blur-md">
                            ${p.type}
                        </span>
                    </div>
                </div>

                <!-- Content -->
                <div class="p-5 flex-1 flex flex-col justify-between bg-white/40">
                    <div>
                        <div class="flex justify-between items-start mb-2">
                            <h3 class="text-lg font-bold text-gray-800 leading-tight group-hover:text-brand-accent transition-colors pr-2">${escapeHtml(p.title)}</h3>
                            <span class="text-sm font-mono text-gray-400 mt-1 whitespace-nowrap"><i class="fa-solid fa-hashtag text-[10px]"></i> ${escapeHtml(p.serial)}</span>
                        </div>
                        <p class="text-sm text-gray-500 line-clamp-2 leading-relaxed mb-4">${escapeHtml(p.desc)}</p>
                    </div>
                    
                    <div class="flex items-center justify-between pt-4 border-t border-gray-100/50 mt-auto">
                        <div class="text-xl font-bold text-gray-900 group-hover:text-brand-accent transition-colors flex items-baseline gap-1">
                            <span class="text-sm font-medium text-gray-400">$</span>${parseFloat(p.price).toFixed(2)}
                        </div>
                        <button class="w-8 h-8 rounded-full bg-brand-50 text-brand-accent flex items-center justify-center group-hover:bg-brand-accent group-hover:text-white transition-all shadow-sm">
                            <i class="fa-solid fa-arrow-right -rotate-45 group-hover:rotate-0 transition-transform duration-300"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // --- Modal Logic ---
    function openModal(modalId) {
        const $modal = $(`#${modalId}`);
        const $backdrop = $modal.find('.modal-backdrop');
        const $content = $modal.find('.modal-content');

        $modal.removeClass('hidden').css('display', 'flex');
        
        // Trigger reflow
        $modal[0].offsetHeight;
        
        // Animate in
        $backdrop.removeClass('opacity-0').addClass('opacity-100');
        $content.removeClass('opacity-0 scale-95').addClass('opacity-100 scale-100');
        
        // Add body lock
        $('body').addClass('overflow-hidden');
    }

    function closeModal(modalId) {
        const $modal = $(`#${modalId}`);
        const $backdrop = $modal.find('.modal-backdrop');
        const $content = $modal.find('.modal-content');

        // Animate out
        $backdrop.removeClass('opacity-100').addClass('opacity-0');
        $content.removeClass('opacity-100 scale-100').addClass('opacity-0 scale-95');
        
        setTimeout(() => {
            $modal.addClass('hidden').css('display', '');
            $('body').removeClass('overflow-hidden');
            
            // Clear form if it was the product form
            if (modalId === 'productFormModal') {
                $('#productForm')[0].reset();
                $('#productId').val('');
                $('#modalTitle').text('Add New Product');
                $('#btnSaveText').text('Save Product');
            }
        }, 300); // Matches Tailwind transition duration
    }

    // --- Notification System ---
    function showNotification(message, type = 'success') {
        const icon = type === 'success' ? 'fa-check' : (type === 'error' ? 'fa-exclamation' : 'fa-info');
        const bgColor = type === 'success' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 
                        (type === 'error' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-blue-50 text-blue-600 border-blue-200');
        
        const toast = $(`
            <div class="toast-enter glass-card pointer-events-auto rounded-xl shadow-lg border p-4 flex items-center gap-3 min-w-[300px] ${bgColor}">
                <div class="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center shadow-sm">
                    <i class="fa-solid ${icon}"></i>
                </div>
                <p class="font-medium text-sm flex-1 text-gray-800">${message}</p>
                <button class="text-gray-400 hover:text-gray-800 transition-colors btn-close-toast">
                    <i class="fa-solid fa-times"></i>
                </button>
            </div>
        `);

        $('#notificationContainer').append(toast);

        // Auto remove
        const timer = setTimeout(() => {
            removeToast(toast);
        }, 4000);

        toast.find('.btn-close-toast').on('click', function() {
            clearTimeout(timer);
            removeToast(toast);
        });
    }

    function removeToast(toast) {
        toast.removeClass('toast-enter').addClass('toast-exit');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }

    // --- Helpers ---
    function generateId() {
        return Math.random().toString(36).substr(2, 9);
    }

    function generateSerial() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let result = '';
        for (let i = 0; i < 6; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return `SN-${result}`;
    }

    function escapeHtml(unsafe) {
        return (unsafe || '').toString()
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
    }

    // --- Event Listeners ---
    function setupEventListeners() {
        // --- Searching & Filtering ---
        $('#searchInput').on('input', function() {
            renderProducts();
        });

        $('#typeFilter, #sortFilter').on('change', function() {
            renderProducts();
        });

        // --- Modals Form interactions ---
        $('#btnAddNew, #btnEmptyAdd').on('click', function() {
            openModal('productFormModal');
            setTimeout(() => $('#productTitle').focus(), 100);
        });

        $('#btnCloseForm, #btnCancelForm').on('click', function() {
            closeModal('productFormModal');
        });

        // Close on backdrop click (for all modals)
        $('.modal-backdrop').on('click', function() {
            const modalId = $(this).closest('.fixed').attr('id');
            closeModal(modalId);
        });

        // Generate Random Serial
        $('#btnGenerateSerial').on('click', function() {
            $('#productSerial').val(generateSerial()).trigger('input'); 
            // trigger input so the floating label registers it
            $('#productSerial').focus();
        });

        // --- Form Submission (Add/Edit) ---
        $('#productForm').on('submit', function(e) {
            e.preventDefault();
            
            const id = $('#productId').val();
            const productData = {
                title: $('#productTitle').val().trim(),
                type: $('#productType').val(),
                serial: $('#productSerial').val().trim().toUpperCase(),
                price: parseFloat($('#productPrice').val()),
                desc: $('#productDesc').val().trim(),
            };

            if(id) {
                // Edit existing
                const index = products.findIndex(p => p.id === id);
                if(index !== -1) {
                    productData.id = id;
                    productData.createdAt = products[index].createdAt; // keep orig date
                    products[index] = productData;
                    showNotification('Product updated successfully.');
                }
            } else {
                // Add new
                productData.id = generateId();
                productData.createdAt = Date.now();
                products.unshift(productData); // Add to top
                showNotification('New product added successfully.');
            }

            saveData();
            renderProducts();
            closeModal('productFormModal');
        });

        // --- Interacting with Product Cards ---
        
        // Open Detail View
        $('#productGridContainer').on('click', '.product-card', function(e) {
            // Prevent if clicking quick actions
            if($(e.target).closest('button').length > 0) return;

            const id = $(this).data('id');
            const product = products.find(p => p.id === id);
            
            if(product) {
                // Populate Detail Modal
                $('#detailTitle').text(product.title);
                $('#detailDesc').text(product.desc);
                $('#detailPrice').text(parseFloat(product.price).toFixed(2));
                $('#detailBadge').text(product.type);
                $('#detailSerialText').text(product.serial);
                
                // Store ID for Edit/Delete buttons in detail view
                $('#btnDetailEdit').data('id', id);
                $('#btnDetailDelete').data('id', id);

                // Set Badge Color
                const badgeColors = {
                    'Electronics': 'bg-blue-100 text-blue-700 border-blue-200',
                    'Clothing': 'bg-pink-100 text-pink-700 border-pink-200',
                    'Software': 'bg-purple-100 text-purple-700 border-purple-200',
                    'Hardware': 'bg-orange-100 text-orange-700 border-orange-200',
                    'Services': 'bg-emerald-100 text-emerald-700 border-emerald-200',
                    'default': 'bg-gray-100 text-gray-700 border-gray-200'
                };
                $('#detailBadge')[0].className = `px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${badgeColors[product.type] || badgeColors['default']}`;

                openModal('productDetailModal');
            }
        });

        $('#btnCloseDetail').on('click', function() {
            closeModal('productDetailModal');
        });

        // --- Quick Edit (from grid & detail view) ---
        $(document).on('click', '.btn-quick-edit, #btnDetailEdit', function(e) {
            e.stopPropagation();
            const id = $(this).data('id');
            const product = products.find(p => p.id === id);
            
            if(product) {
                // Populate form
                $('#productId').val(product.id);
                $('#productTitle').val(product.title);
                $('#productType').val(product.type);
                $('#productSerial').val(product.serial);
                $('#productPrice').val(product.price);
                $('#productDesc').val(product.desc);

                $('#modalTitle').text('Edit Product');
                $('#btnSaveText').text('Update Product');

                // Close detail modal if open
                if (!$('#productDetailModal').hasClass('hidden')) {
                    closeModal('productDetailModal');
                    setTimeout(() => openModal('productFormModal'), 300);
                } else {
                    openModal('productFormModal');
                }
            }
        });

        // --- Delete Workflow ---
        let productToDelete = null;

        $(document).on('click', '.btn-quick-delete, #btnDetailDelete', function(e) {
            e.stopPropagation();
            productToDelete = $(this).data('id');
            
            // Close detail modal if it's open, then open delete confirm
            if (!$('#productDetailModal').hasClass('hidden')) {
                closeModal('productDetailModal');
                setTimeout(() => openModal('deleteModal'), 300);
            } else {
                openModal('deleteModal');
            }
        });

        $('#btnCancelDelete').on('click', function() {
            closeModal('deleteModal');
            productToDelete = null;
        });

        $('#btnConfirmDelete').on('click', function() {
            if(productToDelete) {
                products = products.filter(p => p.id !== productToDelete);
                saveData();
                renderProducts();
                closeModal('deleteModal');
                showNotification('Product deleted successfully.', 'error');
                productToDelete = null;
            }
        });
    }

});
