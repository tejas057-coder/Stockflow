let products = [];

function setDate() {

    const d = new Date();

    $("date").value = new Date(
        d.getTime() - d.getTimezoneOffset() * 60000
    )
        .toISOString()
        .slice(0, 16);
}

setDate();

async function load() {

    const d = await apiRequest("/products");

    products = d.products;

    const selected = $("product").value;

    $("product").innerHTML =
        '<option value="">Select product</option>' +
        options(
            products,
            p => `${p.name} (${p.sku}) — ${p.quantityOnHand} units`
        );

    $("product").value = selected;

    $("record").disabled = false;

    preview();
}

function preview() {

    const p = products.find(
        x => x._id === $("product").value
    );

    const n = Number($("quantity").value);

    const after = p
        ? p.quantityOnHand + (
            $("type").value === "out" ? -n : n
        )
        : 0;

    $("preview").textContent = p
        ? `Available: ${p.quantityOnHand} units. Estimated resulting stock: ${after} units.`
        : "Select a product to see current stock.";
}

$("type").addEventListener("change", () => {

    const adj = $("type").value === "adjustment";

    if (adj) {

        $("quantity").removeAttribute("min");

    } else {

        $("quantity").min = "1";

    }

    $("reason").required = adj;

    preview();

});

$("product").addEventListener("change", preview);
$("quantity").addEventListener("input", preview);




bindForm("stockForm", async () => {

    const quantity = Number($("quantity").value);

    if (!Number.isSafeInteger(quantity) || quantity === 0) {

        throw new Error(
            "Enter a valid non-zero integer quantity"
        );

    }

    if (!confirm("Record this stock movement?")) {
        return;
    }

    const d = await apiRequest(
        "/stock-movements/" + $("type").value,

        "POST",

        {
            productId: $("product").value,
            quantity,
            reason: $("reason").value,
            reference: $("reference").value,

            movementDate: new Date(
                $("date").value
            ).toISOString()
        }
    );

    message(
        `Movement saved. New stock: ${d.movement.newQuantity} units.`
    );

    $("quantity").value = "";

    $("reason").value = "";

    $("reference").value = "";

    setDate();

    await load();

});

run(load);