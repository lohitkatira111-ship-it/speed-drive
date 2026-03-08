
/* ═══════════ CURSOR ═══════════ */
const cur = document.getElementById('cur'), ring = document.getElementById('cur-ring');
let mx = 0, my = 0, rx = 0, ry = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
(function ac() {
    rx += (mx - rx) * .16; ry += (my - ry) * .16;
    cur.style.left = mx + 'px'; cur.style.top = my + 'px';
    ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    requestAnimationFrame(ac);
})();
document.querySelectorAll('button,a').forEach(el => {
    el.addEventListener('mouseenter', () => { cur.style.transform = 'translate(-50%,-50%) scale(3)'; ring.style.transform = 'translate(-50%,-50%) scale(1.5) '; });
    el.addEventListener('mouseleave', () => { cur.style.transform = 'translate(-50%,-50%) scale(1)'; ring.style.transform = 'translate(-50%,-50%) scale(1)'; });
});

/* ═══════════ CANVAS BG ═══════════ */
const C = document.getElementById('bgCanvas'), X = C.getContext('2d');
let W, H;
const resize = () => { W = C.width = innerWidth; H = C.height = innerHeight; };
resize(); addEventListener('resize', resize);

/* Aurora bands */
const AURORAS = [
    { hue: 160, sat: 100, x: .2, y: .3, w: .5, h: .25, sp: .00012, phase: 0, amp: .04 },
    { hue: 290, sat: 100, x: .4, y: .2, w: .6, h: .2, sp: .00009, phase: 2, amp: .03 },
    { hue: 330, sat: 100, x: .1, y: .35, w: .4, h: .18, sp: .00015, phase: 4, amp: .05 },
    { hue: 195, sat: 100, x: .55, y: .25, w: .5, h: .22, sp: .00011, phase: 1, amp: .035 },
    { hue: 55, sat: 90, x: .3, y: .15, w: .35, h: .15, sp: .00008, phase: 3, amp: .025 },
];

/* Stars */
const STARS = Array.from({ length: 300 }, () => ({
    x: Math.random(), y: Math.random() * 0.62,
    r: .2 + Math.random() * 1.3,
    a: Math.random(), sp: .0003 + Math.random() * .001,
    hue: Math.random() < .3 ? 160 + Math.random() * 160 : 0,
    sat: Math.random() < .3 ? '90%' : '0%'
}));

/* Particles / embers */
const EMBERS = Array.from({ length: 55 }, () => ({
    x: Math.random() * innerWidth,
    y: innerHeight * .4 + Math.random() * innerHeight * .6,
    vx: (Math.random() - .5) * .4,
    vy: -.3 - Math.random() * .8,
    r: .8 + Math.random() * 2.5,
    life: Math.random(),
    maxLife: .4 + Math.random() * .6,
    hue: [160, 290, 330, 55, 195][Math.floor(Math.random() * 5)]
}));

function drawSky(t) {
    const g = X.createLinearGradient(0, 0, 0, H * .65);
    const h = Math.sin(t * .00003) * 15;
    g.addColorStop(0, `hsl(${220 + h},60%,3%)`);
    g.addColorStop(.3, `hsl(${260 + h},50%,5%)`);
    g.addColorStop(.7, `hsl(${200 + h},40%,7%)`);
    g.addColorStop(1, `hsl(${185 + h},35%,10%)`);
    X.fillStyle = g; X.fillRect(0, 0, W, H * .65);
}

function drawStars(t) {
    STARS.forEach(s => {
        const a = .15 + .85 * Math.abs(Math.sin(t * s.sp * 100 + s.x * 200));
        X.beginPath();
        X.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        X.fillStyle = `hsl(${s.hue},${s.sat},100%,${a * .9})`;
        X.fill();
    });
}

function drawAuroras(t) {
    AURORAS.forEach(a => {
        const yOff = Math.sin(t * a.sp + a.phase) * a.amp;
        const x = a.x * W, y = (a.y + yOff) * H;
        const rg = X.createRadialGradient(x, y, 0, x, y, a.w * W);
        rg.addColorStop(0, `hsla(${a.hue},${a.sat}%,65%,.16)`);
        rg.addColorStop(.4, `hsla(${a.hue},${a.sat}%,55%,.08)`);
        rg.addColorStop(1, 'hsla(0,0%,0%,0)');
        X.save();
        X.scale(1, a.h / a.w * (H / W) * 2.5);
        X.fillStyle = rg;
        X.beginPath();
        X.ellipse(x, y / (a.h / a.w * (H / W) * 2.5), a.w * W, a.h * H, 0, 0, Math.PI * 2);
        X.fill();
        X.restore();
    });
}

