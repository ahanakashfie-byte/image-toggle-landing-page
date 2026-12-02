gsap.registerPlugin(Flip);

const desk = document.querySelector(".desk");
const header = document.querySelector(".header");
const items = gsap.utils.toArray(".item");
const flipTargets = [header, ...items];
const switches = document.querySelectorAll(".modes button");

let activeMode = "chaos";
let alignmentDelay;

const transitionDuration = 1.25;
const transitionStagger = 0.1;
const alignmentDuration = (transitionDuration + transitionStagger) / 2;

const itemSizes = {
    light: 150,
    bear: 225,
    cd: 280,
    error: 200,
    music: 300,
    notebook: 350,
    paper: 225,
    pen: 250,
    piano: 375,
    roll: 150,
    file: 160,
};

const arrangements = {
    chaos: {
        header: {
            x: 50, y: 47.5, center: true
        },
        items: [
            { id: "light", x: 2.5, y: 2.5, rotation: -10 },
            { id: "bear", x: 20, y: 15, rotation: 5 },
            { id: "cd", x: 72.5, y: 5, rotation: 0 },
            { id: "error", x: 72.5, y: 75, rotation: 0 },
            { id: "music", x: 70, y: 50, rotation: 15 },
            { id: "notebook", x: 90, y: 50, rotation: 5 },
            { id: "paper", x: 2.5, y: 45, rotation: -10 },
            { id: "pen", x: 9.5, y: 55, rotation: 15 },
            { id: "piano", x: 5, y: 15, rotation: 10 },
            { id: "roll", x: -2.5, y: 65, rotation: -35 },
            { id: "file", x: 65, y: 28, rotation: -5 },
        ],
    },

    cleanup: {
        header: {
            x: 70, y: 45, center: false,
    
        },
        
        items: [
            { id: "light", x: 89.5, y: 5, rotation: -10 },
            { id: "bear", x: 64.5, y: 6, rotation: 0 },
            { id: "cd", x: 0, y: 47.5, rotation: 0 },
            { id: "error", x: 63.5, y: 23, rotation: 0 },
            { id: "music", x: 34.5, y: 59, rotation: 0 },
            { id: "notebook", x: 24.5, y: 33, rotation: 0 },
            { id: "paper", x: -6, y: 3.5, rotation: 0 },
            { id: "pen", x: 82.5, y: 66, rotation: 0 },
            { id: "piano", x: 9, y: -3.5, rotation: 0 },
            { id: "roll", x: 60, y: 65.5, rotation: 0 },
            { id: "file", x: 36.5, y: 5.5, rotation: 0 },
        ],
    },

    book: {
        header: {
            x: 50, y: 47.5, center: true
        },
        items: [
            { id: "light", x: 45, y: 0.5, rotation: 20 },
            { id: "bear", x: 65, y: 70, rotation: 25 },
            { id: "cd", x: 27.5, y: 15, rotation: 10 },
            { id: "error", x: 75, y: 35, rotation: 0 },
            { id: "music", x: 30, y: 57.5, rotation: 10 },
            { id: "notebook", x: 25, y: 40, rotation: 10 },
            { id: "paper", x: 30, y: 7.5, rotation: 30 },
            { id: "pen", x: 50, y: 50, rotation: -5 },
            { id: "piano", x: 10, y: 10, rotation: -30 },
            { id: "roll", x: 16.5, y: 50, rotation: -20 },
            { id: "file", x: 57.5, y: 20, rotation: 10 },
        ],
    },
};

function setLayout(mode) {
    const deskWidth = desk.offsetWidth;
    const deskHeight = desk.offsetHeight;
    const layout = arrangements[mode];

    if (!layout) return;

    const isMobile = deskWidth < 1000;
    const offsetX = layout.header.center ? header.offsetWidth / 2 : 0;
    const offsetY = layout.header.center ? header.offsetHeight / 2 : 0;
    const headerX = isMobile ? 50 : layout.header.x;
    const headerY = isMobile ? 47.5 : layout.header.y;

    gsap.set(header, {
        x: (headerX / 100) * deskWidth - offsetX,
        y: (headerY / 100) * deskHeight - offsetY,
        rotation: 0,
    });

    layout.items.forEach(({ id, x, y, rotation }) => {
        gsap.set(`#${id}`, {
            width: itemSizes[id],
            height: itemSizes[id],
            x: (x / 100) * deskWidth,
            y: (y / 100) * deskHeight,
            rotation,
        });
    });
}

function animateHeaderAlignment(mode, duration) {
    const isCleanup = mode === "cleanup";
    const offsets = Array.from(header.children).map((child) => {
        const range = document.createRange();
        range.selectNodeContents(child);
        const lineRects = Array.from(range.getClientRects());
        const offset = lineRects.length
            ? lineRects.reduce(
                (total, rect) => total + (child.clientWidth - rect.width) / 2,
                0
            ) / lineRects.length
            : 0;

        return { child, offset };
    });

    header.classList.toggle("header--right", isCleanup);

    offsets.forEach(({ child, offset }) => {
        gsap.fromTo(
            child,
            { x: isCleanup ? -offset : offset },
            {
                x: 0,
                duration,
                ease: "power3.inOut",
                overwrite: true,
            }
        );
    });
}

function switchMode(mode) {
    if (mode === activeMode) return;

    if (alignmentDelay) alignmentDelay.kill();

    const state = Flip.getState(flipTargets);
    setLayout(mode);

    Flip.from(state, {
        duration: transitionDuration,
        ease: "power3.inOut",
        stagger: { amount: transitionStagger, from: "center" },
        absolute: true,
        onStart: () => {
            alignmentDelay = gsap.delayedCall(
                alignmentDuration,
                () => {
                    if (activeMode === mode) {
                        animateHeaderAlignment(mode, alignmentDuration);
                    }
                }
            );
        },
    });

    activeMode = mode;
}

setLayout("chaos");

switches.forEach((btn)=> {
    btn.addEventListener("click", () =>{
        switches.forEach((b) => b.classList.remove("active") );
        btn.classList.add("active");
        switchMode(btn.dataset.mode);
    });
});

window.addEventListener("resize", () => setLayout(activeMode));