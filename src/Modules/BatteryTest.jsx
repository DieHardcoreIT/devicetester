// src/BatteryTest.js
import React, { useState, useEffect } from "react";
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

    useEffect(() => {
        // Prüfen, ob die Battery Status API überhaupt im Browser verfügbar ist
        if (!("getBattery" in navigator)) {
            setIsSupported(false);
            return;
        }

        let batteryManager;

        const updateBatteryStatus = (battery) => {
            setBatteryInfo({
                level: battery.level,
                charging: battery.charging,
                chargingTime: battery.chargingTime,
                dischargingTime: battery.dischargingTime,
            });
        };

        const setupBatteryListeners = (battery) => {
            batteryManager = battery;
            // Event-Listener für alle relevanten Änderungen am Akkustatus
            batteryManager.addEventListener("chargingchange", () =>
                updateBatteryStatus(batteryManager),
            );
            batteryManager.addEventListener("levelchange", () =>
                updateBatteryStatus(batteryManager),
            );
            batteryManager.addEventListener("chargingtimechange", () =>
                updateBatteryStatus(batteryManager),
            );
            batteryManager.addEventListener("dischargingtimechange", () =>
                updateBatteryStatus(batteryManager),
            );
        };

        // Die API ist asynchron, daher wird ein Promise zurückgegeben
        navigator
            .getBattery()
            .then((battery) => {
                updateBatteryStatus(battery);
                setupBatteryListeners(battery);
            })
            .catch((err) => {
                setError("Akku-Informationen konnten nicht abgerufen werden.");
                console.error(err);
            });

        // WICHTIG: Cleanup-Funktion, um die Event-Listener zu entfernen,
        // wenn die Komponente nicht mehr angezeigt wird. Verhindert Memory-Leaks.
        return () => {
            if (batteryManager) {
                batteryManager.removeEventListener("chargingchange", updateBatteryStatus);
                batteryManager.removeEventListener("levelchange", updateBatteryStatus);
                batteryManager.removeEventListener("chargingtimechange", updateBatteryStatus);
                batteryManager.removeEventListener("dischargingtimechange", updateBatteryStatus);
            }
        };
    }, []);

    // Funktion zur Erstellung einer einfachen Diagnose
    const renderDiagnosis = () => {
        if (!batteryInfo) return null;

        // Fall 1: Akku ist nicht voll, aber lädt nicht. Ein klares Warnsignal.
        if (!batteryInfo.charging && batteryInfo.level < 1) {
            return (
                <div className="diagnosis warning">
                    <strong>Auffällig:</strong> Der Akku lädt nicht, obwohl er
                    nicht voll ist. Entweder ist das Ladekabel nicht korrekt angeschlossen oder der Akku ist defekt.
                </div>
            );
        }

        // Fall 2: Akku ist fast voll, aber die Restlaufzeit ist sehr kurz.
        if (
            !batteryInfo.charging &&
            batteryInfo.level > 0.8 &&
            batteryInfo.dischargingTime < 3600 && // Weniger als 1 Stunde
            batteryInfo.dischargingTime !== Infinity
        ) {
            return (
                <div className="diagnosis warning">
                    <strong>Hinweis:</strong> Die geschätzte Restlaufzeit ist bei
                    hohem Ladestand sehr kurz. Dies könnte auf einen alternden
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

    if (!isSupported) {
        return (
            <div className="battery-test-container">
                <h2>Akku-Test</h2>
                <p className="error">
                    Die Battery Status API wird von Ihrem Browser nicht unterstützt.
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="battery-test-container">
                <h2>Akku-Test</h2>
                <p className="error">{error}</p>
            </div>
        );
    }

    if (!batteryInfo) {
        return (
            <div className="battery-test-container">
                <h2>Akku-Test</h2>
                <p>Lade Akku-Informationen...</p>
            </div>
        );
    }

    const batteryLevelPercent = Math.round(batteryInfo.level * 100);

    return (
        <div className="battery-test-container">
            <h2>5. Akku-Test</h2>
            <div className="battery-visual">
                <div className="battery-icon">
                    <div
                        className="battery-level"
                        style={{
                            width: `${batteryLevelPercent}%`,
                            // Hintergrundfarbe ändert sich je nach Ladestand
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