function drawMountains(t) {
    // Far mountains — cyan-tinted silhouettes
    const layers = [
        {
            pts: [[0, .72], [.06, .60], [.13, .50], [.20, .57], [.28, .44], [.36, .54], [.44, .42], [.52, .51], [.60, .43], [.68, .52], [.76, .38], [.84, .50], [.92, .40], [1, .58], [1, 1], [0, 1]],
            c0: 'rgba(4,40,55,0.95)', c1: 'rgba(2,18,30,1)', yOff: .01
        },
        {
            pts: [[0, .80], [.07, .72], [.14, .65], [.22, .71], [.30, .63], [.39, .70], [.48, .60], [.57, .68], [.66, .61], [.74, .69], [.82, .59], [.90, .67], [1, .73], [1, 1], [0, 1]],
            c0: 'rgba(3,25,38,0.97)', c1: 'rgba(1,10,18,1)', yOff: .007
        },
    ];
    layers.forEach(layer => {
        X.beginPath();
        X.moveTo(0, H * layer.pts[0][1]);
        layer.pts.forEach(([px, py]) => X.lineTo(W * px, H * (py + Math.sin(t * .0003 + px * 3) * layer.yOff)));
        X.closePath();
        const g = X.createLinearGradient(0, H * .3, 0, H);
        g.addColorStop(0, layer.c0); g.addColorStop(1, layer.c1);
        X.fillStyle = g; X.fill();

        // neon rim glow on ridge
        X.beginPath();
        layer.pts.slice(0, -2).forEach(([px, py], i) => {
            const fy = H * (py + Math.sin(t * .0003 + px * 3) * layer.yOff);
            i === 0 ? X.moveTo(W * px, fy) : X.lineTo(W * px, fy);
        });
        X.strokeStyle = `rgba(0,255,231,0.06)`;
        X.lineWidth = 1.5; X.stroke();
    });

    // Ground/road base
    X.beginPath();
    X.moveTo(0, H * .88); X.lineTo(W, H * .88); X.lineTo(W, H); X.lineTo(0, H); X.closePath();
    const gg = X.createLinearGradient(0, H * .88, 0, H);
    gg.addColorStop(0, 'rgba(2,10,20,.95)'); gg.addColorStop(1, 'rgba(0,2,6,1)');
    X.fillStyle = gg; X.fill();
}

function drawRoad(t) {
    const cx = W * .5 + Math.sin(t * .0004) * W * .015;
    const vy = H * .60;
    // road surface
    X.beginPath();
    X.moveTo(cx - 8, vy); X.lineTo(cx + 8, vy);
    X.lineTo(W * .82, H); X.lineTo(W * .18, H); X.closePath();
    const rg = X.createLinearGradient(0, vy, 0, H);
    rg.addColorStop(0, 'rgba(0,255,231,0)');
    rg.addColorStop(.5, 'rgba(10,30,50,.5)');
    rg.addColorStop(1, 'rgba(0,10,25,.9)');
    X.fillStyle = rg; X.fill();

    // neon edge lines
    [[cx - 8, cx, W * .18, W * .5 - .5], [cx + 8, cx, W * .82, W * .5 + .5]].forEach(([x1, cx2, x2, xc2], si) => {
        X.beginPath();
        X.moveTo(x1, vy); X.lineTo(x2, H);
        X.strokeStyle = si === 0 ? `rgba(0,255,231,0.35)` : `rgba(255,45,120,0.25)`;
        X.lineWidth = 1.5; X.stroke();
        // glow
        X.strokeStyle = si === 0 ? `rgba(0,255,231,0.08)` : `rgba(255,45,120,0.08)`;
        X.lineWidth = 8; X.stroke();
    });

    // center dashes
    for (let i = 0; i < 16; i++) {
        const p = ((i / 16) + (t * .0007) % 1) % 1;
        const yp = vy + (H - vy) * p;
        const hw = 1 + p * 12, dh = p * 10;
        const al = p * .7;
        const hueShift = (t * .01 + p * 180) % 360;
        X.beginPath();
        X.moveTo(cx - hw, yp - dh); X.lineTo(cx + hw, yp - dh);
        X.lineTo(cx + hw, yp + dh); X.lineTo(cx - hw, yp + dh); X.closePath();
        X.fillStyle = `hsla(${hueShift},100%,70%,${al})`;
        X.fill();
    }
}

