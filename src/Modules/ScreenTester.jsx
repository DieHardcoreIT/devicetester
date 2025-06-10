// src/ScreenTester.js
import React, { useState, useEffect, useCallback } from "react";
import "./ScreenTester.css";

// Farben für den Pixelfehlertest
const PIXEL_TEST_COLORS = ["black", "white", "red", "green", "blue"];

const ScreenTester = () => {
    const [activeTest, setActiveTest] = useState(null); // 'pixel', 'motion', 'touch'
    const [isTouchSupported, setIsTouchSupported] = useState(false);

    // State für den Pixelfehlertest
    const [colorIndex, setColorIndex] = useState(0);

    // State für den Touch-Test
    const [touchPoints, setTouchPoints] = useState([]);

    // Beim ersten Laden prüfen, ob Touch unterstützt wird
    useEffect(() => {
        if ("ontouchstart" in window || navigator.maxTouchPoints > 0) {
            setIsTouchSupported(true);
        }
    }, []);

    // Funktion zum Beenden eines Tests (z.B. per Escape-Taste)
    const exitTest = useCallback(() => {
        setActiveTest(null);
        // Zustände für die Tests zurücksetzen
        setColorIndex(0);
        setTouchPoints([]);
    }, []);

    // Event-Listener für die Escape-Taste, um Tests zu beenden
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                exitTest();
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [exitTest]);

    // --- Logik für den Pixelfehlertest ---
    const handlePixelTestClick = () => {
        const nextIndex = colorIndex + 1;
        if (nextIndex < PIXEL_TEST_COLORS.length) {
            setColorIndex(nextIndex);
        } else {
            exitTest(); // Test beenden nach der letzten Farbe
        }
    };

    // --- Logik für den Touch-Test ---
    useEffect(() => {
        if (activeTest !== "touch") return;

        const getTouchData = (touchList) =>
            Array.from(touchList).map((touch) => ({
                id: touch.identifier,
                x: touch.clientX,
                y: touch.clientY,
            }));

        const handleTouchStart = (e) => {
            e.preventDefault();
            setTouchPoints((prev) => [...prev, ...getTouchData(e.changedTouches)]);
        };

        const handleTouchMove = (e) => {
            e.preventDefault();
            const movedTouches = getTouchData(e.changedTouches);
            setTouchPoints((prev) =>
                prev.map((point) => {
                    const moved = movedTouches.find((t) => t.id === point.id);
                    return moved || point;
                }),
            );
        };

        const handleTouchEnd = (e) => {
            e.preventDefault();
            const endedTouchIds = Array.from(e.changedTouches).map(
                (t) => t.identifier,
            );
            setTouchPoints((prev) =>
                prev.filter((point) => !endedTouchIds.includes(point.id)),
            );
        };

        window.addEventListener("touchstart", handleTouchStart, { passive: false });
        window.addEventListener("touchmove", handleTouchMove, { passive: false });
        window.addEventListener("touchend", handleTouchEnd, { passive: false });
        window.addEventListener("touchcancel", handleTouchEnd, { passive: false });

        return () => {
            window.removeEventListener("touchstart", handleTouchStart);
            window.removeEventListener("touchmove", handleTouchMove);
            window.removeEventListener("touchend", handleTouchEnd);
            window.removeEventListener("touchcancel", handleTouchEnd);
        };
    }, [activeTest]);

    // --- Render-Funktionen für die einzelnen Tests ---

    const renderPixelTest = () => (
        <div
            className="test-fullscreen"
            style={{ backgroundColor: PIXEL_TEST_COLORS[colorIndex] }}
            onClick={handlePixelTestClick}
        >
            <div className="test-instructions">
                Suchen Sie nach Pixeln, die eine andere Farbe haben.
                <br />
                Klicken Sie für die nächste Farbe oder drücken Sie 'Esc' zum Beenden.
            </div>
        </div>
    );

    const renderMotionTest = () => (
        <div className="test-fullscreen motion-test-bg">
            <div className="moving-bar"></div>
            <div className="test-instructions">
                Folgen Sie dem Balken mit Ihren Augen. Achten Sie auf Schlieren,
                Nachleuchten (Ghosting) oder Ruckeln.
                <br />
                Drücken Sie 'Esc' zum Beenden.
            </div>
        </div>
    );

    const renderTouchTest = () => (
        <div className="test-fullscreen touch-test-bg">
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
        </div>
    );

    // Haupt-Render-Funktion der Komponente
    return (
        <div className="screen-test-container">
            <h2>6. Bildschirm-Test</h2>
            {activeTest ? (
                // Zeigt den aktiven Test an
                <>
                    {activeTest === "pixel" && renderPixelTest()}
                    {activeTest === "motion" && renderMotionTest()}
                    {activeTest === "touch" && renderTouchTest()}
                </>
            ) : (
                // Zeigt das Menü an, wenn kein Test aktiv ist
                <div className="test-menu">
                    <p>
                        Wählen Sie einen Test aus. Jeder Test wird im Vollbildmodus
                        gestartet. Sie können ihn jederzeit mit der 'Esc'-Taste
                        beenden.
                    </p>
                    <div className="button-group">
                        <button onClick={() => setActiveTest("pixel")}>
                            Pixelfehler-Test starten
                        </button>
                        <button onClick={() => setActiveTest("motion")}>
                            Bewegungsunschärfe-Test starten
                        </button>
                        {isTouchSupported ? (
                            <button onClick={() => setActiveTest("touch")}>
                                Touchscreen-Test starten
                            </button>
                        ) : (
                            <button disabled>Touchscreen nicht erkannt</button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ScreenTester;