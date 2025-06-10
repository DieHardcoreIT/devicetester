// src/Modules/TouchpadTest.jsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import "./TouchpadTest.css"; // Zugehörige CSS-Datei

const TouchpadTest = () => {
    const testAreaRef = useRef(null);

    // State für die verschiedenen Testaspekte
    const [coords, setCoords] = useState({ x: 0, y: 0 });
    const [lastClick, setLastClick] = useState("Kein");
    const [scrollInfo, setScrollInfo] = useState({ direction: "Kein", intensity: 0 });
    const [activeIndicator, setActiveIndicator] = useState(null);

    // Hilfsfunktion, um einen Indikator kurz aufleuchten zu lassen
    const flashIndicator = (indicator) => {
        setActiveIndicator(indicator);
        setTimeout(() => setActiveIndicator(null), 300);
    };

    // Event-Handler für die Mausbewegung
    const handleMouseMove = useCallback((e) => {
        if (testAreaRef.current) {
            const rect = testAreaRef.current.getBoundingClientRect();
            // Berechnet die Koordinaten relativ zum Testfeld
            const x = Math.round(e.clientX - rect.left);
            const y = Math.round(e.clientY - rect.top);
            setCoords({ x, y });
        }
    }, []);

    // Event-Handler für Klicks
    const handleClick = useCallback((e) => {
        e.preventDefault();
        setLastClick("Links");
        flashIndicator("click");
    }, []);

    // Event-Handler für Rechtsklicks (contextmenu event)
    const handleContextMenu = useCallback((e) => {
        e.preventDefault(); // Verhindert das Browser-Kontextmenü
        setLastClick("Rechts");
        flashIndicator("click");
    }, []);

    // Event-Handler für das Scrollrad (wird vom Touchpad ausgelöst)
    const handleWheel = useCallback((e) => {
        e.preventDefault(); // Verhindert das Scrollen der Seite
        let direction = "Kein";
        let intensity = 0;

        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            direction = e.deltaY > 0 ? "Runter" : "Hoch";
            intensity = Math.min(100, Math.abs(e.deltaY));
        } else if (Math.abs(e.deltaX) > 0) {
            direction = e.deltaX > 0 ? "Rechts" : "Links";
            intensity = Math.min(100, Math.abs(e.deltaX));
        }

        setScrollInfo({ direction, intensity });
        flashIndicator("scroll");
    }, []);

    // Event-Listener beim Mounten der Komponente hinzufügen und entfernen
    useEffect(() => {
        const testArea = testAreaRef.current;
        if (testArea) {
            testArea.addEventListener("mousemove", handleMouseMove);
            testArea.addEventListener("click", handleClick);
            testArea.addEventListener("contextmenu", handleContextMenu);
            testArea.addEventListener("wheel", handleWheel, { passive: false });

            return () => {
                testArea.removeEventListener("mousemove", handleMouseMove);
                testArea.removeEventListener("click", handleClick);
                testArea.removeEventListener("contextmenu", handleContextMenu);
                testArea.removeEventListener("wheel", handleWheel);
            };
        }
    }, [handleMouseMove, handleClick, handleContextMenu, handleWheel]);

    return (
        <div className="test-section">
            <h2>Touchpad Test</h2>

            {
                /*
                 <div className="instructions-list">
                <strong>Führen Sie folgende Aktionen im blauen Feld aus:</strong>
                <ul>
                    <li>
                        <b>Bewegung:</b> Bewegen Sie einen Finger über das Feld.
                    </li>
                    <li>
                        <b>Linksklick:</b> Tippen Sie mit einem Finger.
                    </li>
                    <li>
                        <b>Rechtsklick:</b> Tippen Sie mit zwei Fingern.
                    </li>
                    <li>
                        <b>Scrollen:</b> Wischen Sie mit zwei Fingern hoch/runter oder
                        links/rechts.
                    </li>
                </ul>
            </div>

                 */
            }


            <div ref={testAreaRef} className="touchpad-area">
                <div
                    className="cursor-indicator"
                    style={{ left: `${coords.x}px`, top: `${coords.y}px` }}
                ></div>
                <span className="coords-display">
					({coords.x}, {coords.y})
				</span>
            </div>

            <div className="status-grid">
                <div
                    className={`status-box ${
                        activeIndicator === "click" ? "active" : ""
                    }`}
                >
                    <span className="status-label">Letzter Klick</span>
                    <span className="status-value">{lastClick}</span>
                </div>
                <div
                    className={`status-box ${
                        activeIndicator === "scroll" ? "active" : ""
                    }`}
                >
                    <span className="status-label">Scroll-Richtung</span>
                    <span className="status-value">{scrollInfo.direction}</span>
                </div>
            </div>
        </div>
    );
};

export default TouchpadTest;