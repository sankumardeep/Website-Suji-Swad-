// Function to update header cart badge
function updateHeaderCartBadge() {
    if (typeof getCart === 'function') {
        const cart = getCart();
        const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
        const headerCartBadge = document.getElementById('header-cart-badge');
        if (headerCartBadge) {
            headerCartBadge.textContent = itemCount;
            headerCartBadge.style.display = itemCount > 0 ? 'flex' : 'none';
        }
    }
}

// Smooth navigation handling
window.addEventListener('popstate', function(event) {
    // Handle browser back/forward button
    if (event.state) {
        // Scroll to top smoothly
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
});

// Add smooth scroll behavior for anchor links
document.addEventListener('click', function(e) {
    const anchor = e.target.closest('a[href^="#"]');
    if (anchor && anchor.getAttribute('href') !== '#') {
        const targetId = anchor.getAttribute('href').substring(1);
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            e.preventDefault();
            targetElement.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            // Update URL without scrolling
            history.pushState(null, null, `#${targetId}`);
        }
    }
});

// Wait for the page to be fully loaded before running any scripts
document.addEventListener('DOMContentLoaded', () => {
    // Update cart badge on page load
    updateHeaderCartBadge();
    
    // Handle hash navigation on page load
    if (window.location.hash) {
        const targetId = window.location.hash.substring(1);
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
            setTimeout(() => {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }, 100);
        }
    }

 /*
=================================
=== DROP-DOWN SEARCH CONTROLS ===
=================================
*/

// Select all elements for the search sidebar
const openSearchBtn = document.getElementById('open-search-btn');
const openSearchBtnSidebar = document.getElementById('open-search-btn-sidebar');
const searchSidebar = document.getElementById('search-sidebar');
const searchSidebarOverlay = document.getElementById('search-sidebar-overlay');
const searchSidebarClose = document.getElementById('search-sidebar-close');
const searchSidebarInput = document.getElementById('search-sidebar-input');
const searchSidebarSubmit = document.getElementById('search-sidebar-submit');
const searchSidebarResultsList = document.getElementById('search-sidebar-results-list');
const searchSidebarNoResults = document.getElementById('search-sidebar-no-results');
const headerSearchInput = document.getElementById('header-search-input');
const headerSearchSubmit = document.getElementById('header-search-submit');
const searchResultsDropdown = document.getElementById('search-results-dropdown');

// Get search results container elements
const searchResultsContainer = document.getElementById('search-results-container');
const searchResultsList = document.getElementById('search-results-list');
const searchResultsCount = document.getElementById('search-results-count');
const searchNoResults = document.getElementById('search-no-results');
const searchHistoryContainer = document.getElementById('search-history-container');
const searchHistoryList = document.getElementById('search-history-list');

// Use search sidebar input as primary search input, fallback to header input
const searchInput = searchSidebarInput || headerSearchInput || document.getElementById('product-search-input');

// Search history management
function getSearchHistory() {
    const history = localStorage.getItem('searchHistory');
    return history ? JSON.parse(history) : [];
}

function saveSearchHistory(term) {
    if (!term || term.trim() === '') return;
    
    let history = getSearchHistory();
    // Remove if already exists
    history = history.filter(item => item.toLowerCase() !== term.toLowerCase());
    // Add to beginning
    history.unshift(term);
    // Keep only last 5 searches
    history = history.slice(0, 5);
    localStorage.setItem('searchHistory', JSON.stringify(history));
}

function deleteSearchHistoryItem(term) {
    let history = getSearchHistory();
    history = history.filter(item => item.toLowerCase() !== term.toLowerCase());
    localStorage.setItem('searchHistory', JSON.stringify(history));
    displaySearchHistory(); // Refresh the display
}

function displaySearchHistory() {
    if (!searchHistoryContainer || !searchHistoryList) return;
    
    // Hide results header when showing history
    const searchResultsHeader = document.querySelector('.search-results-header');
    
    const history = getSearchHistory();
    if (history.length === 0) {
        searchHistoryContainer.style.display = 'none';
        if (searchResultsHeader) {
            searchResultsHeader.style.display = 'flex';
        }
        return;
    }
    
    if (searchResultsHeader) {
        searchResultsHeader.style.display = 'none';
    }
    
    searchHistoryList.innerHTML = '';
    history.forEach(term => {
        const historyItem = document.createElement('div');
        historyItem.className = 'search-history-item';
        historyItem.innerHTML = `
            <span class="history-term">${term}</span>
            <div class="history-actions">
                <i class="fas fa-times delete-history" title="Delete"></i>
            </div>
        `;
        
        // Click on term to search
        const termSpan = historyItem.querySelector('.history-term');
        termSpan.addEventListener('click', (e) => {
            e.stopPropagation();
            searchInput.value = term;
            filterProducts();
        });
        
        // Click on delete button
        const deleteBtn = historyItem.querySelector('.delete-history');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteSearchHistoryItem(term);
        });
        
        searchHistoryList.appendChild(historyItem);
    });
    searchHistoryContainer.style.display = 'block';
}

