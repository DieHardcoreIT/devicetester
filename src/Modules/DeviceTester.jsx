// src/DeviceTester.js
import React, { useState, useEffect, useRef, useCallback } from "react";
import "./DeviceTester.css";
import MicTest from "./MicTest.jsx";
import BatteryTest from "./BatteryTest.jsx";
import ScreenTester from "./ScreenTester.jsx"; // Wir erstellen diese CSS-Datei für das Styling

// Definition des Tastatur-Layouts
const keyboardLayout = [
    [
        { code: "Escape", label: "Esc" },
        { code: "F1", label: "F1" },
        { code: "F2", label: "F2" },
        { code: "F3", label: "F3" },
        { code: "F4", label: "F4" },
        { code: "F5", label: "F5" },
        { code: "F6", label: "F6" },
        { code: "F7", label: "F7" },
        { code: "F8", label: "F8" },
        { code: "F9", label: "F9" },
        { code: "F10", label: "F10" },
        { code: "F11", label: "F11" },
        { code: "F12", label: "F12" },
    ],
    [
        { code: "Backquote", label: "`" },
        { code: "Digit1", label: "1" },
        { code: "Digit2", label: "2" },
        { code: "Digit3", label: "3" },
        { code: "Digit4", label: "4" },
        { code: "Digit5", label: "5" },
        { code: "Digit6", label: "6" },
        { code: "Digit7", label: "7" },
        { code: "Digit8", label: "8" },
        { code: "Digit9", label: "9" },
        { code: "Digit0", label: "0" },
        { code: "Minus", label: "?" },
        { code: "Equal", label: "^" },
        { code: "Backspace", label: "Backspace", width: "2" },
    ],
    [
        { code: "Tab", label: "Tab", width: "1.5" },
        { code: "KeyQ", label: "Q" },
        { code: "KeyW", label: "W" },
        { code: "KeyE", label: "E" },
        { code: "KeyR", label: "R" },
        { code: "KeyT", label: "T" },
        { code: "KeyY", label: "Y" },
        { code: "KeyU", label: "U" },
        { code: "KeyI", label: "I" },
        { code: "KeyO", label: "O" },
        { code: "KeyP", label: "P" },
        { code: "BracketLeft", label: "[" },
        { code: "BracketRight", label: "]" },
        { code: "Backslash", label: "$", width: "1.5" },
    ],
    [
        { code: "CapsLock", label: "Caps Lock", width: "1.8" },
        { code: "KeyA", label: "A" },
        { code: "KeyS", label: "S" },
        { code: "KeyD", label: "D" },
        { code: "KeyF", label: "F" },
        { code: "KeyG", label: "G" },
        { code: "KeyH", label: "H" },
        { code: "KeyJ", label: "J" },
        { code: "KeyK", label: "K" },
        { code: "KeyL", label: "L" },
        { code: "Semicolon", label: "ö" },
        { code: "Quote", label: "ä" },
        { code: "Enter", label: "Enter", width: "2.2" },
    ],
    [
        { code: "ShiftLeft", label: "Shift", width: "2.3" },
        { code: "KeyZ", label: "Z" },
        { code: "KeyX", label: "X" },
        { code: "KeyC", label: "C" },
        { code: "KeyV", label: "V" },
        { code: "KeyB", label: "B" },
        { code: "KeyN", label: "N" },
        { code: "KeyM", label: "M" },
        { code: "Comma", label: "," },
        { code: "Period", label: "." },
        { code: "Slash", label: "-" },
        { code: "ShiftRight", label: "Shift", width: "2.7" },
    ],
    [
        { code: "ControlLeft", label: "Ctrl" },
        { code: "MetaLeft", label: "Win" },
        { code: "AltLeft", label: "Alt" },
        { code: "Space", label: "Space", width: "6" },
        { code: "AltRight", label: "Alt" },
        { code: "ContextMenu", label: "Menu" },
        { code: "ControlRight", label: "Ctrl" },
    ],
];

const navigationLayout = [
    [
        { code: "Insert", label: "Einfg" },
        { code: "Home", label: "Pos1" },
        { code: "PageUp", label: "Bild↑" },
    ],
    [
        { code: "Delete", label: "Entf" },
        { code: "End", label: "Ende" },
        { code: "PageDown", label: "Bild↓" },
    ],
];

