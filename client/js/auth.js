if (getToken()) {
    location.replace("dashboard.html");
}

bindForm("loginForm", async () => {
    const email = $("email").value.trim();
    const password = $("password").value;

    const data = await apiRequest("/auth/login", "POST", {
        email,
        password
    });

    sessionStorage.setItem("token", data.token);
    location.replace("dashboard.html");
});
