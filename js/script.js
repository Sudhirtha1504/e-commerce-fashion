fetch('json/data.json')
  .then(res => res.json())
  .then(data => {
    const productContainer = document.getElementById('product-container');
    localStorage.setItem("allProducts", JSON.stringify(data.products));

    let selectedCategory = "all";
    let searchQuery = "";

    // Display products
    function displayProducts(products) {
      productContainer.innerHTML = '';

      if (products.length === 0) {
        productContainer.innerHTML = '<p>No products found.</p>';
        return;
      }

      products.forEach(product => {
        const productItem = document.createElement('div');
        productItem.classList.add('product-item');

        productItem.innerHTML = `
          <div class="card" style="width: 220px; margin: 10px; display:inline-block; vertical-align:top;"onclick="openProductDetail('${product.id}')">
            <img src="${product.images[0]}" class="card-img-top" alt="${product.name}" style="height:200px; object-fit:cover;">
            <div class="card-body;">
              <h5 class="card-title">${product.name}</h5>
              <p class="card-text">Category: ${product.category} / ${product.subcategory}</p>
              <p class="card-text text-muted"><s>₹${product.price}</s> 
                <b class="text-success">₹${product.discount_price}</b>
              </p>
              <p>⭐ ${product.rating}</p>
              <button class="btn btn-success btn-sm" onclick="addToCart('${product.id}')">Add to Cart</button>
              <button class="btn btn-outline-danger btn-sm" onclick="addToWishlist('${product.id}')">Wishlist</button>
              <button class="btn btn-primary btn-md" onclick="BuyNow('${product.id}')">Buy Now</button>
            </div>
          </div>
        `;
        productContainer.appendChild(productItem);
      });
    }

    // Apply filters
    function applyFilters() {
      let filtered = data.products.filter(product => {
        const matchesCategory =
          selectedCategory === "all" ||
          product.category.toLowerCase() === selectedCategory.toLowerCase();

        const matchesSearch = product.name
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

        return matchesCategory && matchesSearch;
      });

      displayProducts(filtered);
    }

    // Category Buttons
    document.querySelectorAll(".category-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        selectedCategory = btn.getAttribute("data-category");
        applyFilters();
      });
    });

    // Search Input
    document.getElementById("searchInput").addEventListener("input", e => {
      searchQuery = e.target.value;
      applyFilters();
    });

    // Initial load
    applyFilters();
  })
  .catch(err => console.error("Error loading products:", err));

// Category Buttons
categoryButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    selectedCategory = btn.getAttribute("data-category");
    applyFilters();
  });
});

// Search Input
searchInput.addEventListener("input", e => {
  searchQuery = e.target.value;
  applyFilters();
});

// Initial load
applyFilters();



// --- CART & WISHLIST MOCK --- 
function addToCart(id, fromWishlist = false) {
  let products = JSON.parse(localStorage.getItem("allProducts")) || [];
  let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  // Find product depending on source
  let product;
  if (fromWishlist) {
    product = wishlist.find(item => item.id == id);
  } else {
    product = products.find(item => item.id == id);
  }

  if (!product) {
    alert("Product not found!");
    return;
  }

  // Check if already in cart
  const existingItem = cart.find(item => item.id == id);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.discount_price || product.price,
      image: product.image || product.images?.[0],
      quantity: 1
    });
  }

  // Save cart
  localStorage.setItem("cart", JSON.stringify(cart));

  // If added from wishlist → remove it from wishlist
  if (fromWishlist) {
    wishlist = wishlist.filter(item => item.id != id);
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
    if (typeof loadWishlist === "function") {
      loadWishlist(); // refresh wishlist page if present
    }
  }

  alert(`${product.name} added to cart!`);
}




function addToWishlist(id) {
  // Get all products from localStorage
  let products = JSON.parse(localStorage.getItem("allProducts")) || [];

  // Find product by id
  const product = products.find(p => p.id == id);
  if (!product) {
    alert("Product not found!");
    return;
  }

  // Get current wishlist
  let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

  // Check if already in wishlist
  const exists = wishlist.find(item => item.id == id);
  if (exists) {
    alert(`${product.name} is already in wishlist ❤️`);
    return;
  }

  // Add to wishlist
  wishlist.push({
    id: product.id,
    name: product.name,
    price: product.discount_price || product.price,
    image: product.images[0]
  });

  // Save back to localStorage
  localStorage.setItem("wishlist", JSON.stringify(wishlist));

  alert(`${product.name} added to wishlist!`);
}
 function BuyNow(id){
  window.location.href="checkout.html";
 }
 function openProductDetail(productId) {
  let products = JSON.parse(localStorage.getItem("allProducts")) || [];
  let product = products.find(p => p.id == productId);

  if (!product) {
    alert("Product not found!");
    return;
  }

  // Save clicked product to localStorage
  localStorage.setItem("selectedProduct", JSON.stringify(product));

  // Redirect to detail page
  window.location.href = "product-detail.html";
}
