if (!getToken()) {
    location.replace("login.html");
}

const links = [
    ["dashboard.html", "Dashboard"],
    ["products.html", "Products"],
    ["categories.html", "Categories"],
    ["stock-entry.html", "Stock entry"],
    ["movements.html", "Movement history"]
];

const current = location.pathname.split("/").pop();

$("sidebar").innerHTML = `
    <a class="brand" href="dashboard.html">
        StockFlow
    </a>

    <small>INVENTORY WORKSPACE</small>

    <nav>
        ${links.map(([url, title]) => `
            <a 
                href="${url}"
                class="${current === url ||
        (
            current === "product-form.html" &&
            url === "products.html"
        )
        ? "selected"
        : ""
    }"
            >
                ${title}
            </a>
        `).join("")}
    </nav>

    <button id="logout" class="secondary">
        Sign out
    </button>
`;

$("logout").addEventListener("click", logout);

$("menu").addEventListener("click", () => {
    $("sidebar").classList.toggle("open");
});