const id = new URLSearchParams(location.search).get("id");

run(async () => {

    const d = await apiRequest("/categories");

    $("category").innerHTML += options(d.categories);

    if (id) {

        const { product: p } = await apiRequest(
            "/products/" + encodeURIComponent(id)
        );

        $("name").value = p.name;

        $("sku").value = p.sku;

        $("category").value = p.categoryId?._id || p.categoryId;

        $("price").value = p.unitPrice;

        $("reorder").value = p.reorderLevel;

        $("description").value = p.description || "";

        $("opening").hidden = true;

        $("quantity").disabled = true;
    }

    $("save").disabled = false;

});

bindForm("productForm", async () => {

    const body = {
        name: $("name").value.trim(),
        sku: $("sku").value.trim(),
        categoryId: $("category").value,
        unitPrice: Number($("price").value),
        reorderLevel: Number($("reorder").value),
        description: $("description").value
    };

    if (!id) {
        body.quantityOnHand = Number($("quantity").value);
    }

    await apiRequest(
        id
            ? "/products/" + encodeURIComponent(id)
            : "/products",

        id ? "PATCH" : "POST",

        body
    );

    location.href = "products.html";

});