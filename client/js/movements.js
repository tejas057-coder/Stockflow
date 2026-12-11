async function load() {

    const q = new URLSearchParams({
        type: $("type").value
    });

    if ($("product").value) {

        q.set(
            "productId",
            $("product").value
        );

    }

    if ($("from").value) {

        q.set(
            "from",
            new Date(
                $("from").value + "T00:00:00"
            ).toISOString()
        );

    }

    if ($("to").value) {

        q.set(
            "to",
            new Date(
                $("to").value + "T23:59:59.999"
            ).toISOString()
        );

    }

    const d = await apiRequest("/stock-movements?" + q);

    rows(
        "movements",
        d.movements,
        m => `
            <tr>

                <td>
                    ${esc(dateText(m.movementDate || m.createdAt))}
                </td>

                <td>
                    ${esc(m.productId?.name)}
                    ${m.productId?.active === false ? "(archived)" : ""}
                </td>

                <td>${esc(m.movementType)}</td>

                <td>${m.newQuantity - m.previousQuantity}</td>

                <td>${m.previousQuantity}</td>

                <td>${m.newQuantity}</td>

                <td>${esc(m.reason)}</td>

                <td>${esc(m.reference)}</td>

                <td>${esc(m.performedBy?.name)}</td>

            </tr>
        `,
        9
    );
}

bindForm("filters", load);

run(async () => {

    const d = await apiRequest("/products?active=all");

    $("product").innerHTML += options(
        d.products,
        p => p.name + (p.active ? "" : " (archived)")
    );

    await load();

});