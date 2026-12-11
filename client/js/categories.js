let editing = null;
let categoryList = [];

async function load() {

    const d = await apiRequest("/categories");

    categoryList = d.categories;

    rows(
        "categories",
        categoryList,
        c => `
            <tr>
                <td>${esc(c.name)}</td>
                <td>${esc(c.description)}</td>

                <td>
                    <button 
                        class="secondary"
                        data-edit="${esc(c._id)}"
                    >
                        Edit
                    </button>
                </td>
            </tr>
        `,
        3
    );
}

function clearForm() {

    editing = null;

    $("categoryForm").reset();

    $("save").textContent = "Save category";
}

$("cancel").addEventListener("click", clearForm);

$("categories").addEventListener("click", e => {

    const b = e.target.closest("[data-edit]");

    if (!b) {
        return;
    }

    const c = categoryList.find(
        x => x._id === b.dataset.edit
    );

    editing = c._id;

    $("name").value = c.name;

    $("description").value = c.description || "";

    $("save").textContent = "Update category";

    $("name").focus();
});

bindForm("categoryForm", async () => {

    await apiRequest(
        editing
            ? "/categories/" + editing
            : "/categories",

        editing ? "PATCH" : "POST",

        {
            name: $("name").value.trim(),
            description: $("description").value
        }
    );

    clearForm();

    message("Category saved");

    await load();

});

run(load);