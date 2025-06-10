// src/BatteryTest.js
import React, { useState, useEffect, useCallback } from "react";
import "./BatteryTest.css"; // Zugehörige CSS-Datei

// Hilfsfunktion zur Formatierung von Sekunden in Stunden und Minuten
const formatTime = (seconds) => {
    if (seconds === Infinity || !seconds) {
        return "Wird berechnet...";
    }
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h} Std. ${m} Min.`;
};

const BatteryTest = () => {
    const [batteryInfo, setBatteryInfo] = useState(null);
    const [isSupported, setIsSupported] = useState(true);
    const [error, setError] = useState(null);
    const [lastUpdated, setLastUpdated] = useState(null);

    // Funktion zum Abrufen und Aktualisieren des Batteriestatus
    const fetchBatteryStatus = useCallback(async () => {
        try {
            const battery = await navigator.getBattery();
            setBatteryInfo({
                level: battery.level,
                charging: battery.charging,
                chargingTime: battery.chargingTime,
                dischargingTime: battery.dischargingTime,
            });
            setLastUpdated(new Date());
        } catch (err) {
            setError("Akku-Informationen konnten nicht abgerufen werden.");
            console.error(err);
        }
    }, []);

    useEffect(() => {
        if (!("getBattery" in navigator)) {
            setIsSupported(false);
            return;
        }

        // Initialer Abruf
        fetchBatteryStatus();

        // Automatisches Update alle 60 Sekunden
        const intervalId = setInterval(fetchBatteryStatus, 60000);

        // Event-Listener für sofortige Änderungen (optional, aber gut für Echtzeit-Feedback)
        let batteryManager;
        const setupListeners = (battery) => {
            batteryManager = battery;
            batteryManager.addEventListener("chargingchange", fetchBatteryStatus);
            batteryManager.addEventListener("levelchange", fetchBatteryStatus);
        };

        navigator.getBattery().then(setupListeners);

        // Cleanup-Funktion: Entfernt das Intervall und die Listener
        return () => {
            clearInterval(intervalId);
            if (batteryManager) {
                batteryManager.removeEventListener("chargingchange", fetchBatteryStatus);
                batteryManager.removeEventListener("levelchange", fetchBatteryStatus);
            }
        };
    }, [fetchBatteryStatus]);

    // Funktion zur Erstellung der Diagnose
    const renderDiagnosis = () => {
        if (!batteryInfo) return null;

        // NEU: Verbesserte Warnung
        if (!batteryInfo.charging && batteryInfo.level < 1) {
            return (
                <div className="diagnosis warning">
                    <strong>Auffällig:</strong> Der Akku lädt nicht, obwohl er
                    nicht voll ist. Entweder ist das Ladekabel nicht
                    korrekt angeschlossen oder der Akku ist defekt.
                </div>
            );
        }

        if (
            !batteryInfo.charging &&
            batteryInfo.level > 0.8 &&
            batteryInfo.dischargingTime < 3600 &&
            batteryInfo.dischargingTime !== Infinity
        ) {
            return (
                <div className="diagnosis warning">
                    <strong>Hinweis:</strong> Die geschätzte Restlaufzeit ist bei
                    hohem Ladestand sehr kurz. Dies könnte auf einen defekten
                    Akku hindeuten.
                </div>
            );
        }

        return (
            <div className="diagnosis good">
                <strong>Status:</strong> Keine offensichtlichen Probleme durch die
                API erkannt.
            </div>
        );
    };

    // --- Render-Logik ---

    if (!isSupported) {
        return (
            <div className="battery-test-container">
                <h2>5. Akku-Test</h2>
                <p className="error">
                    Die Battery Status API wird von Ihrem Browser nicht unterstützt.
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="battery-test-container">
                <h2>5. Akku-Test</h2>
                <p className="error">{error}</p>
            </div>
        );
    }

    if (!batteryInfo) {
        return (
            <div className="battery-test-container">
                <h2>5. Akku-Test</h2>
                <p>Lade Akku-Informationen...</p>
            </div>
        );
    }

    // NEU: Erkennung für Geräte ohne Akku (z.B. Desktop-PC)
    // Diese Geräte melden typischerweise: lädt, 100%, unendliche Entladezeit.
    const noBatteryDetected =
        batteryInfo.charging &&
        batteryInfo.level === 1 &&
        batteryInfo.dischargingTime === Infinity;

    if (noBatteryDetected) {
        return (
            <div className="battery-test-container">
                <h2>5. Akku-Test</h2>
                <div className="diagnosis info">
                    <strong>Keine funktionierende Batterie erkannt</strong>
                    <p>
                        Dieses Ergebnis hat je nach Gerätetyp eine unterschiedliche
                        Bedeutung:
                    </p>
                    <ul>
                        <li>
                            Bei einem <strong>Desktop-PC</strong> ist dieses Ergebnis
                            normal, da keine Batterie verbaut ist.
                        </li>
                        <li>
                            Bei einem <strong>Laptop</strong> ist dies ein Hinweis auf
                            einen Fehler: Der Akku ist wahrscheinlich defekt,
                            tiefentladen oder nicht korrekt angeschlossen.
                        </li>
                    </ul>
                </div>
            </div>
        );
    }

    const batteryLevelPercent = Math.round(batteryInfo.level * 100);

    return (
        <div className="battery-test-container">
            <div className="header-bar">
                <h2>5. Akku-Test</h2>
                <div className="update-section">
                    <button onClick={fetchBatteryStatus}>Aktualisieren</button>
                    {lastUpdated && (
                        <span>
							Zuletzt: {lastUpdated.toLocaleTimeString("de-DE")}
						</span>
                    )}
                </div>
            </div>
            <div className="battery-visual">
                <div className="battery-icon">
                    <div
                        className="battery-level"
                        style={{
                            width: `${batteryLevelPercent}%`,
                            background: `linear-gradient(90deg, #dc3545 0%, #ffc107 50%, #28a745 100%)`,
                        }}
                    ></div>
                </div>
                <div className="battery-text">
                    <strong>{batteryLevelPercent}%</strong>
                    {batteryInfo.charging && <span className="charging-icon">⚡</span>}
                </div>
            </div>
            <div className="battery-details">
                <p>
                    <strong>Status:</strong>{" "}
                    {batteryInfo.charging ? "Lädt" : "Entlädt (Akkubetrieb)"}
                </p>
                {batteryInfo.charging ? (
                    <p>
                        <strong>Zeit bis voll:</strong>{" "}
                        {formatTime(batteryInfo.chargingTime)}
                    </p>
                ) : (
                    <p>
                        <strong>Verbleibende Zeit:</strong>{" "}
                        {formatTime(batteryInfo.dischargingTime)}
                    </p>
                )}
            </div>
            <div className="battery-diagnosis">
                <h3>Diagnose</h3>
                {renderDiagnosis()}
            </div>
        </div>
    );
};

export default BatteryTest;