function drawEmbers(t) {
    EMBERS.forEach(e => {
        e.x += e.vx; e.y += e.vy; e.life += .004;
        if (e.life > e.maxLife || e.y < 0) {
            e.x = Math.random() * W; e.y = H;
            e.life = 0; e.maxLife = .4 + Math.random() * .6;
            e.hue = [160, 290, 330, 55, 195][Math.floor(Math.random() * 5)];
        }
        const prog = e.life / e.maxLife;
        const al = (1 - prog) * 0.7;
        X.beginPath();
        X.arc(e.x, e.y, e.r * (1 - prog * .5), 0, Math.PI * 2);
        X.fillStyle = `hsla(${e.hue},100%,70%,${al})`;
        X.fill();
    });
}

function draw(t) {
    X.clearRect(0, 0, W, H);
    drawSky(t); drawStars(t); drawAuroras(t);
    drawMountains(t); drawEmbers(t); drawRoad(t);
    requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

/* ═══════════ ROUTE MINI MAP ═══════════ */
const RC = document.getElementById('route-canvas'), RX = RC.getContext('2d');
const routePts = [[36, 155], [30, 138], [20, 120], [32, 105], [18, 88], [28, 72], [36, 58], [26, 40], [36, 22], [44, 8]];
let routeProgress = 0;
function drawRoute() {
    RX.clearRect(0, 0, 72, 160);
    // bg grid
    RX.strokeStyle = 'rgba(0,255,231,.06)'; RX.lineWidth = .5;
    for (let y = 0; y < 160; y += 20) { RX.beginPath(); RX.moveTo(0, y); RX.lineTo(72, y); RX.stroke(); }
    // full path
    RX.beginPath();
    routePts.forEach(([x, y], i) => i ? RX.lineTo(x, y) : RX.moveTo(x, y));
    RX.strokeStyle = 'rgba(0,255,231,.15)'; RX.lineWidth = 1.5; RX.stroke();
    // animated progress
    const pIdx = Math.floor(routeProgress);
    const frac = routeProgress - pIdx;
    RX.beginPath();
    routePts.slice(0, pIdx + 1).forEach(([x, y], i) => i ? RX.lineTo(x, y) : RX.moveTo(x, y));
    if (pIdx < routePts.length - 1) {
        const [ax, ay] = routePts[pIdx], [bx, by] = routePts[pIdx + 1];
        RX.lineTo(ax + (bx - ax) * frac, ay + (by - ay) * frac);
    }
    RX.strokeStyle = 'rgba(0,255,231,.9)'; RX.lineWidth = 2;
    RX.shadowColor = 'rgba(0,255,231,.8)'; RX.shadowBlur = 6; RX.stroke();
    RX.shadowBlur = 0;
    // car dot
    let dotX, dotY;
    if (pIdx < routePts.length - 1) {
        const [ax, ay] = routePts[pIdx], [bx, by] = routePts[pIdx + 1];
        dotX = ax + (bx - ax) * frac; dotY = ay + (by - ay) * frac;
    } else { [dotX, dotY] = routePts[routePts.length - 1]; }
    RX.beginPath(); RX.arc(dotX, dotY, 3, 0, Math.PI * 2);
    RX.fillStyle = 'var(--c2)'; RX.shadowColor = 'var(--c2)'; RX.shadowBlur = 10; RX.fill(); RX.shadowBlur = 0;
    routeProgress = (routeProgress + .012) % (routePts.length - 1);
    requestAnimationFrame(drawRoute);
}
requestAnimationFrame(drawRoute);

/* ═══════════ SPEEDOMETER ═══════════ */
const needle = document.getElementById('sp-needle');
const spVal = document.getElementById('sp-val');
const spArc = document.getElementById('sp-arc');
let tgtSpd = 0, curSpd = 0;
function simSpd() { tgtSpd = 40 + Math.random() * 200; setTimeout(simSpd, 1800 + Math.random() * 3000); }
setTimeout(simSpd, 3000);
// ticks
(function () {
    const g = document.getElementById('sp-ticks');
    for (let i = 0; i <= 28; i++) {
        const a = -210 + i * (240 / 28), rad = a * Math.PI / 180;
        const maj = i % 4 === 0, r1 = 58, r2 = maj ? 49 : 54;
        const x1 = 70 + r1 * Math.cos(rad), y1 = 70 + r1 * Math.sin(rad);
        const x2 = 70 + r2 * Math.cos(rad), y2 = 70 + r2 * Math.sin(rad);
        const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        l.setAttribute('x1', x1); l.setAttribute('y1', y1);
        l.setAttribute('x2', x2); l.setAttribute('y2', y2);
        l.setAttribute('stroke', maj ? 'rgba(0,255,231,.5)' : 'rgba(0,255,231,.18)');
        l.setAttribute('stroke-width', maj ? '1.5' : '0.8');
        g.appendChild(l);
    }
})();
function updateSpd() {
    curSpd += (tgtSpd - curSpd) * .025;
    const pct = curSpd / 240;
    needle.setAttribute('transform', `rotate(${-210 + pct * 240} 70 70)`);
    spVal.textContent = Math.round(curSpd);
    spArc.setAttribute('stroke-dasharray', `${pct * 240} 366`);
    requestAnimationFrame(updateSpd);
}
requestAnimationFrame(updateSpd);

/* ═══════════ TELEMETRY ═══════════ */
const headings = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
let hIdx = 15;
function updateTelem() {
    document.getElementById('t-elev').textContent = (3200 + Math.round(Math.sin(Date.now() * .001) * 642)) + 'm';
    hIdx = (hIdx + Math.round(Math.random() * 3) - 1 + 16) % 16;
    document.getElementById('t-head').textContent = headings[hIdx];
    document.getElementById('t-temp').textContent = ((-8 + Math.round(Math.random() * 4))) + '°C';
    const sigs = ['●●●●', '●●●○', '●●○○', '●●●●'];
    document.getElementById('t-sig').textContent = sigs[Math.floor(Math.random() * sigs.length)];
    setTimeout(updateTelem, 2000 + Math.random() * 2000);
}
setTimeout(updateTelem, 3000);

/* ═══════════ STATS COUNTERS ═══════════ */
function counter(id, end, dur, dec = 0) {
    const el = document.getElementById(id); let s = 0;
    const step = end / (dur / 16);
    const t = setInterval(() => {
        s = Math.min(s + step, end);
        el.textContent = dec ? s.toFixed(dec) : Math.round(s);
        if (s >= end) clearInterval(t);
    }, 16);
}
setTimeout(() => {
    counter('s-elev', 3842, 2000);
    counter('s-dist', 127, 1800);
    counter('s-turns', 48, 1500);
    counter('s-time', 6, 1200, 1);
}, 2300);

/* ═══════════ LIVE TIME ═══════════ */
function tick() {
    const n = new Date();
    const h = String(n.getHours()).padStart(2, '0');
    const m = String(n.getMinutes()).padStart(2, '0');
    const s = String(n.getSeconds()).padStart(2, '0');
    document.getElementById('live-time').textContent = `${h}:${m}:${s} GMT+1`;
}
tick(); setInterval(tick, 1000);

/* ═══════════ PARALLAX CARD ═══════════ */
const card = document.getElementById('mainCard');
document.addEventListener('mousemove', e => {
    const dx = (e.clientX / W - .5) * 14;
    const dy = (e.clientY / H - .5) * 8;
    card.style.transform = `perspective(900px) rotateY(${dx}deg) rotateX(${-dy}deg)`;
});

/* ═══════════ BUTTON RIPPLE ═══════════ */
document.querySelector('.btn-main').addEventListener('click', function (e) {
    const r = document.createElement('span');
    const rc = this.getBoundingClientRect();
    Object.assign(r.style, {
        position: 'absolute', borderRadius: '50%',
        width: '8px', height: '8px',
        background: 'rgba(255,255,255,0.4)',
        left: (e.clientX - rc.left - 4) + 'px',
        top: (e.clientY - rc.top - 4) + 'px',
        transform: 'scale(0)',
        animation: 'rpl .7s linear forwards',
        pointerEvents: 'none'
    });
    this.appendChild(r);
    if (!document.getElementById('rpl-style')) {
        const st = document.createElement('style');
        st.id = 'rpl-style';
        st.textContent = '@keyframes rpl{to{transform:scale(40);opacity:0}}';
        document.head.appendChild(st);
    }
    setTimeout(() => r.remove(), 800);
});
