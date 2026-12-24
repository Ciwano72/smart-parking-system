
const TOTAL_SPACES = 30;

const parking = Array.from(
    { length: TOTAL_SPACES },
    () => "free"
);
try {
    const saved = JSON.parse(
        localStorage.getItem("jr-parking-data")
    );

    if (
        Array.isArray(saved) &&
        saved.length === TOTAL_SPACES &&
        saved.every(s =>
            ["free", "occupied", "fault"].includes(s)
        )
    ) {
        parking.splice(0, TOTAL_SPACES, ...saved);
    }
} catch (error) {
    console.warn("Speicher nicht verfügbar.", error);
}
const grid = document.getElementById("parking-grid");
const notifications = document.getElementById("notifications");

function parkingName(index) {
    const zone = ["A", "B", "C"][Math.floor(index / 10)];
    const number = String(index % 10 + 1).padStart(2, "0");

    return `${zone}-${number}`;
}

// Parkplatzübersicht aktualisieren
function renderParking() {
    grid.innerHTML = "";

    parking.forEach((status, index) => {
        const space = document.createElement("button");

        space.type = "button";
        space.className = `parking-space ${status}`;

        const icon = {
            free: "P",
            occupied: "🚘",
            fault: "⚠️"
        };

        const label = {
            free: "Frei",
            occupied: "Belegt",
            fault: "Störung"
        };

        space.innerHTML = `
            <span class="car-icon">${icon[status]}</span>
            <strong>${parkingName(index)}</strong>
            <span>${label[status]}</span>
        `;

        space.setAttribute(
            "aria-label",
            `${parkingName(index)}: ${label[status]}`
        );

        space.addEventListener("click", () => {
            changeSpace(index);
        });

        grid.appendChild(space);
    });

    updateStatistics();
updateAnalytics();
try {
    localStorage.setItem(
        "jr-parking-data",
        JSON.stringify(parking)
    );
} catch (error) {
    console.warn("Speichern fehlgeschlagen.", error);
}
}

// Statistik aktualisieren
function updateStatistics() {
    const free = parking.filter(s => s === "free").length;
    const occupied = parking.filter(s => s === "occupied").length;

    document.getElementById("total").textContent = TOTAL_SPACES;
    document.getElementById("free").textContent = free;
    document.getElementById("occupied").textContent = occupied;

    document.getElementById("usage").textContent =
        Math.round(occupied / TOTAL_SPACES * 100) + "%";
}

// Benachrichtigungen
function notify(message, type = "info") {
    const notification = document.createElement("div");
    notification.className = "notification";

    const colors = {
        info: "#00c5e5",
        success: "#22d3a0",
        warning: "#ffb347",
        error: "#ff5268"
    };

    const time = new Date().toLocaleTimeString("de-DE");

    notification.style.borderLeftColor = colors[type];
    notification.textContent = `${time} | ${message}`;

    notifications.prepend(notification);

    while (notifications.children.length > 30) {
        notifications.lastElementChild.remove();
    }
}

// Fahrzeugeinfahrt
function vehicleEntry() {
    const index = parking.indexOf("free");

    if (index === -1) {
        notify("Keine verfügbaren Parkplätze!", "error");
        return;
    }

    parking[index] = "occupied";

    notify(
        `Einfahrt simuliert – Parkplatz ${parkingName(index)} belegt.`,
        "success"
    );

    renderParking();
}

// Fahrzeugausfahrt
function vehicleExit() {
    const index = parking.indexOf("occupied");

    if (index === -1) {
        notify("Keine Fahrzeuge im Parkbereich.", "warning");
        return;
    }

    parking[index] = "free";

    notify(
        `Ausfahrt simuliert – Parkplatz ${parkingName(index)} frei.`,
        "success"
    );

    renderParking();
}

// Sensorstörung simulieren
function simulateFault() {
    const available = parking
        .map((status, index) => status === "free" ? index : -1)
        .filter(index => index !== -1);

    if (available.length === 0) {
        notify("Kein freier Sensor für die Simulation.", "warning");
        return;
    }

    const index = available[
        Math.floor(Math.random() * available.length)
    ];

    parking[index] = "fault";

    notify(
        `Sensorstörung erkannt: ${parkingName(index)}`,
        "error"
    );

    renderParking();
}

// Einzelnen Parkplatz steuern
function changeSpace(index) {
        if (parking[index] === "free") {
        animateGate("entry-gate");
    } else if (parking[index] === "occupied") {
        animateGate("exit-gate");
    }
    if (parking[index] === "fault") {
        parking[index] = "free";

        notify(
            `Sensor ${parkingName(index)} wieder funktionsfähig.`,
            "success"
        );
    } else if (parking[index] === "free") {
        parking[index] = "occupied";

        notify(
            `Parkplatz ${parkingName(index)} belegt.`,
            "info"
        );
    } else {
        parking[index] = "free";

        notify(
            `Parkplatz ${parkingName(index)} freigegeben.`,
            "success"
        );
    }

    renderParking();
}

