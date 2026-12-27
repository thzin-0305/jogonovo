const themeButton = document.getElementById("theme-toggle");

function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);

    if (themeButton) {
        themeButton.textContent =
            theme === "dark" ? "☀" : "☾";

        themeButton.setAttribute(
            "aria-label",
            theme === "dark"
                ? "Ativar modo claro"
                : "Ativar modo escuro"
        );
    }

    localStorage.setItem("theo-neonio-theme", theme);
}

// Recupera a preferência salva
const savedTheme =
    localStorage.getItem("theo-neonio-theme") || "light";

setTheme(savedTheme);

// Alterna os temas
if (themeButton) {
    themeButton.addEventListener("click", () => {
        const currentTheme =
            document.documentElement.getAttribute("data-theme");

        setTheme(currentTheme === "dark" ? "light" : "dark");
    });
}
