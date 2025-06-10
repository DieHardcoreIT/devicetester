// src/ScreenTester.js
import React, { useState, useEffect, useCallback, useRef } from "react";
import "./ScreenTester.css";

const PIXEL_TEST_COLORS = ["black", "white", "red", "green", "blue"];

const ScreenTester = () => {
    const [activeTest, setActiveTest] = useState(null);
    const [isTouchSupported, setIsTouchSupported] = useState(false);
    const [colorIndex, setColorIndex] = useState(0);
    const [touchPoints, setTouchPoints] = useState([]);

    // NEU: Ref für den Container, der in den Vollbildmodus wechselt
    const containerRef = useRef(null);

    useEffect(() => {
        setIsTouchSupported("ontouchstart" in window || navigator.maxTouchPoints > 0);
    }, []);

    // NEU: Funktion zum Starten eines Tests im Vollbildmodus
    const startTest = (testName) => {
        if (containerRef.current) {
            // Fordert den echten Vollbildmodus an
            containerRef.current.requestFullscreen().catch((err) => {
                console.error(
                    `Fehler beim Aktivieren des Vollbildmodus: ${err.message}`,
                );
            });
        }
        setActiveTest(testName);
    };

    // GEÄNDERT: Funktion zum Beenden eines Tests
    const exitTest = useCallback(() => {
        // Prüft, ob der Browser im Vollbildmodus ist, bevor er beendet wird
        if (document.fullscreenElement) {
            document.exitFullscreen();
        }
        setActiveTest(null);
        setColorIndex(0);
        setTouchPoints([]);
    }, []);

    // GEÄNDERT: Event-Listener für die Escape-Taste
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                exitTest();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [exitTest]);

// GEÄNDERT: Synchronisiert den App-Zustand UND die Scroll-Position
    useEffect(() => {
        const handleFullscreenChange = () => {
            // Prüfen, ob der Vollbildmodus gerade BEENDET wurde
            if (!document.fullscreenElement) {
                // Test-Zustand in der App zurücksetzen
                exitTest();

                // NEU: Scrollt die Komponente wieder in den sichtbaren Bereich
                setTimeout(() => {
                    containerRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "start", // GEÄNDERT: Richtet am oberen Rand aus
                    });
                }, 50);
            }
        };
        document.addEventListener("fullscreenchange", handleFullscreenChange);
        return () => {
            document.removeEventListener("fullscreenchange", handleFullscreenChange);
        };
    }, [exitTest]); // Die Abhängigkeit bleibt unverändert

    // --- Logik für den Pixelfehlertest ---
    const handlePixelTestClick = () => {
        const nextIndex = colorIndex + 1;
        if (nextIndex < PIXEL_TEST_COLORS.length) {
            setColorIndex(nextIndex);
        } else {
            exitTest();
        }
    };

    // (Die Touch-Test-Logik bleibt unverändert)
    useEffect(() => {
        if (activeTest !== "touch") return;
        // ... Touch-Logik hier ...
    }, [activeTest]);

    // GEÄNDERT: Die Render-Funktionen geben nur noch den Inhalt zurück
    const renderPixelTest = () => (
        <div className="test-instructions">
            Suchen Sie nach Pixeln, die eine andere Farbe haben.
            <br />
            Klicken Sie für die nächste Farbe oder drücken Sie 'Esc' zum Beenden.
        </div>
    );

    const renderMotionTest = () => (
        <>
            <div className="moving-bar"></div>
            <div className="test-instructions">
                Folgen Sie dem Balken mit Ihren Augen. Achten Sie auf Schlieren oder
                Ruckeln.
                <br />
                Drücken Sie 'Esc' zum Beenden.
            </div>
        </>
    );

    const renderTouchTest = () => (
        <>
            {touchPoints.map((point) => (
                <div
                    key={point.id}
                    className="touch-point"
                    style={{ left: point.x, top: point.y }}
                ></div>
            ))}
            <div className="test-instructions">
                Berühren Sie den Bildschirm (Multi-Touch wird unterstützt).
                <br />
                Drücken Sie 'Esc' zum Beenden.
            </div>
        </>
    );

    // Bestimmt die CSS-Klasse für den Hintergrund basierend auf dem aktiven Test
    const getTestClass = () => {
        switch (activeTest) {
            case "motion":
                return "motion-test-bg";
            case "touch":
                return "touch-test-bg";
            default:
                return "";
        }
    };

    return (
        // GEÄNDERT: Der Hauptcontainer erhält die Ref und die dynamischen Klassen
        <div
            ref={containerRef}
            className={`screen-test-container ${getTestClass()}`}
            style={
                activeTest === "pixel"
                    ? { backgroundColor: PIXEL_TEST_COLORS[colorIndex] }
                    : {}
            }
            onClick={activeTest === "pixel" ? handlePixelTestClick : undefined}
        >
            {!activeTest ? (
                // Das Menü wird nur angezeigt, wenn kein Test aktiv ist
                <div className="test-menu">
                    <h2>6. Bildschirm-Test</h2>
                    <p>
                        Wählen Sie einen Test aus. Jeder Test wird im Vollbildmodus
                        gestartet.
                    </p>
                    <div className="button-group">
                        <button onClick={() => startTest("pixel")}>
                            Pixelfehler-Test starten
                        </button>
                        <button onClick={() => startTest("motion")}>
                            Bewegungsunschärfe-Test starten
                        </button>
                        {isTouchSupported ? (
                            <button onClick={() => startTest("touch")}>
                                Touchscreen-Test starten
                            </button>
                        ) : (
                            <button disabled>Touchscreen nicht erkannt</button>
                        )}
                    </div>
                </div>
            ) : (
                // Der Inhalt des aktiven Tests wird hier gerendert
                <>
                    {activeTest === "pixel" && renderPixelTest()}
                    {activeTest === "motion" && renderMotionTest()}
                    {activeTest === "touch" && renderTouchTest()}
                </>
            )}
        </div>
    );
};

export default ScreenTester;