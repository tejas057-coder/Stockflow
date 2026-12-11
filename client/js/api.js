const API_URL = "http://localhost:5000/api" || "https://stockflow-6tcf.onrender.com/";

const getToken = () => sessionStorage.getItem("token");

function logout() {
    sessionStorage.removeItem("token");
    location.replace("login.html");
}

async function apiRequest(endpoint, method = "GET", body) {
    const headers = {
        "Content-Type": "application/json"
    };

    if (getToken()) {
        headers.Authorization = `Bearer ${getToken()}`;
    }

    const response = await fetch(API_URL + endpoint, {
        method,
        headers,
        ...(body !== undefined
            ? { body: JSON.stringify(body) }
            : {})
    });

    const data = await response.json();

    if (response.status === 401 && endpoint !== "/auth/login") {
        logout();
        throw new Error("Session expired");
    }

    if (!response.ok || data.success === false) {
        throw new Error(data.message || "Request failed");
    }

    return data;
}

const $ = id => document.getElementById(id);

const esc = value =>
    String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));

const money = n =>
    Number(n).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });

const dateText = d =>
    new Date(d).toLocaleString("en-IN");

function message(text, error = false) {
    const el = $("message");

    el.textContent = text;

    el.className = error
        ? "message error"
        : "message success";
}

async function run(fn) {
    try {
        await fn();
    } catch (e) {
        message(e.message, true);
    }
}

function bindForm(id, fn) {
    $(id).addEventListener("submit", async e => {
        e.preventDefault();

        const b =
            e.submitter ||
            $(id).querySelector('button[type=submit]');

        if (b) {
            b.disabled = true;
        }

        try {
            await run(fn);
        } finally {
            if (b) {
                b.disabled = false;
            }
        }
    });
}

function options(items, label = x => x.name) {
    return items
        .map(x => 
            `<option value="${esc(x._id)}">${esc(label(x))}</option>`
        )
        .join("");
}

function status(p) {
    return p.quantityOnHand === 0
        ? "out-of-stock"
        : p.quantityOnHand <= p.reorderLevel
            ? "low-stock"
            : "in-stock";
}

function stockBadge(p) {
    const s = status(p);

    return `<span class="badge ${s}">${s.replaceAll("-", " ")}</span>`;
}

function rows(id, data, render, cols) {
    $(id).innerHTML = data.length
        ? data.map(render).join("")
        : `<tr><td colspan="${cols}" class="muted">No records found.</td></tr>`;
}