const arrowLayout = [
    [{ code: "ArrowUp", label: "↑" }],
    [
        { code: "ArrowLeft", label: "←" },
        { code: "ArrowDown", label: "↓" },
        { code: "ArrowRight", label: "→" },
    ],
];

const numpadLayout = [
    [
        { code: "NumLock", label: "Num" },
        { code: "NumpadDivide", label: "/" },
        { code: "NumpadMultiply", label: "*" },
        { code: "NumpadSubtract", label: "-" },
    ],
    [
        { code: "Numpad7", label: "7" },
        { code: "Numpad8", label: "8" },
        { code: "Numpad9", label: "9" },
        { code: "NumpadAdd", label: "+", height: "2" },
    ],
    [
        { code: "Numpad4", label: "4" },
        { code: "Numpad5", label: "5" },
        { code: "Numpad6", label: "6" },
    ],
    [
        { code: "Numpad1", label: "1" },
        { code: "Numpad2", label: "2" },
        { code: "Numpad3", label: "3" },
        { code: "NumpadEnter", label: "Enter", height: "2" },
    ],
    [
        { code: "Numpad0", label: "0", width: "2" },
        { code: "NumpadDecimal", label: "." },
    ],
];

const DeviceTester = () => {
    // 1. Webcam State
    const videoRef = useRef(null);
    const [webcamError, setWebcamError] = useState(null);

    // 2. Audio State
    const [audioContext, setAudioContext] = useState(null);
    const [isStereoTestRunning, setIsStereoTestRunning] = useState(false);

    // 4. Tastatur State
    const [pressedKeys, setPressedKeys] = useState(new Set());
    const [lastPressedKey, setLastPressedKey] = useState("Keine");

    // Initialisiert den Haupt-AudioContext für Lautsprecher
    useEffect(() => {
        const context = new (window.AudioContext || window.webkitAudioContext)();
        setAudioContext(context);
        return () => {
            context.close();
        };
    }, []);

    // Bereinigung für Media Streams
    useEffect(() => {
        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
                videoRef.current.srcObject
                    .getTracks()
                    .forEach((track) => track.stop());
            }
        };
    }, []);

    // --- 1. Webcam Test Logik ---
    const startWebcamTest = async () => {
        setWebcamError(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (err) {
            console.error("Webcam-Fehler:", err);
            setWebcamError(
                "Zugriff auf Webcam fehlgeschlagen. Bitte Berechtigung erteilen.",
            );
        }
    };

    // --- 2. Audio Test Logik ---
    // --- 2. Aktualisierte Audio Test Logik (mit angenehmerem Ton) ---
    const startStereoTestSequence = () => {
        if (!audioContext || isStereoTestRunning) return;

        setIsStereoTestRunning(true);

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const now = audioContext.currentTime;
        const peakVolume = 0.5; // Leiser als 1.0, um Übersteuerung zu vermeiden
        const attackTime = 0.02; // Sehr kurze Einblendzeit (20ms)
        const releaseTime = 0.3; // Längere Ausblendzeit
        const toneDuration = 0.8;
        const pauseDuration = 0.4;

        // --- Linker Lautsprecher planen ---
        const oscLeft = audioContext.createOscillator();
        const pannerLeft = audioContext.createStereoPanner();
        const gainLeft = audioContext.createGain(); // NEU: GainNode für Lautstärke

        oscLeft.type = "sine"; // Sinus ist mit Hüllkurve sehr sauber und angenehm
        oscLeft.frequency.setValueAtTime(240, now);
        pannerLeft.pan.setValueAtTime(-1, now);

        // NEU: Hüllkurve definieren
        gainLeft.gain.setValueAtTime(0, now); // Start bei 0 Lautstärke
        gainLeft.gain.linearRampToValueAtTime(peakVolume, now + attackTime); // Einblenden
        gainLeft.gain.linearRampToValueAtTime(0, now + toneDuration); // Sanftes Ausblenden

        // NEU: Geänderter Signalweg
        oscLeft.connect(gainLeft).connect(pannerLeft).connect(audioContext.destination);
        oscLeft.start(now);
        oscLeft.stop(now + toneDuration);

        // --- Rechter Lautsprecher planen ---
        const startTimeRight = now + toneDuration + pauseDuration;
        const oscRight = audioContext.createOscillator();
        const pannerRight = audioContext.createStereoPanner();
        const gainRight = audioContext.createGain(); // NEU

        oscRight.type = "sine";
        oscRight.frequency.setValueAtTime(480, startTimeRight);
        pannerRight.pan.setValueAtTime(1, startTimeRight);

        // NEU: Hüllkurve für rechten Kanal
        gainRight.gain.setValueAtTime(0, startTimeRight);
        gainRight.gain.linearRampToValueAtTime(peakVolume, startTimeRight + attackTime);
        gainRight.gain.linearRampToValueAtTime(0, startTimeRight + toneDuration);

        // NEU: Geänderter Signalweg
        oscRight.connect(gainRight).connect(pannerRight).connect(audioContext.destination);
        oscRight.start(startTimeRight);
        oscRight.stop(startTimeRight + toneDuration);

        // Setzt den Button-Status zurück
        const totalDurationMs = (toneDuration * 2 + pauseDuration) * 1000;
        setTimeout(() => {
            setIsStereoTestRunning(false);
        }, totalDurationMs);
    };

    // --- 4. Tastatur Test Logik ---
    const handleKeyDown = useCallback((e) => {
        e.preventDefault();
        setLastPressedKey(`Key: "${e.key}" | Code: "${e.code}"`);
        setPressedKeys((prevKeys) => {
            const newKeys = new Set(prevKeys);
            newKeys.add(e.code);
            return newKeys;
        });
    }, []);

    useEffect(() => {
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [handleKeyDown]);

    const resetKeyboardTest = () => {
        setPressedKeys(new Set());
        setLastPressedKey("Keine");
    };

    const renderKeyboard = (layout, className = "") => (
        <div className={className}>
            {layout.map((row, rowIndex) => (
                <div className="keyboard-row" key={rowIndex}>
                    {row.map((key) => (
                        <div
                            key={key.code}
                            className={`key ${
                                pressedKeys.has(key.code) ? "pressed" : ""
                            }`}
                            style={{
                                flexGrow: key.width || 1,
                                height: key.height
                                    ? `calc(${key.height * 2.5}rem + ${
                                        (key.height - 1) * 4
                                    }px)`
                                    : "2.5rem",
                            }}
                        >
                            {key.label}
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );

    return (
        <div className="device-tester">
            <h1>Geräte-Tester</h1>

            <div className="test-section">
                <h2>1. Webcam Test</h2>
                <button onClick={startWebcamTest}>Webcam starten</button>
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="webcam-video"
                ></video>
                {webcamError && <p className="error">{webcamError}</p>}
            </div>

            {/* --- Audio Sektion --- */}
            <div className="test-section">
                <h2>2. Lautsprecher Test (Links/Rechts)</h2>
                <p>Startet eine Tonsequenz, die zuerst links und dann rechts abgespielt wird.</p>
                <button onClick={startStereoTestSequence} disabled={isStereoTestRunning}>
                    {isStereoTestRunning ? "Test läuft..." : "Lautsprecher-Test starten"}
                </button>
            </div>

            <MicTest />

            <div className="test-section">
                <h2>4. Tastatur Test</h2>
                <p>
                    Drücken Sie eine beliebige Taste. Getestete Tasten werden
                    grün markiert.
                </p>
                <div className="keyboard-info">
                    <span>Zuletzt gedrückt: {lastPressedKey}</span>
                    <button onClick={resetKeyboardTest}>Test zurücksetzen</button>
                </div>
                <div className="keyboard-container">
                    {renderKeyboard(keyboardLayout, "main-keyboard")}
                    <div className="side-keys">
                        {renderKeyboard(navigationLayout, "navigation-keys")}
                        {renderKeyboard(arrowLayout, "arrow-keys")}
                    </div>
                    {renderKeyboard(numpadLayout, "numpad")}
                </div>
            </div>

            <div>
                <BatteryTest />
            </div>

            <div>
                <ScreenTester />
            </div>
        </div>
    );
};

export default DeviceTester;