/**
 * CHEZ DALANDA CRM - Application de Gestion Boutique Cosmétiques
 * ============================================================
 * 
 * Une application web complète pour gérer une boutique de cosmétiques
 * avec gestion des produits, clients, ventes et marketing WhatsApp.
 * 
 * @author Développeur Full-Stack
 * @version 1.0.0
 */

const app = {
    // ============================================
    // STATE - Stockage des données
    // ============================================
    products: [],
    customers: [],
    sales: [],
    currentProductEditId: null,
    currentCustomerEditId: null,
    currentStockEditProductId: null,
    salesChartInstance: null,
    categoriesChartInstance: null,

    /**
     * Initialisation de l'application
     * Charge les données, configure les événements et affiche la page d'accueil
     */
    init() {
        this.loadDataFromStorage();
        this.setupEventListeners();
        this.updateDashboard();
        this.showPage('dashboard');
        this.displayCurrentDate();
        this.initializeDropdowns();
    },

    /**
     * Charge les données du localStorage ou initialise avec des données d'exemple
     */
    loadDataFromStorage() {
        const savedProducts = localStorage.getItem('dalanda_products');
        const savedCustomers = localStorage.getItem('dalanda_customers');
        const savedSales = localStorage.getItem('dalanda_sales');

        this.products = savedProducts ? JSON.parse(savedProducts) : [];
        this.customers = savedCustomers ? JSON.parse(savedCustomers) : [];
        this.sales = savedSales ? JSON.parse(savedSales) : [];

        // Initialiser avec des données d'exemple si vide
        if (this.products.length === 0) {
            this.products = this.getSampleProducts();
            this.saveProducts();
        }
        if (this.customers.length === 0) {
            this.customers = this.getSampleCustomers();
            this.saveCustomers();
        }
        if (this.sales.length === 0) {
            this.sales = this.getSampleSales();
            this.saveSales();
        }
    },

    /**
     * Données d'exemple pour les produits
     */
    getSampleProducts() {
        return [
            { id: 1, reference: 'SAV001', name: 'Savon Naturel Karité', category: 'Savons', price: 5000, stock: 15, minStock: 5, status: 'OK' },
            { id: 2, reference: 'SAV002', name: 'Savon Miel Citron', category: 'Savons', price: 6000, stock: 8, minStock: 5, status: 'OK' },
            { id: 3, reference: 'COS001', name: 'Crème Visage Hydratante', category: 'Cosmétiques', price: 25000, stock: 3, minStock: 5, status: 'FAIBLE' },
            { id: 4, reference: 'COS002', name: 'Fond de Teint Longue Tenue', category: 'Cosmétiques', price: 35000, stock: 0, minStock: 3, status: 'RUPTURE' },
            { id: 5, reference: 'CHE001', name: 'Shampooing Bio Cheveux Secs', category: 'Cheveux', price: 18000, stock: 12, minStock: 5, status: 'OK' },
            { id: 6, reference: 'PAR001', name: 'Parfum Floral 100ml', category: 'Parfums', price: 45000, stock: 6, minStock: 3, status: 'OK' },
        ];
    },

    /**
     * Données d'exemple pour les clientes
     */
    getSampleCustomers() {
        return [
            { id: 1, name: 'Aïssatou Diallo', phone: '+224 620 12 34 56', quarter: 'Kaloum', totalSpent: 1500000, purchases: 8, preferredProduct: 'Savon Naturel Karité', lastPurchaseDate: '2024-05-25' },
            { id: 2, name: 'Fatoumata Sow', phone: '+224 621 45 67 89', quarter: 'Ratoma', totalSpent: 250000, purchases: 5, preferredProduct: 'Shampooing Bio Cheveux Secs', lastPurchaseDate: '2024-05-20' },
            { id: 3, name: 'Oumou Bah', phone: '+224 622 78 90 12', quarter: 'Dixinn', totalSpent: 85000, purchases: 2, preferredProduct: 'Savon Miel Citron', lastPurchaseDate: '2024-05-18' },
        ];
    },

    /**
     * Données d'exemple pour les ventes
     */
    getSampleSales() {
        return [
            { id: 1, saleNumber: 'VT001', date: '2024-05-28', customerName: 'Aïssatou Diallo', productName: 'Savon Naturel Karité', quantity: 2, unitPrice: 5000, total: 10000 },
            { id: 2, saleNumber: 'VT002', date: '2024-05-27', customerName: 'Fatoumata Sow', productName: 'Shampooing Bio Cheveux Secs', quantity: 1, unitPrice: 18000, total: 18000 },
            { id: 3, saleNumber: 'VT003', date: '2024-05-26', customerName: 'Oumou Bah', productName: 'Savon Miel Citron', quantity: 3, unitPrice: 6000, total: 18000 },
        ];
    },

    /**
     * Configure tous les événements de l'application
     */
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                const page = e.currentTarget.dataset.page;
                this.showPage(page);
            });
        });

        // Produits
        document.getElementById('add-product-btn').addEventListener('click', () => this.openProductModal());
        document.getElementById('product-form').addEventListener('submit', (e) => this.handleProductSubmit(e));
        document.getElementById('product-search').addEventListener('input', () => this.filterProducts());
        document.getElementById('category-filter').addEventListener('change', () => this.filterProducts());

        // Clientes
        document.getElementById('add-customer-btn').addEventListener('click', () => this.openCustomerModal());
        document.getElementById('customer-form').addEventListener('submit', (e) => this.handleCustomerSubmit(e));
        document.getElementById('customer-search').addEventListener('input', () => this.filterCustomers());
        document.getElementById('status-filter').addEventListener('change', () => this.filterCustomers());

        // Ventes
        document.getElementById('sales-form').addEventListener('submit', (e) => this.handleSalesSubmit(e));
        document.getElementById('sale-cliente').addEventListener('change', () => this.updateProductsForCustomer());
        document.getElementById('sale-product').addEventListener('change', () => this.updateSalePrice());
        document.getElementById('sale-quantity').addEventListener('input', () => this.updateSaleTotal());

        // Marketing
        document.getElementById('marketing-search').addEventListener('input', () => this.filterMarketing());
        document.getElementById('marketing-status-filter').addEventListener('change', () => this.filterMarketing());

        // Modales
        document.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.currentTarget.closest('.modal').classList.remove('active');
            });
        });

        // Fermer la modale en cliquant à l'extérieur
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });

        // Stock
        document.getElementById('stock-form').addEventListener('submit', (e) => this.handleStockUpdate(e));
    },

    // ============================================
    // GESTION DES PAGES
    // ============================================

    /**
     * Affiche la page demandée et cache les autres
     * @param {string} pageName - Nom de la page à afficher
     */
    showPage(pageName) {
        // Masquer toutes les pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.add('hidden');
        });

        // Afficher la page sélectionnée
        const page = document.getElementById(pageName);
        if (page) {
            page.classList.remove('hidden');
        }

        // Mettre à jour l'état actif de la navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === pageName) {
                link.classList.add('active');
            }
        });

        // Logique spécifique à chaque page
        if (pageName === 'dashboard') {
            this.updateDashboard();
        } else if (pageName === 'produits') {
            this.displayProducts();
        } else if (pageName === 'clientes') {
            this.displayCustomers();
        } else if (pageName === 'ventes') {
            this.initSalesForm();
        } else if (pageName === 'marketing') {
            this.displayMarketing();
        } else if (pageName === 'statistiques') {
            this.initChartsPage();
        }
    },

    /**
     * Affiche la date actuelle en français
     */
    displayCurrentDate() {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const today = new Date().toLocaleDateString('fr-FR', options);
        document.getElementById('current-date').textContent = today;
    },

    // ============================================
    // GESTION DES PRODUITS
    // ============================================

    /**
     * Ouvre la modale pour ajouter ou éditer un produit
     * @param {number} productId - ID du produit à éditer (optionnel)
     */
    openProductModal(productId = null) {
        this.currentProductEditId = productId;
        const modal = document.getElementById('product-modal');
        const form = document.getElementById('product-form');

        if (productId) {
            const product = this.products.find(p => p.id === productId);
            document.getElementById('product-modal-title').textContent = 'Éditer un Produit';
            document.getElementById('product-reference').value = product.reference;
            document.getElementById('product-name').value = product.name;
            document.getElementById('product-category').value = product.category;
            document.getElementById('product-price').value = product.price;
            document.getElementById('product-stock').value = product.stock;
            document.getElementById('product-min-stock').value = product.minStock;
        } else {
            document.getElementById('product-modal-title').textContent = 'Ajouter un Produit';
            form.reset();
        }

        modal.classList.add('active');
    },

    /**
     * Traite la soumission du formulaire de produit
     * Ajoute ou modifie un produit en base de données
     */
    handleProductSubmit(e) {
        e.preventDefault();

        const product = {
            reference: document.getElementById('product-reference').value,
            name: document.getElementById('product-name').value,
            category: document.getElementById('product-category').value,
            price: parseInt(document.getElementById('product-price').value),
            stock: parseInt(document.getElementById('product-stock').value),
            minStock: parseInt(document.getElementById('product-min-stock').value),
        };

        if (this.currentProductEditId) {
            // Modification
            const index = this.products.findIndex(p => p.id === this.currentProductEditId);
            product.id = this.currentProductEditId;
            this.products[index] = { ...this.products[index], ...product };
        } else {
            // Ajout
            product.id = Math.max(...this.products.map(p => p.id), 0) + 1;
            this.products.push(product);
        }

        product.status = this.getStockStatus(product.stock, product.minStock);
        this.saveProducts();
        this.displayProducts();
        document.getElementById('product-modal').classList.remove('active');
        this.showSuccessMessage('Produit enregistré avec succès!');
    },

    /**
     * Affiche la liste des produits avec filtres
     */
    displayProducts() {
        this.filterProducts();
    },

    /**
     * Filtre les produits selon la recherche et la catégorie
     */
    filterProducts() {
        const search = document.getElementById('product-search').value.toLowerCase();
        const category = document.getElementById('category-filter').value;

        let filtered = this.products.filter(product => {
            const matchSearch = product.name.toLowerCase().includes(search) ||
                              product.reference.toLowerCase().includes(search);
            const matchCategory = !category || product.category === category;
            return matchSearch && matchCategory;
        });

        this.displayProductsTable(filtered);
    },

    /**
     * Affiche le tableau des produits
     * @param {array} products - Tableau des produits à afficher
     */
    displayProductsTable(products) {
        const tbody = document.getElementById('products-body');

        if (products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center">Aucun produit trouvé</td></tr>';
            return;
        }

        tbody.innerHTML = products.map(product => {
            const status = this.getStockStatus(product.stock, product.minStock);
            const statusBadge = this.getStatusBadge(status);
            const statusIcon = this.getStatusIcon(status);

            return `
                <tr>
                    <td>${product.reference}</td>
                    <td>${product.name}</td>
                    <td>${product.category}</td>
                    <td>${this.formatPrice(product.price)}</td>
                    <td>${product.stock}</td>
                    <td>${product.minStock}</td>
                    <td><span class="badge ${statusBadge}">${statusIcon} ${status}</span></td>
                    <td>
                        <div class="actions">
                            <button class="btn btn-small btn-info" onclick="app.openProductModal(${product.id})">✏️ Éditer</button>
                            <button class="btn btn-small btn-secondary" onclick="app.openStockModal(${product.id})">📊 Stock</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    },

    /**
     * Ouvre la modale de modification du stock
     * @param {number} productId - ID du produit
     */
    openStockModal(productId) {
        const product = this.products.find(p => p.id === productId);
        this.currentStockEditProductId = productId;

        document.getElementById('stock-product-name').value = product.name;
        document.getElementById('stock-current').value = product.stock;

        document.getElementById('stock-modal').classList.add('active');
    },

    /**
     * Traite la mise à jour du stock
     */
    handleStockUpdate(e) {
        e.preventDefault();

        const newStock = parseInt(document.getElementById('stock-current').value);
        const product = this.products.find(p => p.id === this.currentStockEditProductId);

        product.stock = newStock;
        product.status = this.getStockStatus(product.stock, product.minStock);

        this.saveProducts();
        this.displayProducts();
        document.getElementById('stock-modal').classList.remove('active');
        this.showSuccessMessage('Stock mis à jour avec succès!');
    },

    // ============================================
    // GESTION DES CLIENTES
    // ============================================

    /**
     * Ouvre la modale pour ajouter ou éditer une cliente
     * @param {number} customerId - ID de la cliente à éditer (optionnel)
     */
    openCustomerModal(customerId = null) {
        this.currentCustomerEditId = customerId;
        const modal = document.getElementById('customer-modal');
        const form = document.getElementById('customer-form');

        // Remplir la liste déroulante des produits
        const productSelect = document.getElementById('customer-preferred-product');
        productSelect.innerHTML = '<option value="">-- Sélectionner --</option>' +
            this.products.map(p => `<option value="${p.name}">${p.name}</option>`).join('');

        if (customerId) {
            const customer = this.customers.find(c => c.id === customerId);
            document.getElementById('customer-modal-title').textContent = 'Éditer une Cliente';
            document.getElementById('customer-name').value = customer.name;
            document.getElementById('customer-phone').value = customer.phone;
            document.getElementById('customer-quarter').value = customer.quarter;
            document.getElementById('customer-preferred-product').value = customer.preferredProduct;
        } else {
            document.getElementById('customer-modal-title').textContent = 'Ajouter une Cliente';
            form.reset();
        }

        modal.classList.add('active');
    },

    /**
     * Traite la soumission du formulaire de cliente
     */
    handleCustomerSubmit(e) {
        e.preventDefault();

        const customer = {
            name: document.getElementById('customer-name').value,
            phone: document.getElementById('customer-phone').value,
            quarter: document.getElementById('customer-quarter').value,
            preferredProduct: document.getElementById('customer-preferred-product').value,
        };

        if (this.currentCustomerEditId) {
            const index = this.customers.findIndex(c => c.id === this.currentCustomerEditId);
            customer.id = this.currentCustomerEditId;
            customer.totalSpent = this.customers[index].totalSpent;
            customer.purchases = this.customers[index].purchases;
            customer.lastPurchaseDate = this.customers[index].lastPurchaseDate;
            this.customers[index] = customer;
        } else {
            customer.id = Math.max(...this.customers.map(c => c.id), 0) + 1;
            customer.totalSpent = 0;
            customer.purchases = 0;
            customer.lastPurchaseDate = null;
            this.customers.push(customer);
        }

        this.saveCustomers();
        this.displayCustomers();
        document.getElementById('customer-modal').classList.remove('active');
        this.showSuccessMessage('Cliente enregistrée avec succès!');
    },

    /**
     * Affiche la liste des clientes
     */
    displayCustomers() {
        this.filterCustomers();
    },

    /**
     * Filtre les clientes par recherche et statut
     */
    filterCustomers() {
        const search = document.getElementById('customer-search').value.toLowerCase();
        const status = document.getElementById('status-filter').value;

        let filtered = this.customers.filter(customer => {
            const matchSearch = customer.name.toLowerCase().includes(search) ||
                              customer.phone.includes(search);
            const customerStatus = this.getCustomerStatus(customer);
            const matchStatus = !status || customerStatus === status;
            return matchSearch && matchStatus;
        });

        // Trier par priorité de statut
        filtered.sort((a, b) => {
            const statusOrder = { 'VIP': 0, 'Fidèle': 1, 'Régulière': 2, 'Nouvelle': 3 };
            const statusA = this.getCustomerStatus(a);
            const statusB = this.getCustomerStatus(b);
            return statusOrder[statusA] - statusOrder[statusB];
        });

        this.displayCustomersTable(filtered);
    },

    /**
     * Affiche le tableau des clientes
     * @param {array} customers - Tableau des clientes à afficher
     */
    displayCustomersTable(customers) {
        const tbody = document.getElementById('customers-body');

        if (customers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center">Aucune cliente trouvée</td></tr>';
            return;
        }

        tbody.innerHTML = customers.map(customer => {
            const status = this.getCustomerStatus(customer);
            const statusBadge = this.getCustomerStatusBadge(status);

            return `
                <tr>
                    <td><strong>${customer.name}</strong></td>
                    <td>${customer.phone}</td>
                    <td>${customer.quarter}</td>
                    <td>${this.formatPrice(customer.totalSpent)}</td>
                    <td>${customer.purchases}</td>
                    <td><span class="badge ${statusBadge}">${status}</span></td>
                    <td>${customer.preferredProduct || '--'}</td>
                    <td>
                        <div class="actions">
                            <button class="btn btn-small btn-info" onclick="app.openCustomerModal(${customer.id})">✏️ Éditer</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    },

    // ============================================
    // GESTION DES VENTES
    // ============================================

    /**
     * Initialise le formulaire de vente
     */
    initSalesForm() {
        const customerSelect = document.getElementById('sale-cliente');
        customerSelect.innerHTML = '<option value="">-- Sélectionner une cliente --</option>' +
            this.customers.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

        document.getElementById('sales-form').reset();
        document.getElementById('sale-unit-price').value = '';
        document.getElementById('sale-total').value = '';
    },

    /**
     * Met à jour la liste des produits disponibles
     */
    updateProductsForCustomer() {
        const productSelect = document.getElementById('sale-product');
        productSelect.innerHTML = '<option value="">-- Sélectionner un produit --</option>' +
            this.products.map(p => `<option value="${p.id}">${p.name} (${this.formatPrice(p.price)})</option>`).join('');

        this.updateSalePrice();
    },

    /**
     * Met à jour le prix unitaire selon le produit sélectionné
     */
    updateSalePrice() {
        const productId = parseInt(document.getElementById('sale-product').value);
        const product = this.products.find(p => p.id === productId);

        if (product) {
            document.getElementById('sale-unit-price').value = product.price;
        } else {
            document.getElementById('sale-unit-price').value = '';
        }

        this.updateSaleTotal();
    },

    /**
     * Calcule le total de la vente (quantité × prix unitaire)
     */
    updateSaleTotal() {
        const quantity = parseInt(document.getElementById('sale-quantity').value) || 0;
        const unitPrice = parseInt(document.getElementById('sale-unit-price').value) || 0;
        const total = quantity * unitPrice;

        document.getElementById('sale-total').value = total;
    },

    /**
     * Traite la soumission du formulaire de vente
     * Actions : décrémente le stock, ajoute au total dépensé
     */
    handleSalesSubmit(e) {
        e.preventDefault();

        const customerId = parseInt(document.getElementById('sale-cliente').value);
        const productId = parseInt(document.getElementById('sale-product').value);
        const quantity = parseInt(document.getElementById('sale-quantity').value);
        const unitPrice = parseInt(document.getElementById('sale-unit-price').value);
        const total = parseInt(document.getElementById('sale-total').value);

        // Validation
        if (!customerId || !productId || !quantity || !unitPrice) {
            alert('Veuillez remplir tous les champs obligatoires');
            return;
        }

        // Vérifier la disponibilité du stock
        const product = this.products.find(p => p.id === productId);
        if (product.stock < quantity) {
            alert(`Stock insuffisant. Stock disponible: ${product.stock}`);
            return;
        }

        // Créer la vente
        const customer = this.customers.find(c => c.id === customerId);
        const sale = {
            id: Math.max(...this.sales.map(s => s.id), 0) + 1,
            saleNumber: `VT${String(this.sales.length + 1).padStart(3, '0')}`,
            date: new Date().toISOString().split('T')[0],
            customerName: customer.name,
            productName: product.name,
            quantity,
            unitPrice,
            total,
        };

        // Mettre à jour le stock du produit
        product.stock -= quantity;
        product.status = this.getStockStatus(product.stock, product.minStock);

        // Mettre à jour les données de la cliente
        customer.totalSpent += total;
        customer.purchases += 1;
        customer.lastPurchaseDate = sale.date;

        // Sauvegarder
        this.sales.push(sale);
        this.saveSales();
        this.saveProducts();
        this.saveCustomers();

        // Réinitialiser le formulaire
        document.getElementById('sales-form').reset();
        document.getElementById('sale-unit-price').value = '';
        document.getElementById('sale-total').value = '';

        this.showSuccessMessage(`Vente enregistrée! Total: ${this.formatPrice(total)}`);
        this.updateDashboard();
    },

    // ============================================
    // MARKETING WHATSAPP
    // ============================================

    /**
     * Affiche la liste des clientes pour le marketing
     */
    displayMarketing() {
        this.filterMarketing();
    },

    /**
     * Filtre les clientes pour le marketing
     */
    filterMarketing() {
        const search = document.getElementById('marketing-search').value.toLowerCase();
        const statusFilter = document.getElementById('marketing-status-filter').value;

        let filtered = this.customers.filter(customer => {
            const matchSearch = customer.name.toLowerCase().includes(search) ||
                              customer.phone.includes(search);
            const status = this.getCustomerStatus(customer);
            const matchStatus = !statusFilter || status === statusFilter;
            return matchSearch && matchStatus;
        });

        this.displayMarketingTable(filtered);
    },

    /**
     * Affiche le tableau marketing avec boutons WhatsApp
     * @param {array} customers - Tableau des clientes
     */
    displayMarketingTable(customers) {
        const tbody = document.getElementById('marketing-body');

        if (customers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">Aucune cliente trouvée</td></tr>';
            return;
        }

        tbody.innerHTML = customers.map(customer => {
            const status = this.getCustomerStatus(customer);
            const statusBadge = this.getCustomerStatusBadge(status);
            const message = this.getWhatsAppMessage(customer);
            const whatsappLink = `https://wa.me/${customer.phone.replace(/\s/g, '').replace('+', '')}?text=${encodeURIComponent(message)}`;

            return `
                <tr>
                    <td><strong>${customer.name}</strong></td>
                    <td>${customer.phone}</td>
                    <td><span class="badge ${statusBadge}">${status}</span></td>
                    <td>${customer.preferredProduct || '--'}</td>
                    <td>${customer.lastPurchaseDate || '--'}</td>
                    <td>
                        <a href="${whatsappLink}" target="_blank" class="btn btn-small whatsapp-button">
                            💬 WhatsApp
                        </a>
                    </td>
                </tr>
            `;
        }).join('');
    },

    /**
     * Génère un message WhatsApp personnalisé
     * @param {object} customer - Données de la cliente
     * @returns {string} Message personnalisé
     */
    getWhatsAppMessage(customer) {
        const productInfo = customer.preferredProduct ? `📦 Votre produit préféré: ${customer.preferredProduct}` : '';
        const message = `Bonjour ${customer.name}! 👋\n\nMerci d'être cliente chez Dalanda! ${productInfo}.\n\nVenez découvrir nos nouveautés en magasin ou appelez-nous pour plus d'informations. 💄`;
        return message;
    },

    // ============================================
    // DASHBOARD
    // ============================================

    /**
     * Met à jour le tableau de bord avec les KPIs
     */
    updateDashboard() {
        const today = new Date().toISOString().split('T')[0];
        const currentMonth = new Date().toISOString().slice(0, 7);

        // Gains du jour
        const todaySales = this.sales.filter(s => s.date === today);
        const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0);
        document.getElementById('today-revenue').textContent = this.formatPrice(todayRevenue);

        // Gains du mois
        const monthSales = this.sales.filter(s => s.date.slice(0, 7) === currentMonth);
        const monthRevenue = monthSales.reduce((sum, s) => sum + s.total, 0);
        document.getElementById('month-revenue').textContent = this.formatPrice(monthRevenue);

        // Total clientes et VIP
        const vipCustomers = this.customers.filter(c => this.getCustomerStatus(c) === 'VIP').length;
        document.getElementById('total-customers').textContent = this.customers.length;
        document.getElementById('customers-subtitle').textContent = `dont ${vipCustomers} VIP`;

        // Stocks critiques
        const criticalStocks = this.products.filter(p => p.stock <= p.minStock || p.stock === 0);
        document.getElementById('critical-stocks').textContent = criticalStocks.length;

        // Dernières ventes
        this.displayLatestSales();

        // Alertes
        this.displayAlerts();
    },

    /**
     * Affiche les 5 dernières ventes
     */
    displayLatestSales() {
        const latest = [...this.sales].reverse().slice(0, 5);
        const tbody = document.getElementById('latest-sales-body');

        if (latest.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">Aucune vente enregistrée</td></tr>';
            return;
        }

        tbody.innerHTML = latest.map(sale => `
            <tr>
                <td>${sale.saleNumber}</td>
                <td>${sale.customerName}</td>
                <td>${sale.productName}</td>
                <td>${sale.quantity}</td>
                <td>${this.formatPrice(sale.total)}</td>
                <td>${sale.date}</td>
            </tr>
        `).join('');
    },

    /**
     * Affiche les alertes (stocks faibles, ruptures)
     */
    displayAlerts() {
        const container = document.getElementById('alerts-container');
        const alerts = [];

        // Alertes stock faible
        const lowStocks = this.products.filter(p => p.stock <= p.minStock && p.stock > 0);
        if (lowStocks.length > 0) {
            alerts.push(`
                <div class="alert">
                    🟡 <strong>${lowStocks.length} produit(s) en stock faible:</strong> ${lowStocks.map(p => p.name).join(', ')}
                </div>
            `);
        }

        // Alertes rupture de stock
        const outOfStock = this.products.filter(p => p.stock === 0);
        if (outOfStock.length > 0) {
            alerts.push(`
                <div class="alert alert-danger">
                    🔴 <strong>${outOfStock.length} produit(s) en rupture de stock:</strong> ${outOfStock.map(p => p.name).join(', ')}
                </div>
            `);
        }

        container.innerHTML = alerts.join('');
    },

    // ============================================
    // STATISTIQUES ET GRAPHIQUES
    // ============================================

    /**
     * Initialise la page des statistiques
     */
    initChartsPage() {
        this.initSalesChart();
        this.initCategoriesChart();
        this.updateStatistics();
    },

    /**
     * Crée le graphique d'évolution des ventes
     */
    initSalesChart() {
        const months = this.getLast12Months();
        const data = months.map(month => {
            const sales = this.sales.filter(s => s.date.slice(0, 7) === month);
            return sales.reduce((sum, s) => sum + s.total, 0);
        });

        const ctx = document.getElementById('sales-chart').getContext('2d');

        if (this.salesChartInstance) {
            this.salesChartInstance.destroy();
        }

        this.salesChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: months,
                datasets: [{
                    label: 'Ventes (GNF)',
                    data: data,
                    borderColor: '#4a3e3d',
                    backgroundColor: 'rgba(74, 62, 61, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 5,
                    pointBackgroundColor: '#c2a688',
                    pointBorderColor: '#4a3e3d',
                    pointBorderWidth: 2,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return value.toLocaleString('fr-FR') + ' GNF';
                            }
                        }
                    }
                }
            }
        });
    },

    /**
     * Crée le graphique camembert des catégories
     */
    initCategoriesChart() {
        const categories = [...new Set(this.products.map(p => p.category))];
        const data = categories.map(cat => {
            return this.sales.filter(s => {
                const product = this.products.find(p => p.name === s.productName);
                return product && product.category === cat;
            }).reduce((sum, s) => sum + s.quantity, 0);
        });

        const ctx = document.getElementById('categories-chart').getContext('2d');

        if (this.categoriesChartInstance) {
            this.categoriesChartInstance.destroy();
        }

        const colors = ['#4a3e3d', '#c2a688', '#e8c7b4', '#d4a574', '#b8956a', '#9d7e6f'];

        this.categoriesChartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: categories,
                datasets: [{
                    data: data,
                    backgroundColor: colors,
                    borderColor: '#fff',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: true,
                        position: 'bottom'
                    }
                }
            }
        });
    },

    /**
     * Met à jour les statistiques globales
     */
    updateStatistics() {
        const totalRevenue = this.sales.reduce((sum, s) => sum + s.total, 0);
        const totalCount = this.sales.length;
        const avgTicket = totalCount > 0 ? Math.round(totalRevenue / totalCount) : 0;

        document.getElementById('stat-total-sales').textContent = this.formatPrice(totalRevenue);
        document.getElementById('stat-total-count').textContent = totalCount;
        document.getElementById('stat-avg-ticket').textContent = this.formatPrice(avgTicket);

        // Meilleure cliente
        if (this.customers.length > 0) {
            const bestCustomer = this.customers.reduce((prev, current) => 
                prev.totalSpent > current.totalSpent ? prev : current
            );
            document.getElementById('stat-best-customer').textContent = bestCustomer.name;
        }
    },

    /**
     * Retourne les 12 derniers mois au format YYYY-MM
     * @returns {array} Tableau des 12 derniers mois
     */
    getLast12Months() {
        const months = [];
        const now = new Date();

        for (let i = 11; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            months.push(date.toISOString().slice(0, 7));
        }

        return months;
    },

    // ============================================
    // MÉTHODES UTILITAIRES
    // ============================================

    /**
     * Détermine le statut d'une cliente
     * VIP: > 1,000,000 GNF | Fidèle: >= 6 achats | Régulière: 2-5 achats | Nouvelle
     * @param {object} customer - Données de la cliente
     * @returns {string} Statut de la cliente
     */
    getCustomerStatus(customer) {
        if (customer.totalSpent > 1000000) return 'VIP';
        if (customer.purchases >= 6) return 'Fidèle';
        if (customer.purchases >= 2) return 'Régulière';
        return 'Nouvelle';
    },

    /**
     * Retourne la classe CSS pour le badge de statut cliente
     * @param {string} status - Statut de la cliente
     * @returns {string} Classe CSS
     */
    getCustomerStatusBadge(status) {
        const badges = {
            'VIP': 'badge-vip',
            'Fidèle': 'badge-fidele',
            'Régulière': 'badge-reguliere',
            'Nouvelle': 'badge-nouvelle'
        };
        return badges[status] || 'badge-nouvelle';
    },

    /**
     * Détermine le statut du stock
     * @param {number} stock - Quantité en stock
     * @param {number} minStock - Stock minimum
     * @returns {string} Statut du stock
     */
    getStockStatus(stock, minStock) {
        if (stock === 0) return 'RUPTURE';
        if (stock <= minStock) return 'FAIBLE';
        return 'OK';
    },

    /**
     * Retourne la classe CSS pour le badge de statut stock
     * @param {string} status - Statut du stock
     * @returns {string} Classe CSS
     */
    getStatusBadge(status) {
        const badges = {
            'RUPTURE': 'badge-rupture',
            'FAIBLE': 'badge-faible',
            'OK': 'badge-ok'
        };
        return badges[status] || 'badge-ok';
    },

    /**
     * Retourne l'emoji pour le statut du stock
     * @param {string} status - Statut du stock
     * @returns {string} Emoji
     */
    getStatusIcon(status) {
        const icons = {
            'RUPTURE': '🔴',
            'FAIBLE': '🟡',
            'OK': '🟢'
        };
        return icons[status] || '🟢';
    },

    /**
     * Formate un prix en français avec séparateur de milliers
     * @param {number} price - Prix à formater
     * @returns {string} Prix formaté
     */
    formatPrice(price) {
        return new Intl.NumberFormat('fr-FR').format(price) + ' GNF';
    },

    /**
     * Affiche un message de succès temporaire
     * @param {string} message - Message à afficher
     */
    showSuccessMessage(message) {
        const msg = document.createElement('div');
        msg.className = 'success-message show';
        msg.textContent = message;

        const container = document.querySelector('.page:not(.hidden)');
        if (container && container.querySelector('.success-message')) {
            container.querySelector('.success-message').replaceWith(msg);
        } else if (container) {
            container.insertBefore(msg, container.firstChild);
        }

        setTimeout(() => msg.classList.remove('show'), 3000);
    },

    /**
     * Initialise les listes déroulantes (appelée lors de l'ouverture des modales)
     */
    initializeDropdowns() {
        // Préparation pour les appels futurs de remplissage de dropdowns
    },

    // ============================================
    // PERSISTANCE DES DONNÉES (LocalStorage)
    // ============================================

    /**
     * Sauvegarde les produits dans le localStorage
     */
    saveProducts() {
        localStorage.setItem('dalanda_products', JSON.stringify(this.products));
    },

    /**
     * Sauvegarde les clientes dans le localStorage
     */
    saveCustomers() {
        localStorage.setItem('dalanda_customers', JSON.stringify(this.customers));
    },

    /**
     * Sauvegarde les ventes dans le localStorage
     */
    saveSales() {
        localStorage.setItem('dalanda_sales', JSON.stringify(this.sales));
    }
};

// Initialiser l'application au chargement du DOM
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});