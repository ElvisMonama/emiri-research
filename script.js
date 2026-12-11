
document.addEventListener("DOMContentLoaded", function () {

    /* =================================
       MOBILE NAVIGATION
    ================================= */

    const menuToggle = document.getElementById("menu-toggle");
    const navigation = document.getElementById("navigation");

    if (menuToggle && navigation) {

        menuToggle.addEventListener("click", function () {

            const isOpen = navigation.classList.toggle("active");

            menuToggle.setAttribute("aria-expanded", isOpen);
            menuToggle.innerHTML = isOpen ? "&times;" : "☰";

        });

        navigation.querySelectorAll("a").forEach(function (link) {

            link.addEventListener("click", function () {

                navigation.classList.remove("active");

                menuToggle.setAttribute("aria-expanded", "false");
                menuToggle.innerHTML = "☰";

            });

        });
    }


    /* =================================
       COPYRIGHT YEAR
    ================================= */

    const year = document.getElementById("current-year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }


    /* =================================
       COSMIC UNIVERSE ANIMATION
    ================================= */

    const canvas = document.getElementById("cosmic-canvas");

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) return;

    let width;
    let height;
    let stars = [];
    let particles = [];
    let animationFrame;

    const isMobile = window.innerWidth <= 768;

    const starCount = isMobile ? 65 : 120;
    const particleCount = isMobile ? 24 : 48;

    /* RESIZE CANVAS */

    function resizeCanvas() {

        const hero = canvas.parentElement;

        width = hero.clientWidth;
        height = hero.clientHeight;

        const pixelRatio = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        canvas.width = width * pixelRatio;
        canvas.height = height * pixelRatio;

        ctx.setTransform(
            pixelRatio, 0, 0,
            pixelRatio, 0, 0
        );

        createStars();
        createParticles();
    }


    /* CREATE STARS */

    function createStars() {

        stars = [];

        for (let i = 0; i < starCount; i++) {

            stars.push({

                x: Math.random() * width,
                y: Math.random() * height,

                radius: Math.random() * 1.5 + 0.3,

                opacity: Math.random() * 0.7 + 0.2,

                speed: Math.random() * 0.25 + 0.05,

                phase: Math.random() * Math.PI * 2

            });
        }
    }


    /* CREATE GEOMETRIC PARTICLES */

    function createParticles() {

        particles = [];

        for (let i = 0; i < particleCount; i++) {

            particles.push({

                x: Math.random() * width,
                y: Math.random() * height,

                vx: (Math.random() - 0.5) * 0.35,
                vy: (Math.random() - 0.5) * 0.35,

                radius: Math.random() * 1.8 + 1

            });
        }
    }


    /* DRAW STARFIELD */

    function drawStars(time) {

        stars.forEach(function (star) {

            const twinkle =
                0.5 + Math.sin(time * 0.001 + star.phase) * 0.3;

            ctx.beginPath();

            ctx.arc(
                star.x,
                star.y,
                star.radius,
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                "rgba(190, 225, 255, " +
                star.opacity * twinkle +
                ")";

            ctx.fill();

            star.y -= star.speed;

            if (star.y < 0) {
                star.y = height;
                star.x = Math.random() * width;
            }

        });
    }


    /* DRAW ORBITAL GEOMETRY */

    function drawOrbits(time) {

        const centerX = width * 0.72;
        const centerY = height * 0.5;

        const baseRadius = Math.min(width, height) * 0.22;

        ctx.save();

        ctx.translate(centerX, centerY);

        ctx.rotate(time * 0.00008);

        const orbitAngles = [0, 60, 120];

        orbitAngles.forEach(function (angle) {

            ctx.save();

            ctx.rotate(angle * Math.PI / 180);

            ctx.beginPath();

            ctx.ellipse(
                0,
                0,
                baseRadius * 1.6,
                baseRadius * 0.55,
                0,
                0,
                Math.PI * 2
            );

            ctx.strokeStyle =
                "rgba(60, 170, 255, 0.25)";

            ctx.lineWidth = 1;

            ctx.stroke();

            ctx.restore();

        });

        /* Central glowing point */

        const glow = ctx.createRadialGradient(
            0, 0, 1,
            0, 0, baseRadius * 0.65
        );

        glow.addColorStop(
            0,
            "rgba(50, 180, 255, 0.18)"
        );

        glow.addColorStop(
            1,
            "rgba(0, 30, 100, 0)"
        );

        ctx.fillStyle = glow;

        ctx.beginPath();

        ctx.arc(
            0,
            0,
            baseRadius * 0.65,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.restore();
    }


    /* DRAW POLYGONAL NETWORK */

    function drawGeometry() {

        for (let i = 0; i < particles.length; i++) {

            const particle = particles[i];

            particle.x += particle.vx;
            particle.y += particle.vy;

            if (particle.x < 0 || particle.x > width) {
                particle.vx *= -1;
            }

            if (particle.y < 0 || particle.y > height) {
                particle.vy *= -1;
            }

            /* Draw geometric points */

            ctx.beginPath();

            ctx.arc(
                particle.x,
                particle.y,
                particle.radius,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = "rgba(65, 190, 255, 0.8)";

            ctx.fill();

            /* Connect nearby points */

            for (let j = i + 1; j < particles.length; j++) {

                const other = particles[j];

                const dx = particle.x - other.x;
                const dy = particle.y - other.y;

                const distance = Math.sqrt(
                    dx * dx + dy * dy
                );

                const maxDistance = isMobile ? 105 : 145;

                if (distance < maxDistance) {

                    const opacity =
                        (1 - distance / maxDistance) * 0.35;

                    ctx.beginPath();

                    ctx.moveTo(
                        particle.x,
                        particle.y
                    );

                    ctx.lineTo(
                        other.x,
                        other.y
                    );

                    ctx.strokeStyle =
                        "rgba(55, 160, 255, " + opacity + ")";

                    ctx.lineWidth = 0.8;

                    ctx.stroke();

                }
            }
        }
    }


    /* MAIN ANIMATION LOOP */

    function animate(time) {

        ctx.clearRect(0, 0, width, height);

        drawStars(time);

        drawOrbits(time);

        drawGeometry();

        animationFrame = requestAnimationFrame(animate);
    }


    /* START ANIMATION */

    resizeCanvas();

    animationFrame = requestAnimationFrame(animate);

    window.addEventListener("resize", function () {

        cancelAnimationFrame(animationFrame);

        resizeCanvas();

        animationFrame = requestAnimationFrame(animate);

    });

});