// Function to show search results dropdown
function showSearchResults() {
    if (searchResultsDropdown) {
        searchResultsDropdown.style.display = 'block';
    }
}

// Function to hide search results dropdown
function hideSearchResults() {
    if (searchResultsDropdown) {
        searchResultsDropdown.style.display = 'none';
    }
    if (searchResultsContainer) {
        searchResultsContainer.classList.remove('has-results');
        if (searchResultsList) {
            searchResultsList.innerHTML = '';
        }
        if (searchNoResults) {
            searchNoResults.style.display = 'none';
        }
        if (searchHistoryContainer) {
            searchHistoryContainer.style.display = 'none';
        }
    }
}

// Function to open the search sidebar
function openSearchSidebar() {
    if (searchSidebar && searchSidebarOverlay) {
        searchSidebar.classList.add('active');
        searchSidebarOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Show history, hide results
        const searchResultsSection = document.getElementById('search-results-section');
        const searchHistorySection = document.querySelector('.search-history-section');
        if (searchResultsSection) {
            searchResultsSection.style.display = 'none';
        }
        if (searchHistorySection) {
            searchHistorySection.style.display = 'block';
        }
        
        // Display search history
        displaySearchHistoryInSidebar();
        
        if (searchSidebarInput) {
            searchSidebarInput.value = '';
            setTimeout(() => searchSidebarInput.focus(), 300);
        }
    }
}

// Function to close the search sidebar
function closeSearchSidebar() {
    if (searchSidebar && searchSidebarOverlay) {
        searchSidebar.classList.remove('active');
        searchSidebarOverlay.classList.remove('active');
        document.body.style.overflow = '';
        if (searchSidebarInput) {
            searchSidebarInput.value = '';
        }
        const searchResultsSection = document.getElementById('search-results-section');
        const searchHistorySection = document.querySelector('.search-history-section');
        if (searchResultsSection) {
            searchResultsSection.style.display = 'none';
        }
        if (searchHistorySection) {
            searchHistorySection.style.display = 'block';
        }
        if (searchSidebarResultsList) {
            searchSidebarResultsList.innerHTML = '';
        }
        if (searchSidebarNoResults) {
            searchSidebarNoResults.style.display = 'none';
        }
    }
}

// Add click listeners to open the search sidebar
if (openSearchBtn) {
    openSearchBtn.addEventListener('click', openSearchSidebar);
}
if (openSearchBtnSidebar) {
    openSearchBtnSidebar.addEventListener('click', () => {
        closeMenu(); // Close the sidebar first
        openSearchSidebar();  // Then open search sidebar
    });
}

// Close search sidebar
if (searchSidebarClose) {
    searchSidebarClose.addEventListener('click', closeSearchSidebar);
}

if (searchSidebarOverlay) {
    searchSidebarOverlay.addEventListener('click', closeSearchSidebar);
}

// Close search sidebar on ESC key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && searchSidebar && searchSidebar.classList.contains('active')) {
        closeSearchSidebar();
    }
});

// Function to open the search (focus input and show history) - legacy support
function openSearch() {
    openSearchSidebar();
}

// Function to close the search results - legacy support
function closeSearch() {
    closeSearchSidebar();
}

// Header search input event listeners
if (searchInput) {
    searchInput.addEventListener('focus', () => {
        if (searchInput.value.trim() === '') {
            displaySearchHistory();
            showSearchResults();
        }
    });
    
    searchInput.addEventListener('input', () => {
        const query = searchInput.value.trim();
        if (query === '') {
            displaySearchHistory();
            showSearchResults();
        } else {
            filterProducts(query);
        }
    });
}

