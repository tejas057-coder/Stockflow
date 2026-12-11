// 1. Load all products

async function loadProducts() {

    try {

        const search = $("search").value;
        const status = $("status").value;
        const active = $("active").value;
        const category = $("category").value;

        // Create query parameters
        const q = new URLSearchParams();

        q.set("search", search);
        q.set("status", status);
        q.set("active", active);

        if (category) {
            q.set("category", category);
        }

        // Get products from backend
        const data = await apiRequest("/products?" + q);

        let html = "";

        // Display each product
        for (const p of data.products) {

            let stockStatus;
            let archiveButton = "";

            if (p.active) {
                stockStatus = stockBadge(p);
                archiveButton = `
                    <button class="danger"
                        data-archive="${esc(p._id)}">
                        Archive
                    </button>
                `;

            } else {
                stockStatus = "Archived";
            }

            html += `
                <tr>
                    <td>${esc(p.name)}</td>
                    <td>${esc(p.sku)}</td>
                    <td>${esc(p.categoryId?.name)}</td>
                    <td>${money(p.unitPrice)}</td>
                    <td>${p.quantityOnHand}</td>
                    <td>${stockStatus}</td>

                    <td>
                        <div class="actions">

                            <a class="button secondary"
                               href="product-form.html?id=${encodeURIComponent(p._id)}">
                                Edit
                            </a>

                            ${archiveButton}

                        </div>
                    </td>
                </tr>
            `;
        }

        // If no products are available
        if (data.products.length === 0) {
            html = `
                <tr>
                    <td colspan="7" class="muted">
                        No records found.
                    </td>
                </tr>
            `;
        }
        $("products").innerHTML = html;

    } catch (error) {

        message(error.message, true);

    }
}


// 2. Filter button
$("filter").addEventListener("click", function () {

    loadProducts();

});


// 3. Search using Enter key
$("search").addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        loadProducts();
    }
});


// 4. Archive product
async function archiveProduct(id) {
    const answer = confirm(
        "Archive this product? Its history will remain."
    );
    if (answer === false) {
        return;
    }

    try {
        await apiRequest(
            "/products/" + encodeURIComponent(id) + "/archive",
            "PATCH"
        );
        message("Product archived");
        await loadProducts();

    } catch (error) {
        message(error.message, true);
    }
}


// 5. Handle archive button click

$("products").addEventListener("click", async function (e) {
    const button = e.target.closest("[data-archive]");
    if (button) {
        const id = button.dataset.archive;
        button.disabled = true;

        try {
            await archiveProduct(id);
        } finally {
            button.disabled = false;
        }
    }
});

// 6. Load categories
async function loadCategories() {
    try {
        const data = await apiRequest("/categories");
        let html = "";
        for (const c of data.categories) {
            html += `
                <option value="${esc(c._id)}">
                    ${esc(c.name)}
                </option>
            `;
        }
        $("category").innerHTML += html;

    } catch (error) {
        message(error.message, true);
        throw error;
    }
}


async function init() {

    try {
        await loadCategories();
        await loadProducts();
    } catch (error) {
        message(error.message, true);
    }
}

init();