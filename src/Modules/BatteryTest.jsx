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

        // Automatisches Update alle 30 Sekunden für bessere Responsivität
        const intervalId = setInterval(fetchBatteryStatus, 30000);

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
        if (!batteryInfo.charging && batteryInfo.level < 0.15) {
            return (
                <div className="diagnosis warning">
                    <strong>Kritischer Akkustand:</strong> Der Akku ist fast leer und lädt nicht. 
                    Bitte Ladekabel anschließen oder Akkuzustand prüfen.
                </div>
            );
        }

        if (
            !batteryInfo.charging &&
            batteryInfo.level > 0.8 &&
            batteryInfo.dischargingTime < 7200 &&
            batteryInfo.dischargingTime !== Infinity
        ) {
            return (
                <div className="diagnosis warning">
                    <strong>Mögliches Problem:</strong> Trotz hohem Ladestand ist die 
                    geschätzte Akkulaufzeit sehr kurz. Dies könnte auf Akkuverschleiß hindeuten.
                </div>
            );
        }

        if (batteryInfo.level < 0.2 && !batteryInfo.charging) {
            return (
                <div className="diagnosis warning">
                    <strong>Niedriger Akkustand:</strong> Bitte das Gerät bald an das Ladegerät anschließen.
                </div>
            );
        }

        if (batteryInfo.charging && batteryInfo.level === 1) {
            return (
                <div className="diagnosis good">
                    <strong>Optimaler Zustand:</strong> Akku vollständig geladen und wird aktiv geladen/gepflegt.
                </div>
            );
        }

        if (batteryInfo.charging && batteryInfo.chargingTime < 3600 && batteryInfo.chargingTime !== Infinity) {
            return (
                <div className="diagnosis good">
                    <strong>Lädt schnell:</strong> Akku wird in weniger als einer Stunde vollständig geladen sein.
                </div>
            );
        }

        return (
            <div className="diagnosis good">
                <strong>Status:</strong> Akku funktioniert normal, keine Auffälligkeiten erkannt.
            </div>
        );
    };

    // --- Render-Logik ---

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

    // Verbesserte Erkennung für Smart-Charging und Desktop-PCs
    // Echte Desktop-PCs: charging=true, level=1, dischargingTime=Infinity, chargingTime=Infinity
    // Smart-Charging Laptops: charging=false, level=1, dischargingTime=Infinity
    const isDesktopPC = 
        batteryInfo.charging &&
        batteryInfo.level === 1 &&
        batteryInfo.dischargingTime === Infinity &&
        batteryInfo.chargingTime === Infinity;

    const isSmartChargingLaptop =
        !batteryInfo.charging &&
        batteryInfo.level === 1 &&
        batteryInfo.dischargingTime === Infinity;

    if (isDesktopPC) {
        return (
            <div className="battery-test-container">
                <h2>Akku-Test</h2>
                <div className="diagnosis info">
                    <strong>Desktop-PC erkannt</strong>
                    <p>
                        Dieses Gerät verfügt über keine Batterie. Das ist bei Desktop-Computern 
                        normal und erwartet.
                    </p>
                </div>
            </div>
        );
    }

    if (isSmartChargingLaptop) {
        return (
            <div className="battery-test-container">
                <h2>Akku-Test</h2>
                <div className="diagnosis good">
                    <strong>Smart-Charging aktiv</strong>
                    <p>
                        Ihr Laptop verwendet intelligente Ladetechnologie. Bei 100% Ladung 
                        wird die Batterie temporär deaktiviert, um die Lebensdauer zu verlängern.
                    </p>
                    <p>
                        <strong>Status:</strong> Batterie voll geladen (100%) - Smart-Charging Modus
                    </p>
                    <div className="battery-visual">
                        <div className="battery-icon">
                            <div
                                className="battery-level"
                                style={{
                                    width: "100%",
                                    background: "#28a745",
                                }}
                            ></div>
                        </div>
                        <div className="battery-text">
                            <strong>100%</strong>
                            <span className="smart-charging-icon">🔋</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const batteryLevelPercent = Math.round(batteryInfo.level * 100);

    return (
        <div className="battery-test-container">
            <h2>Akku-Test</h2>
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