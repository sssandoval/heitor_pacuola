const frame = document.querySelector(".image-p");

// Limites de arraste (extraídos como constantes para evitar recriação
// dos números a cada evento e deixar o código mais legível)
const DRAG_LIMIT_X = 500;
const DRAG_LIMIT_Y = 200;

if (frame) {
    let isDragging = false;
    let startX, startY;
    let currentX = 0, currentY = 0;
    let rafPending = false;

    // Aplica o transform em um único requestAnimationFrame por quadro,
    // mesmo que o mousemove dispare várias vezes no mesmo frame —
    // evita trabalho de layout/pintura redundante durante o arraste.
    function applyTransform() {
        frame.style.transform = `translate(${currentX}px, ${currentY}px)`;
        rafPending = false;
    }

    frame.addEventListener("mousedown", (e) => {
        isDragging = true;
        frame.classList.add("dragging");

        startX = e.clientX - currentX;
        startY = e.clientY - currentY;
    });

    document.addEventListener("mousemove", (e) => {
        if (!isDragging) return;

        currentX = e.clientX - startX;
        currentY = e.clientY - startY;

        // Limita o movimento
        currentX = Math.max(-DRAG_LIMIT_X, Math.min(DRAG_LIMIT_X, currentX));
        currentY = Math.max(-DRAG_LIMIT_Y, Math.min(DRAG_LIMIT_Y, currentY));

        if (!rafPending) {
            rafPending = true;
            requestAnimationFrame(applyTransform);
        }
    }, { passive: true }); // nenhum preventDefault é usado aqui, então o listener pode ser passivo

    document.addEventListener("mouseup", () => {
        if (!isDragging) return;

        isDragging = false;
        frame.classList.remove("dragging");

        currentX = 0;
        currentY = 0;

        frame.style.transform = "translate(0,0)";
    }, { passive: true });
}

const lenis = new Lenis({
    duration: 1.8,
    smoothWheel: true,
    wheelMultiplier: 1,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

const btnSobre = document.getElementById("btnSobre");
if (btnSobre) {
    btnSobre.addEventListener("click", (e) => {
        e.preventDefault();

        lenis.scrollTo("#sobre", {
            duration: 2,
            easing: (t) => 1 - Math.pow(1 - t, 4)
        });
    });
}

VanillaTilt.init(document.querySelectorAll(".project-card"), {
    max: 10,
    speed: 500,
    perspective: 1500,
    scale: 1.03,
    glare: true,
    "max-glare": 0.18,
    gyroscope: true
});

VanillaTilt.init(document.querySelectorAll(".hero-mid"), {
    max: 10,
    speed: 600,
    perspective: 1500,
    scale: 1.03,
    glare: true,
    "max-glare": 0,
    gyroscope: true
});

VanillaTilt.init(document.querySelectorAll(".stat"), {
    max: 10,
    speed: 600,
    perspective: 1500,
    scale: 1.03,
    glare: true,
    "max-glare": 0,
    gyroscope: true
});