// Search sidebar submit button
if (searchSidebarSubmit) {
    searchSidebarSubmit.addEventListener('click', () => {
        const query = searchSidebarInput ? searchSidebarInput.value.trim() : '';
        if (query) {
            filterProductsForSidebar(query);
        }
    });
}

// Header search submit button
if (headerSearchSubmit) {
    headerSearchSubmit.addEventListener('click', () => {
        const query = searchInput ? searchInput.value.trim() : '';
        if (query) {
            filterProducts(query);
        }
    });
}

// Search sidebar input event listeners
if (searchSidebarInput) {
    searchSidebarInput.addEventListener('input', () => {
        const query = searchSidebarInput.value.trim();
        if (query === '') {
            // Show history when empty
            const searchResultsSection = document.getElementById('search-results-section');
            const searchHistorySection = document.querySelector('.search-history-section');
            if (searchResultsSection) {
                searchResultsSection.style.display = 'none';
            }
            if (searchHistorySection) {
                searchHistorySection.style.display = 'block';
            }
            displaySearchHistoryInSidebar();
        } else {
            filterProductsForSidebar(query);
        }
    });
    
    searchSidebarInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const query = searchSidebarInput.value.trim();
            if (query) {
                filterProductsForSidebar(query);
            }
        }
    });
}

// Close search on ESC key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        hideSearchResults();
    }
});

// Close search results when clicking outside
document.addEventListener('click', (e) => {
    if (searchResultsDropdown && searchResultsDropdown.style.display === 'block') {
        if (!searchResultsDropdown.contains(e.target) && 
            !searchInput.contains(e.target) && 
            !headerSearchSubmit.contains(e.target)) {
            hideSearchResults();
        }
    }
});

/*
=================================
=== PASSWORD TOGGLE FUNCTIONALITY ===
=================================
*/

// Password visibility toggle
const passwordToggle = document.getElementById('password-toggle');
const passwordInput = document.getElementById('password');

if (passwordToggle && passwordInput) {
    passwordToggle.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        const icon = passwordToggle.querySelector('i');
        if (type === 'password') {
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        } else {
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        }
    });
}

/*
=================================
=== FORGOT PASSWORD MODAL ===
=================================
*/

// Forgot Password Modal functionality
const forgotPasswordLink = document.getElementById('forgot-password-link');
const forgotPasswordModal = document.getElementById('forgot-password-modal');
const modalOverlay = document.getElementById('modal-overlay');
const modalClose = document.getElementById('modal-close');
const backToLogin = document.getElementById('back-to-login');
const forgotPasswordForm = document.getElementById('forgot-password-form');

// Function to open modal
function openForgotPasswordModal() {
    if (forgotPasswordModal) {
        forgotPasswordModal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }
}

// Function to close modal
function closeForgotPasswordModal() {
    if (forgotPasswordModal) {
        forgotPasswordModal.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
        // Reset form
        if (forgotPasswordForm) {
            forgotPasswordForm.reset();
            // Remove success message if exists
            const successMsg = forgotPasswordForm.querySelector('.reset-success-message');
            if (successMsg) {
                successMsg.remove();
            }
        }
    }
}

// Event listeners
if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener('click', (e) => {
        e.preventDefault();
        openForgotPasswordModal();
    });
}

if (modalOverlay) {
    modalOverlay.addEventListener('click', closeForgotPasswordModal);
}

if (modalClose) {
    modalClose.addEventListener('click', closeForgotPasswordModal);
}

if (backToLogin) {
    backToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        closeForgotPasswordModal();
    });
}

// Close modal on ESC key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && forgotPasswordModal && forgotPasswordModal.classList.contains('active')) {
        closeForgotPasswordModal();
    }
});

