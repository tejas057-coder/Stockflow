async function loadDashboard() {
    try {

        const data = await apiRequest("/dashboard/summary");

        const s = data.summary;

   



        $("metrics").innerHTML = `
            <article class="metric">
                <span>Products</span>
                <strong>${s.totalProducts}</strong>
            </article>

            <article class="metric">
                <span>Categories</span>
                <strong>${s.totalCategories}</strong>
            </article>

            <article class="metric">
                <span>Stock units</span>
                <strong>${s.totalStockUnits}</strong>
            </article>

            <article class="metric">
                <span>Inventory value</span>
                <strong>${money(s.totalInventoryValue)}</strong>
            </article>

            <article class="metric">
                <span>Low stock</span>
                <strong>${s.lowStockCount}</strong>
            </article>

            <article class="metric">
                <span>Out of stock</span>
                <strong>${s.outOfStockCount}</strong>
            </article>
        `;


        

        let lowStockHTML = "";

        for (const p of data.lowStockProducts) {

            lowStockHTML += `
                <tr>
                    <td>${esc(p.name)}</td>
                    <td>${esc(p.sku)}</td>
                    <td>${p.quantityOnHand}</td>
                    <td>${p.reorderLevel}</td>
                    <td>${stockBadge(p)}</td>
                </tr>
            `;
        }

        if (lowStockHTML === "") {
            lowStockHTML = `
                <tr>
                    <td colspan="5" class="muted">
                        No records found.
                    </td>
                </tr>
            `;
        }

        $("lowStock").innerHTML = lowStockHTML;


   

        let recentHTML = "";

        for (const m of data.recentMovements) {

            const quantity =
                m.newQuantity - m.previousQuantity;

            const date = m.movementDate || m.createdAt;

            recentHTML += `
                <tr>
                    <td>${esc(m.productId?.name)}</td>
                    <td>${esc(m.movementType)}</td>
                    <td>${quantity}</td>
                    <td>${esc(dateText(date))}</td>
                </tr>
            `;
        }

        if (recentHTML === "") {
            recentHTML = `
                <tr>
                    <td colspan="4" class="muted">
                        No records found.
                    </td>
                </tr>
            `;
        }

        $("recent").innerHTML = recentHTML;

    } catch (error) {

        message(error.message, true);

    }
}


loadDashboard();