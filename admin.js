let currentEditId = null;
console.log("common.js functions:", typeof getProducts, typeof addProduct);
const productNameInput = document.getElementById('productName');
const productPriceInput = document.getElementById('productPrice');
const productDescInput = document.getElementById('productDesc');
const productImageFile = document.getElementById('productImageFile');
const productImageBase64 = document.getElementById('productImageBase64');
const imagePreview = document.getElementById('imagePreview');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const adminListContainer = document.getElementById('adminProductsList');

// حدث تحويل الصورة إلى Base64 (بدون ضغط أولاً)
productImageFile.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        if (file.size > 2 * 1024 * 1024) {
            alert('الصورة كبيرة جداً، يفضل ألا تتجاوز 2 ميجابايت');
            productImageFile.value = '';
            return;
        }
        const reader = new FileReader();
        reader.onload = function(ev) {
            const base64 = ev.target.result;
            productImageBase64.value = base64;
            imagePreview.style.backgroundImage = `url(${base64})`;
            imagePreview.style.backgroundSize = 'cover';
            console.log("تم تحويل الصورة إلى base64 بنجاح، طولها: " + base64.length);
        };
        reader.onerror = function() {
            alert("فشل قراءة الصورة");
        };
        reader.readAsDataURL(file);
    } else {
        productImageBase64.value = '';
        imagePreview.style.backgroundImage = '';
    }
});

// عرض المنتجات في الجدول
function renderAdminProducts() {
    const products = getProducts();
    if (products.length === 0) {
        adminListContainer.innerHTML = '<p style="text-align:center; padding:40px;">⚠️ لا توجد منتجات. أضف منتجك الأول!</p>';
        return;
    }

    let html = `<table class="admin-table">
                    <thead>
                        <tr><th>الصورة</th><th>الاسم</th><th>السعر</th><th>الوصف</th><th>الإجراءات</th></tr>
                    </thead>
                    <tbody>`;
    products.forEach(product => {
        html += `
            <tr>
                <td><img src="${product.image || ''}" alt="${product.name}" style="width:50px; height:50px; object-fit:cover; border-radius:8px;" onerror="this.src='https://placehold.co/80x80?text=No+Img'"></td>
                <td><strong>${escapeHtml(product.name)}</strong></td>
                <td>${product.price} ج.م</td>
                <td>${escapeHtml(product.desc.substring(0, 60))}${product.desc.length > 60 ? '...' : ''}</td>
                <td>
                    <button class="edit-btn" data-id="${product.id}">✏️ تعديل</button>
                    <button class="delete-btn" data-id="${product.id}">🗑️ حذف</button>
                </td>
            </tr>
        `;
    });
    html += `</tbody></table>`;
    adminListContainer.innerHTML = html;

    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', () => startEditProduct(parseInt(btn.dataset.id)));
    });
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
                deleteProduct(parseInt(btn.dataset.id));
                renderAdminProducts();
            }
        });
    });
}

function startEditProduct(id) {
    const products = getProducts();
    const product = products.find(p => p.id === id);
    if (!product) return;

    currentEditId = id;
    productNameInput.value = product.name;
    productPriceInput.value = product.price;
    productDescInput.value = product.desc;
    productImageBase64.value = product.image || '';
    if (product.image) {
        imagePreview.style.backgroundImage = `url(${product.image})`;
        imagePreview.style.backgroundSize = 'cover';
    } else {
        imagePreview.style.backgroundImage = '';
    }
    productImageFile.value = '';
    submitBtn.textContent = '✏️ تحديث المنتج';
    cancelEditBtn.style.display = 'inline-block';
}

function cancelEdit() {
    currentEditId = null;
    productNameInput.value = '';
    productPriceInput.value = '';
    productDescInput.value = '';
    productImageFile.value = '';
    productImageBase64.value = '';
    imagePreview.style.backgroundImage = '';
    submitBtn.textContent = '➕ إضافة منتج';
    cancelEditBtn.style.display = 'none';
}

function handleSubmit() {
    const name = productNameInput.value.trim();
    const price = parseFloat(productPriceInput.value);
    const desc = productDescInput.value.trim();
    let image = productImageBase64.value.trim();

    console.log("الاسم: " + name);
    console.log("السعر: " + price);
    console.log("الصورة (base64 موجود؟): " + (image ? "نعم طوله " + image.length : "لا"));

    if (!name || isNaN(price) || price <= 0) {
        alert('يرجى إدخال اسم المنتج وسعر صحيح');
        return;
    }

    if (!image) {
        // إذا كان تعديل وليس إضافة، يمكن الاحتفاظ بالصورة القديمة
        if (currentEditId !== null) {
            const oldProduct = getProducts().find(p => p.id === currentEditId);
            if (oldProduct && oldProduct.image) {
                image = oldProduct.image;
            } else {
                alert('الرجاء اختيار صورة للمنتج');
                return;
            }
        } else {
            alert('الرجاء اختيار صورة للمنتج');
            return;
        }
    }

    const productData = {
        name: name,
        price: price,
        desc: desc || 'لا يوجد وصف',
        image: image
    };

    if (currentEditId !== null) {
        const products = getProducts();
        const existing = products.find(p => p.id === currentEditId);
        if (existing) {
            const updated = { ...existing, ...productData };
            updateProduct(updated);
            alert('تم تحديث المنتج بنجاح');
        }
        cancelEdit();
    } else {
        addProduct(productData);
        alert('تمت إضافة المنتج');
        cancelEdit();
    }
    renderAdminProducts();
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

submitBtn.addEventListener('click', handleSubmit);
cancelEditBtn.addEventListener('click', cancelEdit);

renderAdminProducts();