// Handle form submission
if (forgotPasswordForm) {
    forgotPasswordForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const emailInput = document.getElementById('reset-email');
        const email = emailInput ? emailInput.value.trim() : '';
        
        if (!email) {
            return;
        }
        
        // Show success message
        const successMessage = document.createElement('div');
        successMessage.className = 'reset-success-message active';
        successMessage.innerHTML = `
            <div class="success-icon">
                <i class="fas fa-check"></i>
            </div>
            <h4>Check Your Email</h4>
            <p>We've sent a password reset link to <strong>${email}</strong></p>
            <p style="margin-top: 10px; font-size: 13px;">Please check your inbox and follow the instructions to reset your password.</p>
        `;
        
        // Replace form with success message
        forgotPasswordForm.style.display = 'none';
        forgotPasswordForm.parentNode.insertBefore(successMessage, forgotPasswordForm);
        
        // Auto close modal after 5 seconds
        setTimeout(() => {
            closeForgotPasswordModal();
            // Reset after modal closes
            setTimeout(() => {
                forgotPasswordForm.style.display = 'flex';
                if (successMessage.parentNode) {
                    successMessage.parentNode.removeChild(successMessage);
                }
            }, 300);
        }, 5000);
    });
}

/*
=================================
=== LIVE PRODUCT SEARCH FILTER ===
=================================
*/

// Helper function to check if product is a combo
function isComboProduct(title) {
    return title.toLowerCase().includes('combo') || title.toLowerCase().includes('3 combo');
}

// Helper function to get base product name (remove "combo" and "3 combo")
function getBaseProductName(title) {
    return title.toLowerCase()
        .replace(/\s*3\s*combo/gi, '')
        .replace(/\s*combo/gi, '')
        .trim();
}

// Helper function to check if two base names match (handles variations like "Suji Tikiya" vs "Tikiya")
function baseNamesMatch(base1, base2) {
    const b1 = base1.toLowerCase().trim();
    const b2 = base2.toLowerCase().trim();
    
    // Exact match
    if (b1 === b2) return true;
    
    // Remove common words for comparison
    const normalize = (str) => str.replace(/\s+/g, ' ').trim();
    const b1Norm = normalize(b1);
    const b2Norm = normalize(b2);
    
    // Check if one contains the other (handles "Traditional Suji Tikiya" vs "Traditional Tikiya")
    if (b1Norm.includes(b2Norm) || b2Norm.includes(b1Norm)) {
        // Extract key words (remove "suji" for comparison)
        const getKeyWords = (str) => str.replace(/\bsuji\b/gi, '').trim().replace(/\s+/g, ' ');
        const key1 = getKeyWords(b1Norm);
        const key2 = getKeyWords(b2Norm);
        
        if (key1 === key2 || key1.includes(key2) || key2.includes(key1)) {
            return true;
        }
    }
    
    return false;
}

