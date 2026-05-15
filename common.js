// مفتاح التخزين في localStorage
const STORAGE_KEY = "products";

// الحصول على قائمة المنتجات
function getProducts() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

// حفظ قائمة المنتجات
function saveProducts(products) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

// إنشاء معرف جديد
function generateId() {
    return Date.now() + Math.floor(Math.random() * 10000);
}

// إضافة منتج جديد
function addProduct(product) {
    const products = getProducts();
    const newProduct = { ...product, id: generateId() };
    products.push(newProduct);
    saveProducts(products);
    return newProduct;
}

// تحديث منتج
function updateProduct(updatedProduct) {
    const products = getProducts();
    const index = products.findIndex(p => p.id === updatedProduct.id);
    if (index !== -1) {
        products[index] = updatedProduct;
        saveProducts(products);
        return true;
    }
    return false;
}

// حذف منتج
function deleteProduct(productId) {
    let products = getProducts();
    products = products.filter(p => p.id !== productId);
    saveProducts(products);
}

// دوال مساعدة للصور
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

// ضغط الصورة قبل التحويل - يقلل حجم التخزين
function resizeAndConvert(file, maxWidth = 400, maxHeight = 400, quality = 0.7) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = function(e) {
            const img = new Image();
            img.src = e.target.result;
            img.onload = function() {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;
                if (width > height) {
                    if (width > maxWidth) {
                        height *= maxWidth / width;
                        width = maxWidth;
                    }
                } else {
                    if (height > maxHeight) {
                        width *= maxHeight / height;
                        height = maxHeight;
                    }
                }
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                const resizedBase64 = canvas.toDataURL('image/jpeg', quality);
                resolve(resizedBase64);
            };
            img.onerror = reject;
        };
        reader.onerror = reject;
    });
}