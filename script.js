
/* =========================================
   EMIRI RESEARCH
   RESPONSIVE WEBSITE JAVASCRIPT
========================================= */


/* =========================================
   MOBILE NAVIGATION
========================================= */

const menuToggle = document.getElementById("menu-toggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {

    menuToggle.addEventListener("click", () => {

        const isOpen = navigation.classList.toggle("active");

        menuToggle.setAttribute("aria-expanded", String(isOpen));

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation" : "Open navigation"
        );

        menuToggle.textContent = isOpen ? "✕" : "☰";

    });

    navigation.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {

            navigation.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation");

            menuToggle.textContent = "☰";

        });

    });

    document.addEventListener("click", event => {

        const clickedInsideMenu = navigation.contains(event.target);
        const clickedToggle = menuToggle.contains(event.target);

        if (!clickedInsideMenu && !clickedToggle) {

            navigation.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation");

            menuToggle.textContent = "☰";

        }

    });

}


/* =========================================
   AUTOMATIC COPYRIGHT YEAR
========================================= */

const currentYear = document.getElementById("current-year");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}


/* =========================================
   RESPONSIVE COSMIC CANVAS
========================================= */

const canvas = document.getElementById("cosmic-canvas");

if (canvas) {

    const ctx = canvas.getContext("2d", {
        alpha: true
    });

    if (ctx) {

        let width = 0;
        let height = 0;
        let stars = [];
        let animationFrame = null;
        let lastFrame = 0;

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        const isSmallScreen = () => window.innerWidth <= 768;

        const random = (min, max) => {
            return Math.random() * (max - min) + min;
        };


        /* CREATE STARS */

        function createStars() {

            stars = [];

            const area = width * height;

            const density = isSmallScreen() ? 12500 : 8500;

            const maxStars = isSmallScreen() ? 65 : 150;

            const starCount = Math.min(
                maxStars,
                Math.max(25, Math.floor(area / density))
            );

            for (let i = 0; i < starCount; i++) {

                stars.push({

                    x: random(0, width),
                    y: random(0, height),

                    radius: random(0.4, 1.5),

                    opacity: random(0.2, 0.9),

                    speed: random(0.08, 0.35),

                    twinkle: random(0.005, 0.018),

                    direction: Math.random() > 0.5 ? 1 : -1

                });

            }

        }


        /* RESIZE CANVAS */

        function resizeCanvas() {

            const hero = canvas.closest(".hero");

            if (!hero) return;

            const rect = hero.getBoundingClientRect();

            width = Math.max(1, rect.width);
            height = Math.max(1, rect.height);

            /*
               Limit pixel density on mobile.
               This prevents the canvas from consuming
               excessive processing power.
            */

            const pixelRatio = Math.min(
                window.devicePixelRatio || 1,
                isSmallScreen() ? 1.25 : 1.75
            );

            canvas.width = Math.round(width * pixelRatio);
            canvas.height = Math.round(height * pixelRatio);

            canvas.style.width = "100%";
            canvas.style.height = "100%";

            ctx.setTransform(
                pixelRatio,
                0,
                0,
                pixelRatio,
                0,
                0
            );

            createStars();

            drawStaticStars();

        }


        /* DRAW STATIC BACKGROUND */

        function drawStaticStars() {

            ctx.clearRect(0, 0, width, height);

            stars.forEach(star => {

                ctx.beginPath();

                ctx.arc(
                    star.x,
                    star.y,
                    star.radius,
                    0,
                    Math.PI * 2
                );

                ctx.fillStyle = `rgba(190, 215, 255, ${star.opacity})`;

                ctx.fill();

            });

        }


        /* ANIMATE STARS */

        function animate(timestamp) {

            if (document.hidden) {
                animationFrame = null;
                return;
            }

            /*
               Limit animation to approximately
               30 frames per second on smaller screens.
            */

            const frameInterval = isSmallScreen() ? 33 : 20;

            if (timestamp - lastFrame < frameInterval) {

                animationFrame = requestAnimationFrame(animate);

                return;

            }

            lastFrame = timestamp;

            ctx.clearRect(0, 0, width, height);

            stars.forEach(star => {

                if (!reducedMotion.matches) {

                    star.y -= star.speed;

                    star.opacity += star.twinkle * star.direction;

                    if (star.opacity >= 0.95) {

                        star.opacity = 0.95;
                        star.direction = -1;

                    }

                    if (star.opacity <= 0.2) {

                        star.opacity = 0.2;
                        star.direction = 1;

                    }

                    if (star.y < 0) {

                        star.y = height;
                        star.x = random(0, width);

                    }

                }

                ctx.beginPath();

                ctx.arc(
                    star.x,
                    star.y,
                    star.radius,
                    0,
                    Math.PI * 2
                );

                ctx.fillStyle =
                    `rgba(190, 215, 255, ${star.opacity})`;

                ctx.fill();

            });

            animationFrame = requestAnimationFrame(animate);

        }


        /* START ANIMATION */

        function startAnimation() {

            if (animationFrame !== null) return;

            if (reducedMotion.matches) {

                drawStaticStars();

                return;

            }

            lastFrame = 0;

            animationFrame = requestAnimationFrame(animate);

        }


        /* STOP ANIMATION */

        function stopAnimation() {

            if (animationFrame !== null) {

                cancelAnimationFrame(animationFrame);

                animationFrame = null;

            }

        }


        /* HANDLE SCREEN VISIBILITY */

        document.addEventListener("visibilitychange", () => {

            if (document.hidden) {

                stopAnimation();

            } else {

                startAnimation();

            }

        });


        /* HANDLE SCREEN RESIZING */

        let resizeTimer;

        window.addEventListener("resize", () => {

            clearTimeout(resizeTimer);

            resizeTimer = setTimeout(() => {

                resizeCanvas();

                stopAnimation();

                startAnimation();

            }, 120);

        });


        /* HANDLE DEVICE ORIENTATION CHANGES */

        window.addEventListener("orientationchange", () => {

            setTimeout(() => {

                resizeCanvas();

                stopAnimation();

                startAnimation();

            }, 250);

        });


        /* HANDLE REDUCED MOTION SETTINGS */

        if (reducedMotion.addEventListener) {

            reducedMotion.addEventListener("change", () => {

                stopAnimation();

                drawStaticStars();

                startAnimation();

            });

        }


        /* INITIALISE */

        resizeCanvas();

        startAnimation();

    }

}