// This function filters products and displays only 2 results (simple + combo)
function filterProducts() {
    // This code only runs if the search input exists on the page
    if (!searchInput || !searchResultsContainer) {
        return;
    }

    const searchTerm = searchInput.value.trim().toLowerCase();
    const productCards = document.querySelectorAll('.product-card');
    
    // This check makes sure the code only runs if there are products on the page
    if (productCards.length === 0) {
        return;
    }

    // Clear previous results
    if (searchResultsList) {
        searchResultsList.innerHTML = '';
    }
    
    // Display search history when search is empty
    if (searchTerm === '') {
        searchResultsContainer.classList.remove('has-results');
        if (searchNoResults) {
            searchNoResults.style.display = 'none';
        }
        if (searchResultsList) {
            searchResultsList.style.display = 'none';
        }
        if (searchHistoryContainer) {
            displaySearchHistory();
            // Show container when history is displayed
            if (searchHistoryContainer.style.display === 'block') {
                searchResultsContainer.classList.add('has-results');
                showSearchResults();
            }
        }
        return;
    }

    // Hide history when searching
    if (searchHistoryContainer) {
        searchHistoryContainer.style.display = 'none';
    }
    
    // Show results header when searching
    const searchResultsHeader = document.querySelector('.search-results-header');
    if (searchResultsHeader) {
        searchResultsHeader.style.display = 'flex';
    }

    const allProducts = [];
    const simpleProducts = [];
    const comboProducts = [];

    // Collect all products
    productCards.forEach(card => {
        const titleElement = card.querySelector('h3');
        const priceElement = card.querySelector('.price');
        const imageElement = card.querySelector('.product-image img');
        
        if (titleElement) {
            const title = titleElement.textContent;
            const titleLower = title.toLowerCase();
            
            if (titleLower.includes(searchTerm)) {
                // Extract only the actual price (remove original price)
                let actualPrice = '';
                if (priceElement) {
                    // Clone the element to avoid modifying the original
                    const priceClone = priceElement.cloneNode(true);
                    // Remove the original-price span
                    const originalPriceSpan = priceClone.querySelector('.original-price');
                    if (originalPriceSpan) {
                        originalPriceSpan.remove();
                    }
                    actualPrice = priceClone.textContent.trim();
                }
                
                const productData = {
                    title: title,
                    price: actualPrice,
                    image: imageElement ? imageElement.src : '',
                    card: card,
                    isCombo: isComboProduct(title),
                    baseName: getBaseProductName(title)
                };
                
                allProducts.push(productData);
                
                if (productData.isCombo) {
                    comboProducts.push(productData);
                } else {
                    simpleProducts.push(productData);
                }
            }
        }
    });

    // Find matching simple and combo pairs - always show 2 products when possible
    const matchedProducts = [];
    
    // Sort products by relevance (exact match first)
    const sortByRelevance = (a, b) => {
        const aTitle = a.title.toLowerCase();
        const bTitle = b.title.toLowerCase();
        const aExact = aTitle === searchTerm || aTitle.startsWith(searchTerm);
        const bExact = bTitle === searchTerm || bTitle.startsWith(searchTerm);
        if (aExact && !bExact) return -1;
        if (!aExact && bExact) return 1;
        return 0;
    };
    
    simpleProducts.sort(sortByRelevance);
    comboProducts.sort(sortByRelevance);
    
    // Strategy: Always try to show 2 products (simple + combo)
    if (simpleProducts.length > 0) {
        // Found simple product(s) - get the best match
        const simpleProduct = simpleProducts[0];
        matchedProducts.push(simpleProduct);
        
        // Find its corresponding combo by matching base name
        const baseName = simpleProduct.baseName;
        let matchingCombo = comboProducts.find(combo => {
            const comboBaseName = getBaseProductName(combo.title);
            return baseNamesMatch(baseName, comboBaseName);
        });
        
        // If no exact match, try to find combo from all products
        if (!matchingCombo) {
            productCards.forEach(card => {
                if (matchingCombo) return; // Already found
                
                const titleElement = card.querySelector('h3');
                if (titleElement) {
                    const title = titleElement.textContent;
                    if (isComboProduct(title)) {
                        const comboBaseName = getBaseProductName(title);
                        if (baseNamesMatch(baseName, comboBaseName)) {
                            const priceElement = card.querySelector('.price');
                            const imageElement = card.querySelector('.product-image img');
                            
                            // Extract actual price only
                            let actualPrice = '';
                            if (priceElement) {
                                const priceClone = priceElement.cloneNode(true);
                                const originalPriceSpan = priceClone.querySelector('.original-price');
                                if (originalPriceSpan) {
                                    originalPriceSpan.remove();
                                }
                                actualPrice = priceClone.textContent.trim();
                            }
                            
                            matchingCombo = {
                                title: title,
                                price: actualPrice,
                                image: imageElement ? imageElement.src : '',
                                card: card,
                                isCombo: true,
                                baseName: comboBaseName
                            };
                        }
                    }
                }
            });
        }
        
        if (matchingCombo) {
            matchedProducts.push(matchingCombo);
        } else if (comboProducts.length > 0) {
            // Fallback: use first combo if available
            matchedProducts.push(comboProducts[0]);
        }
    } else if (comboProducts.length > 0) {
        // Only combos found - find matching simple product from all products
        const comboProduct = comboProducts[0];
        const comboBaseName = getBaseProductName(comboProduct.title).toLowerCase();
        
        // Search through all product cards to find matching simple product
        let matchingSimple = null;
        productCards.forEach(card => {
            if (matchingSimple) return; // Already found
            
            const titleElement = card.querySelector('h3');
            if (titleElement) {
                const title = titleElement.textContent;
                
                // Check if it's a simple product (not combo) and matches the base name
                if (!isComboProduct(title)) {
                    const simpleBase = getBaseProductName(title);
                    if (baseNamesMatch(simpleBase, comboBaseName)) {
                        const priceElement = card.querySelector('.price');
                        const imageElement = card.querySelector('.product-image img');
                        
                        // Extract actual price only
                        let actualPrice = '';
                        if (priceElement) {
                            const priceClone = priceElement.cloneNode(true);
                            const originalPriceSpan = priceClone.querySelector('.original-price');
                            if (originalPriceSpan) {
                                originalPriceSpan.remove();
                            }
                            actualPrice = priceClone.textContent.trim();
                        }
                        
                        matchingSimple = {
                            title: title,
                            price: actualPrice,
                            image: imageElement ? imageElement.src : '',
                            card: card,
                            isCombo: false,
                            baseName: simpleBase
                        };
                    }
                }
            }
        });
        
        if (matchingSimple) {
            matchedProducts.push(matchingSimple); // Add simple first
            matchedProducts.push(comboProduct); // Then combo
        } else {
            matchedProducts.push(comboProduct); // Just combo if no simple match
        }
    }

    // Limit to exactly 2 products (simple + combo)
    const finalProducts = matchedProducts.slice(0, 2);

    // Display results
    if (finalProducts.length > 0) {
        // Save to search history
        saveSearchHistory(searchInput.value.trim());
        
        // Show results
        searchResultsContainer.classList.add('has-results');
        if (searchNoResults) {
            searchNoResults.style.display = 'none';
        }
        if (searchResultsList) {
            searchResultsList.style.display = 'block';
        }
        
        // Show search results dropdown
        showSearchResults();
        
        // Update count
        if (searchResultsCount) {
            searchResultsCount.textContent = `${finalProducts.length} ${finalProducts.length === 1 ? 'product found' : 'products found'}`;
        }
        
        // Create result items (only 2 products)
        finalProducts.forEach(product => {
            const resultItem = document.createElement('div');
            resultItem.className = 'search-result-item';
            resultItem.addEventListener('click', () => {
                // Scroll to product and close search
                product.card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => {
                    product.card.style.animation = 'pulse 0.5s ease';
                    setTimeout(() => {
                        product.card.style.animation = '';
                    }, 500);
                }, 300);
                closeSearch();
            });
            
            resultItem.innerHTML = `
                ${product.image ? `<img src="${product.image}" alt="${product.title}" class="search-result-image">` : ''}
                <div class="search-result-info">
                    <h4 class="search-result-title">${product.title}</h4>
                    ${product.price ? `<p class="search-result-price">${product.price}</p>` : ''}
                </div>
            `;
            
            if (searchResultsList) {
                searchResultsList.appendChild(resultItem);
            }
        });
    } else {
        // No results
        searchResultsContainer.classList.add('has-results');
        if (searchResultsList) {
            searchResultsList.style.display = 'none';
        }
        if (searchNoResults) {
            searchNoResults.style.display = 'block';
        }
        
        // Show search results dropdown even for no results
        showSearchResults();
        
        if (searchResultsCount) {
            searchResultsCount.textContent = '0 products found';
        }
    }
}

