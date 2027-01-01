/**
 * Pratoy Barua Portfolio — Minimal Interactions
 * Handles persistent Dark/Light theme toggle, mobile menu toggle,
 * active nav highlighting, and subtle fade-in reveals.
 */

(function () {
    "use strict";

    const THEME_STORAGE_KEY = "portfolio-theme";
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ----------------------------------------------------------------------
       1. DARK / LIGHT THEME TOGGLE (DEFAULT: DARK, PERSISTED IN LOCALSTORAGE)
       ---------------------------------------------------------------------- */
    const themeToggle = document.getElementById("theme-toggle");

    const getStoredTheme = () => {
        try {
            const saved = localStorage.getItem(THEME_STORAGE_KEY);
            return saved === "light" || saved === "dark" ? saved : "dark";
        } catch (error) {
            return "dark";
        }
    };

    const applyTheme = (theme) => {
        const normalized = theme === "light" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", normalized);

        if (themeToggle) {
            const isLight = normalized === "light";
            themeToggle.setAttribute("aria-pressed", String(isLight));
            themeToggle.setAttribute(
                "aria-label",
                isLight ? "Switch to dark mode" : "Switch to light mode"
            );
        }
    };

    // Sync button ARIA state with the pre-rendered theme attribute
    applyTheme(document.documentElement.getAttribute("data-theme") || getStoredTheme());

    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            const current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
            const next = current === "light" ? "dark" : "light";
            applyTheme(next);
            try {
                localStorage.setItem(THEME_STORAGE_KEY, next);
            } catch (error) {
                // Ignore storage write errors (e.g., restricted privacy modes)
            }
        });
    }

    /* ----------------------------------------------------------------------
       2. MOBILE NAVIGATION TOGGLE
       ---------------------------------------------------------------------- */
    const navToggle = document.getElementById("nav-toggle");
    const primaryNav = document.getElementById("primary-nav");

    if (navToggle && primaryNav) {
        const closeMenu = () => {
            navToggle.setAttribute("aria-expanded", "false");
            primaryNav.classList.remove("is-open");
        };

        navToggle.addEventListener("click", () => {
            const expanded = navToggle.getAttribute("aria-expanded") === "true";
            navToggle.setAttribute("aria-expanded", String(!expanded));
            primaryNav.classList.toggle("is-open", !expanded);
        });

        primaryNav.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") closeMenu();
        });

        document.addEventListener("click", (event) => {
            if (
                primaryNav.classList.contains("is-open") &&
                !primaryNav.contains(event.target) &&
                !navToggle.contains(event.target)
            ) {
                closeMenu();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth >= 1024 && primaryNav.classList.contains("is-open")) {
                closeMenu();
            }
        });
    }

    /* ----------------------------------------------------------------------
       3. ACTIVE NAV LINK ON SCROLL
       ---------------------------------------------------------------------- */
    const sections = document.querySelectorAll("main section[id]");
    const navLinks = document.querySelectorAll('.nav-menu .nav-link[href^="#"]');

    if (sections.length && navLinks.length && "IntersectionObserver" in window) {
        const navObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const id = entry.target.getAttribute("id");
                    navLinks.forEach((link) => {
                        link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
                    });
                });
            },
            {
                rootMargin: "-30% 0px -60% 0px",
                threshold: 0,
            }
        );

        sections.forEach((section) => navObserver.observe(section));
    }

    /* ----------------------------------------------------------------------
       4. SUBTLE FADE-IN REVEALS (RESPECTS PREFERS-REDUCED-MOTION)
       ---------------------------------------------------------------------- */
    const fadeEls = document.querySelectorAll(".fade-in");

    if (fadeEls.length && !prefersReducedMotion && "IntersectionObserver" in window) {
        document.documentElement.classList.add("js-ready");

        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.02,
                rootMargin: "0px 0px -16px 0px",
            }
        );

        fadeEls.forEach((el) => revealObserver.observe(el));
    }
})();
