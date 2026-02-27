const throttle = (fn, delay) => {
    let last = 0;
    return (...args) => {
        const now = Date.now();
        if (now - last >= delay) {
            fn(...args);
            last = now;
        }
    };
};

// 1. Loading Sequence with enhanced effects
window.addEventListener('load', () => {
    const loadFill = document.getElementById('load-fill');
    const loadingScreen = document.getElementById('loading-screen');

    // Animate the load bar
    let progress = 0;
    const loadInterval = setInterval(() => {
        progress += Math.random() * 35;
        if (progress > 100) progress = 100;
        loadFill.style.width = `${progress}%`;

        if (progress === 100) {
            clearInterval(loadInterval);
            // Wait a bit before fading
            setTimeout(() => {
                loadingScreen.style.opacity = '0';
                setTimeout(() => {
                    loadingScreen.remove();
                }, 800);
            }, 300);
        }
    }, 100);
});

// 2. Responsive HUD with extra info
const updateHUD = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    document.getElementById('res-val').innerText = `${width}x${height}`;

    let label = width < 768 ? "MOBILE" : width < 1024 ? "TABLET" : "DESKTOP";
    document.getElementById('dev-label').innerText = label;
};

window.addEventListener('resize', throttle(updateHUD, 200));
updateHUD();

// 3. Quest Logic - Enhanced
const knight = document.getElementById('knight-container');
let knightHP = 100; // percentage
const knightHPFill = document.getElementById('knight-hp-fill');

const handleScroll = () => {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? (scrollY / maxScroll) * 100 : 0;
    document.getElementById('progress-bar').style.width = `${Math.min(progress, 100)}%`;

    // Boss Alert Trigger when Flame Wraith is defeated
    const wraithSection = document.querySelector('[data-monster="wraith"]');
    const alert = document.getElementById('boss-alert');

    if (wraithSection && wraithSection.classList.contains('defeated')) {
        if (alert.classList.contains('hidden')) {
            alert.classList.remove('hidden');
        }
    } else {
        if (!alert.classList.contains('hidden')) {
            alert.classList.add('hidden');
        }
    }

    // Unlock sections when they cross the knight's vertical center
    const kRect = knight.getBoundingClientRect();
    const knightY = kRect.top + kRect.height / 2;

    document.querySelectorAll('.level').forEach(section => {
        if (section.classList.contains('unlocked')) return;
        const rect = section.getBoundingClientRect();
        const sectionTop = rect.top;
        const sectionBottom = rect.bottom;

        // check if knightY is within section bounds
        if (knightY >= sectionTop && knightY <= sectionBottom) {
            section.classList.add('unlocked');
            if (section.dataset.monster) {
                // first let monster attack
                monsterAttack(section);
                // then calculate distance and hit knight
                const sectionCenter = sectionTop + rect.height / 2;
                const distance = Math.abs(sectionCenter - knightY);
                const baseDelay = 300;
                const extra = (distance / window.innerHeight) * 800;
                setTimeout(() => executeAttack(section), baseDelay + extra + 200);
            }
        }
    });
};

const monsterAttack = (section) => {
    const sticker = section.querySelector('.monster-sticker');

    // monster animation (lunges toward knight)
    if (sticker) {
        sticker.classList.add('attack');
        setTimeout(() => sticker.classList.remove('attack'), 400);
    }

    // knight hit effect
    knight.classList.add('hit-impact');
    setTimeout(() => knight.classList.remove('hit-impact'), 150);

    // reduce HP but never below 20%
    knightHP = Math.max(20, knightHP - 15);
    knightHPFill.style.width = `${knightHP}%`;
};

const executeAttack = (section) => {
    const body = document.body;
    const hpFill = section.querySelector('.hp-fill');
    const isBoss = section.dataset.monster === 'dragon';

    // Hide boss alert when attacking the dragon
    if (isBoss) {
        const alert = document.getElementById('boss-alert');
        if (alert && !alert.classList.contains('hidden')) {
            alert.classList.add('hidden');
        }
    }

    const performHit = (remaining) => {
        knight.classList.add('attack-lunge');
        setTimeout(() => {
            body.classList.add('hit-impact');
            setTimeout(() => {
                body.classList.remove('hit-impact');

                if (isBoss) {
                    const done = 3 - remaining + 1;
                    const newWidth = Math.max(0, 100 - (done * 33));
                    hpFill.style.width = `${newWidth}%`;
                } else {
                    const done = 2 - remaining + 1;
                    const newWidth = Math.max(0, 100 - (done * 50));
                    hpFill.style.width = `${newWidth}%`;
                }

                knight.classList.remove('attack-lunge');

                if (isBoss) {
                    if (remaining - 1 > 0) {
                        setTimeout(() => performHit(remaining - 1), 600);
                    } else {
                        section.classList.add('defeated');
                        showVictory();
                    }
                } else {
                    if (remaining - 1 > 0) {
                        setTimeout(() => performHit(remaining - 1), 600);
                    } else {
                        section.classList.add('defeated');
                    }
                }
            }, 80);
        }, 200);
    };

    if (isBoss) {
        performHit(3);
    } else {
        performHit(2);
    }
};

const showVictory = () => {
    const screen = document.getElementById('victory-screen');
    if (screen) {
        screen.classList.remove('hidden');
        setTimeout(() => screen.classList.add('visible'), 50);
    }
};

window.addEventListener('scroll', throttle(handleScroll, 30));
updateHUD();