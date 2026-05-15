function renderCustomerProducts() {
    const products = getProducts();
    const container = document.getElementById('customerProducts');

    if (products.length === 0) {
        container.innerHTML = '<div style="text-align:center; padding:60px;">😢 لا توجد منتجات متاحة حالياً. تابعونا قريباً!</div>';
        return;
    }

    let html = '';
    products.forEach(product => {
        html += `
            <div class="product-card">
                <img class="product-img" src="${product.image || 'https://placehold.co/300x200?text=صورة+غير+متوفرة'}" alt="${product.name}" onerror="this.src='https://placehold.co/300x200?text=خطأ+في+الصورة'">
                <div class="product-info">
                    <div class="product-title">${escapeHtml(product.name)}</div>
                    <div class="product-price">${product.price} ج.م</div>
                    <div class="product-desc">${escapeHtml(product.desc)}</div>
                </div>
            </div>
        `;
    });
    container.innerHTML = html;
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

renderCustomerProducts();