// Function to display search history in sidebar
function displaySearchHistoryInSidebar() {
    const searchHistoryList = document.getElementById('search-sidebar-history-list');
    if (!searchHistoryList) return;
    
    const history = getSearchHistory();
    searchHistoryList.innerHTML = '';
    
    if (history.length === 0) {
        searchHistoryList.innerHTML = '<p class="no-history">No recent searches</p>';
        return;
    }
    
    history.forEach(term => {
        const historyItem = document.createElement('div');
        historyItem.className = 'search-history-item';
        historyItem.innerHTML = `
            <span class="history-term">${term}</span>
            <button class="delete-history-item" data-term="${term}" title="Delete">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        const termSpan = historyItem.querySelector('.history-term');
        termSpan.addEventListener('click', () => {
            if (searchSidebarInput) {
                searchSidebarInput.value = term;
                filterProductsForSidebar(term);
            }
        });
        
        const deleteBtn = historyItem.querySelector('.delete-history-item');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteSearchHistoryItem(term);
            displaySearchHistoryInSidebar();
        });
        
        searchHistoryList.appendChild(historyItem);
    });
}

// Clear all history button
const clearHistoryBtn = document.getElementById('clear-history-btn');
if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', () => {
        if (confirm('Clear all search history?')) {
            localStorage.removeItem('searchHistory');
            displaySearchHistoryInSidebar();
        }
    });
}

// Function to filter products for search sidebar
function filterProductsForSidebar(query) {
    const searchResultsSection = document.getElementById('search-results-section');
    const searchHistorySection = document.querySelector('.search-history-section');
    
    if (!searchSidebarResultsList || !searchResultsSection) return;
    
    const searchTerm = query.toLowerCase();
    const productCards = document.querySelectorAll('.product-card');
    
    // Hide history, show results
    if (searchHistorySection) {
        searchHistorySection.style.display = 'none';
    }
    searchResultsSection.style.display = 'block';
    
    if (productCards.length === 0) {
        if (searchSidebarNoResults) {
            searchSidebarNoResults.style.display = 'block';
        }
        searchSidebarResultsList.innerHTML = '';
        return;
    }
    
    searchSidebarResultsList.innerHTML = '';
    if (searchSidebarNoResults) {
        searchSidebarNoResults.style.display = 'none';
    }
    
    let simpleProducts = [];
    let comboProducts = [];
    
    // Collect matching products
    productCards.forEach(card => {
        const titleElement = card.querySelector('h3');
        const priceElement = card.querySelector('.price');
        const imageElement = card.querySelector('.product-image img');
        
        if (titleElement) {
            const title = titleElement.textContent;
            const titleLower = title.toLowerCase();
            
            if (titleLower.includes(searchTerm)) {
                let actualPrice = '';
                if (priceElement) {
                    const priceClone = priceElement.cloneNode(true);
                    const originalPriceSpan = priceClone.querySelector('.original-price');
                    if (originalPriceSpan) {
                        originalPriceSpan.remove();
                    }
                    actualPrice = priceClone.textContent.trim();
                }
                
                const product = {
                    title: title,
                    price: actualPrice,
                    image: imageElement ? imageElement.src : '',
                    card: card,
                    isCombo: isComboProduct(title),
                    baseName: getBaseProductName(title)
                };
                
                if (product.isCombo) {
                    comboProducts.push(product);
                } else {
                    simpleProducts.push(product);
                }
            }
        }
    });
    
    // Show simple product and its combo (max 2 products)
    const matchedProducts = [];
    
    if (simpleProducts.length > 0) {
        const simpleProduct = simpleProducts[0];
        matchedProducts.push(simpleProduct);
        
        // Find matching combo
        const baseName = simpleProduct.baseName;
        const matchingCombo = comboProducts.find(combo => {
            const comboBaseName = getBaseProductName(combo.title);
            return baseNamesMatch(baseName, comboBaseName);
        });
        
        if (matchingCombo) {
            matchedProducts.push(matchingCombo);
        }
    } else if (comboProducts.length > 0) {
        matchedProducts.push(comboProducts[0]);
    }
    
    // Display results
    if (matchedProducts.length > 0) {
        // Save to history
        saveSearchHistory(query);
        
        matchedProducts.forEach(product => {
            const resultItem = document.createElement('div');
            resultItem.className = 'search-result-item';
            resultItem.addEventListener('click', () => {
                closeSearchSidebar();
                // Scroll to product on homepage
                if (product.card && window.location.pathname.includes('index.html')) {
                    product.card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    setTimeout(() => {
                        product.card.style.animation = 'pulse 0.5s ease';
                        setTimeout(() => {
                            product.card.style.animation = '';
                        }, 500);
                    }, 300);
                } else {
                    // Redirect to homepage and scroll to product
                    window.location.href = `index.html#products`;
                }
            });
            
            resultItem.innerHTML = `
                ${product.image ? `<img src="${product.image}" alt="${product.title}" class="search-result-image">` : ''}
                <div class="search-result-info">
                    <h4 class="search-result-title">${product.title}</h4>
                    ${product.price ? `<p class="search-result-price">${product.price}</p>` : ''}
                </div>
            `;
            
            searchSidebarResultsList.appendChild(resultItem);
        });
    } else {
        if (searchSidebarNoResults) {
            searchSidebarNoResults.style.display = 'block';
        }
    }
}