// System zurücksetzen
function resetSystem() {
    parking.fill("free");
    notifications.innerHTML = "";

    notify("System erfolgreich zurückgesetzt.", "success");
    renderParking();
}

// Live-Uhr
function updateClock() {
    document.getElementById("clock").textContent =
        new Date().toLocaleString("de-DE");
}

document.getElementById("entry")
    .addEventListener("click", vehicleEntry);

document.getElementById("exit")
    .addEventListener("click", vehicleExit);

document.getElementById("fault")
    .addEventListener("click", simulateFault);

document.getElementById("reset")
    .addEventListener("click", resetSystem);

renderParking();
updateClock();
setInterval(updateClock, 1000);
const gateTimers = {};

function animateGate(id) {
    const gate = document.getElementById(id);
    const status = gate.querySelector(".gate-status");

    clearTimeout(gateTimers[id]);

    gate.classList.remove("open");
    void gate.offsetWidth;
    gate.classList.add("open");

    status.textContent = "Geöffnet";

    gateTimers[id] = setTimeout(() => {
        gate.classList.remove("open");
        status.textContent = "Geschlossen";
    }, 2500);
}

document.getElementById("entry").addEventListener("click", () => {
    if (parking.includes("free")) {
        animateGate("entry-gate");
    }
}, true);

document.getElementById("exit").addEventListener("click", () => {
    if (parking.includes("occupied")) {
        animateGate("exit-gate");
    }
}, true);

document.getElementById("reset").addEventListener("click", () => {
    ["entry-gate", "exit-gate"].forEach(id => {
        clearTimeout(gateTimers[id]);
        const gate = document.getElementById(id);
        gate.classList.remove("open");
        gate.querySelector(".gate-status").textContent = "Geschlossen";
    });
});function updateAnalytics() {
    const free = parking.filter(s => s === "free").length;
    const occupied = parking.filter(s => s === "occupied").length;
    const fault = parking.filter(s => s === "fault").length;

    const a = free / TOTAL_SPACES * 100;
    const b = (free + occupied) / TOTAL_SPACES * 100;

    document.getElementById("chart-free").textContent = free;
    document.getElementById("chart-occupied").textContent = occupied;
    document.getElementById("chart-fault").textContent = fault;

    document.getElementById("chart-percent").textContent =
        Math.round(occupied / TOTAL_SPACES * 100) + "%";

    document.getElementById("parking-chart").style.background =
        `conic-gradient(
            #22d3a0 0% ${a}%,
            #ff5268 ${a}% ${b}%,
            #ffb347 ${b}% 100%
        )`;

    document.getElementById("zone-statistics").innerHTML =
        ["A", "B", "C"].map((zone, i) => {
            const spaces = parking.slice(i * 10, i * 10 + 10);
            const percent =
                spaces.filter(s => s === "occupied").length * 10;

            return `
                <div class="zone-row">
                    <div class="zone-label">
                        <span>Zone ${zone}</span>
                        <span>${percent}%</span>
                    </div>
                    <div class="zone-track">
                        <div class="zone-fill"
                             style="width:${percent}%">
                        </div>
                    </div>
                </div>
            `;
        }).join("");
}function runSystemTests() {
    const free = parking.filter(s => s === "free").length;
    const occupied = parking.filter(s => s === "occupied").length;
    const fault = parking.filter(s => s === "fault").length;

    const tests = [
        {
            name: "30 Parkplätze vorhanden",
            passed: parking.length === 30
        },
        {
            name: "Gültige Sensorzustände",
            passed: parking.every(s =>
                ["free", "occupied", "fault"].includes(s)
            )
        },
        {
            name: "Korrekte Gesamtstatistik",
            passed: free + occupied + fault === 30
        },
        {
            name: "Parkplatznummerierung",
            passed: parkingName(0) === "A-01" &&
                    parkingName(29) === "C-10"
        },
        {
            name: "Einfahrt verfügbar",
            passed: !!document.getElementById("entry-gate")
        },
        {
            name: "Ausfahrt verfügbar",
            passed: !!document.getElementById("exit-gate")
        }
    ];

    console.table(tests);

    const passed = tests.filter(t => t.passed).length;

    notify(
        `Systemdiagnose: ${passed}/${tests.length} Tests bestanden.`,
        passed === tests.length ? "success" : "error"
    );
}

runSystemTests();