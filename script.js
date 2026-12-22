"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const root = document.documentElement;
    const themeToggle = document.querySelector(".theme-toggle");
    const menuToggle = document.querySelector(".menu-toggle");
    const navLinks = document.querySelector("#nav-links");

    const themeStorageKey = "harika-portfolio-theme";
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );
    const mobileLayout = window.matchMedia("(max-width: 680px)");

    let savedTheme = null;

    function readSavedTheme() {
        try {
            const value = localStorage.getItem(themeStorageKey);

            if (value === "light" || value === "dark") {
                return value;
            }
        } catch (error) {
            // The page still works if browser storage is unavailable.
        }

        return null;
    }

    function saveTheme(theme) {
        try {
            localStorage.setItem(themeStorageKey, theme);
        } catch (error) {
            // Theme switching remains available for this visit.
        }
    }

    function applyTheme(theme) {
        const isDark = theme === "dark";

        root.dataset.theme = theme;

        themeToggle.textContent = isDark ? "Light mode" : "Dark mode";
        themeToggle.setAttribute(
            "aria-label",
            isDark ? "Switch to light mode" : "Switch to dark mode"
        );
    }

    savedTheme = readSavedTheme();

    applyTheme(
        savedTheme || (systemTheme.matches ? "dark" : "light")
    );

    themeToggle.addEventListener("click", () => {
        const nextTheme =
            root.dataset.theme === "dark" ? "light" : "dark";

        savedTheme = nextTheme;

        applyTheme(nextTheme);
        saveTheme(nextTheme);
    });

    systemTheme.addEventListener("change", (event) => {
        if (!savedTheme) {
            applyTheme(event.matches ? "dark" : "light");
        }
    });

    window.addEventListener("storage", (event) => {
        if (
            event.key === themeStorageKey ||
            event.key === null
        ) {
            savedTheme = readSavedTheme();

            applyTheme(
                savedTheme || (systemTheme.matches ? "dark" : "light")
            );
        }
    });

    function closeMenu() {
        navLinks.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.textContent = "Menu";
    }

    function openMenu() {
        navLinks.classList.add("is-open");
        menuToggle.setAttribute("aria-expanded", "true");
        menuToggle.textContent = "Close";
    }

    menuToggle.addEventListener("click", () => {
        const isOpen =
            menuToggle.getAttribute("aria-expanded") === "true";

        if (isOpen) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            closeMenu();
        });
    });

    document.addEventListener("keydown", (event) => {
        if (
            event.key === "Escape" &&
            menuToggle.getAttribute("aria-expanded") === "true"
        ) {
            closeMenu();
            menuToggle.focus();
        }
    });

    document.addEventListener("click", (event) => {
        if (
            !navLinks.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            closeMenu();
        }
    });

    mobileLayout.addEventListener("change", () => {
        closeMenu();
    });

    const revealElements = document.querySelectorAll(".reveal");
    let observer = null;

    function showAllElements() {
        if (observer) {
            observer.disconnect();
            observer = null;
        }

        revealElements.forEach((element) => {
            element.classList.remove("reveal-ready");
            element.classList.add("is-visible");
        });
    }

    function initializeScrollReveal() {
        if (
            reducedMotion.matches ||
            !("IntersectionObserver" in window)
        ) {
            showAllElements();
            return;
        }

        if (observer) {
            observer.disconnect();
        }

        observer = new IntersectionObserver(
            (entries, currentObserver) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        currentObserver.unobserve(entry.target);
                    }
                });
            },
            {
                root: null,
                rootMargin: "0px 0px 30px 0px",
                threshold: 0.08
            }
        );

        revealElements.forEach((element) => {
            if (!element.classList.contains("is-visible")) {
                element.classList.add("reveal-ready");
                observer.observe(element);
            }
        });
    }

    initializeScrollReveal();

    reducedMotion.addEventListener("change", () => {
        if (reducedMotion.matches) {
            showAllElements();
        } else {
            initializeScrollReveal();
        }
    });
});