// Add a keyup listener to the search input to filter as you type
if (searchInput) {
    searchInput.addEventListener('keyup', filterProducts);
    searchInput.addEventListener('input', filterProducts);
}

    /*
    =================================
    === SLIDE-OUT MENU CONTROLS ===
    =================================
    */
    
    // Select all the elements needed for the menu
    const openMenuBtn = document.getElementById('open-menu-btn');
    const closeMenuBtn = document.getElementById('close-menu-btn');
    const sidebarMenu = document.getElementById('sidebar-menu');
    const menuOverlay = document.getElementById('menu-overlay');

    // Function to open the menu
    function openMenu() {
        sidebarMenu.classList.add('active');
        menuOverlay.classList.add('active');
    }

    // Function to close the menu
    function closeMenu() {
        sidebarMenu.classList.remove('active');
        menuOverlay.classList.remove('active');
    }

    // Add click listeners to open/close the menu
    // We check if the elements exist first to avoid errors on pages
    // that might not have them (though all 4 of yours do).
    if (openMenuBtn && sidebarMenu && menuOverlay) {
        openMenuBtn.addEventListener('click', openMenu);
    }
    
    if (closeMenuBtn) {
        closeMenuBtn.addEventListener('click', closeMenu);
    }
    
    if (menuOverlay) {
        menuOverlay.addEventListener('click', closeMenu);
    }


    /*
    =================================
    === REGISTRATION FORM LOGIC ===
    =================================
    */
    
    // Find the registration form (this will only work on register.html)
    const registerForm = document.getElementById('register-form');

    // If the form exists on this page, add the submit listener
    if (registerForm) {
        registerForm.addEventListener('submit', (event) => {
            
            // 1. Prevent the form from actually submitting
            event.preventDefault(); 

            // 2. Show the success pop-up
            alert('Account created successfully!');

            // 3. Redirect to the homepage
            window.location.href = 'index.html'; 
        });
    }

    /*
    =================================
    === ADD TO CART FUNCTIONALITY ===
    =================================
    */
    
    // Handle "Add to Cart" button clicks
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
    
    addToCartButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Find the product card
            const productCard = button.closest('.product-card');
            if (!productCard) return;
            
            // Extract product data
            const titleElement = productCard.querySelector('h3');
            const priceElement = productCard.querySelector('.price');
            const imageElement = productCard.querySelector('.product-image img');
            
            if (!titleElement || !priceElement) return;
            
            // Get product title
            const title = titleElement.textContent.trim();
            
            // Extract actual price (remove original price)
            let priceText = priceElement.textContent.trim();
            // Remove the struck-through price if exists
            const originalPriceSpan = priceElement.querySelector('.original-price');
            if (originalPriceSpan) {
                priceText = priceText.replace(originalPriceSpan.textContent, '').trim();
            }
            // Extract numeric price
            const priceMatch = priceText.match(/[\d,]+\.?\d*/);
            const price = priceMatch ? parseFloat(priceMatch[0].replace(/,/g, '')) : 0;
            
            // Get product image
            const image = imageElement ? imageElement.src : '';
            
            // Generate unique ID for product
            const productId = `product-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            
            // Add to cart using cart manager
            if (typeof addToCart === 'function') {
                addToCart({
                    id: productId,
                    title: title,
                    price: price,
                    image: image
                });
                
                // Update header cart badge
                updateHeaderCartBadge();
                
                // Show success feedback
                button.innerHTML = '<i class="fas fa-check"></i> Added!';
                button.style.background = 'var(--brand-yellow)';
                button.style.color = '#333';
                
                setTimeout(() => {
                    button.innerHTML = 'Add to cart';
                    button.style.background = '';
                    button.style.color = '';
                }, 1500);
                
                // Optionally redirect to cart after a delay
                // setTimeout(() => {
                //     window.location.href = 'cart.html';
                // }, 1000);
            } else {
                // Fallback: redirect to cart with product data in URL
                const productData = {
                    title: encodeURIComponent(title),
                    price: price,
                    image: encodeURIComponent(image)
                };
                window.location.href = `cart.html?add=${encodeURIComponent(JSON.stringify(productData))}`;
            }
        });
    });

});

/*
=================================
=== FAQ ACCORDION CONTROLS ===
=================================
*/

// Find all FAQ questions on the page
const faqQuestions = document.querySelectorAll('.faq-question');

// Add a click listener to each question
faqQuestions.forEach(button => {
    button.addEventListener('click', () => {
        // Find the parent .faq-item
        const faqItem = button.closest('.faq-item');
        
        // Toggle the .active class on it
        faqItem.classList.toggle('active');
    });
});