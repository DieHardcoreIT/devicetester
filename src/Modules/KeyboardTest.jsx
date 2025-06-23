import React, { useState, useEffect, useCallback } from "react";


// Definition des Schweizer Tastatur-Layouts (QWERTZ)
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
        { code: "Backquote", label: "§ °" },
        { code: "Digit1", label: "1 +" },
        { code: "Digit2", label: "2 \"" },
        { code: "Digit3", label: "3 *" },
        { code: "Digit4", label: "4 ç" },
        { code: "Digit5", label: "5 %" },
        { code: "Digit6", label: "6 &" },
        { code: "Digit7", label: "7 /" },
        { code: "Digit8", label: "8 (" },
        { code: "Digit9", label: "9 )" },
        { code: "Digit0", label: "0 =" },
        { code: "Minus", label: "' ?" },
        { code: "Equal", label: "^ `" },
        { code: "Backspace", label: "⌫", width: "2" },
    ],
    [
        { code: "Tab", label: "Tab", width: "1.5" },
        { code: "KeyQ", label: "Q" },
        { code: "KeyW", label: "W" },
        { code: "KeyE", label: "E" },
        { code: "KeyR", label: "R" },
        { code: "KeyT", label: "T" },
        { code: "KeyY", label: "Z" },
        { code: "KeyU", label: "U" },
        { code: "KeyI", label: "I" },
        { code: "KeyO", label: "O" },
        { code: "KeyP", label: "P" },
        { code: "BracketLeft", label: "ü è" },
        { code: "BracketRight", label: "¨ !" },
        { code: "Backslash", label: "$ £", width: "1.5" },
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
        { code: "Semicolon", label: "ö é" },
        { code: "Quote", label: "ä à" },
        { code: "Enter", label: "↵", width: "2.2" },
    ],
    [
        { code: "ShiftLeft", label: "⇧", width: "2.3" },
        { code: "KeyZ", label: "Y" },
        { code: "KeyX", label: "X" },
        { code: "KeyC", label: "C" },
        { code: "KeyV", label: "V" },
        { code: "KeyB", label: "B" },
        { code: "KeyN", label: "N" },
        { code: "KeyM", label: "M" },
        { code: "Comma", label: ", ;" },
        { code: "Period", label: ". :" },
        { code: "Slash", label: "- _" },
        { code: "ShiftRight", label: "⇧", width: "2.7" },
    ],
    [
        { code: "ControlLeft", label: "Ctrl" },
        { code: "MetaLeft", label: "Win" },
        { code: "AltLeft", label: "Alt" },
        { code: "Space", label: "Space", width: "6" },
        { code: "AltRight", label: "Alt Gr" },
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

const KeyboardTest = () => {
    const [pressedKeys, setPressedKeys] = useState(new Set());
    const [lastPressedKey, setLastPressedKey] = useState("Keine");

    const handleKeyDown = useCallback((e) => {
        e.preventDefault();
        setLastPressedKey(`Key: "${e.key}" | Code: "${e.code}"`);
        setPressedKeys((prevKeys) => new Set(prevKeys).add(e.code));
    }, []);

    useEffect(() => {
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [handleKeyDown]);

    const resetKeyboardTest = () => {
        setPressedKeys(new Set());
        setLastPressedKey("Keine");
    };

    const renderKeyboard = (layout, className = "") => {
        // Special handling for numpad
        if (className === "numpad") {
            return (
                <div className={className}>
                    {layout.flat().map((key) => {
                        const keyClass = `key key-${key.code.toLowerCase().replace("numpad", "")} ${
                            pressedKeys.has(key.code) ? "pressed" : ""
                        }${key.height === "2" ? " key-tall" : ""}${key.width === "2" ? " key-wide" : ""}`;
                        
                        return (
                            <div
                                key={key.code}
                                className={keyClass}
                            >
                                {key.label}
                            </div>
                        );
                    })}
                </div>
            );
        }
        
        // Regular keyboard rendering
        return (
            <div className={className}>
                {layout.map((row, rowIndex) => (
                    <div className="keyboard-row" key={rowIndex}>
                        {row.map((key) => (
                            <div
                                key={key.code}
                                className={`key ${pressedKeys.has(key.code) ? "pressed" : ""}`}
                                style={{
                                    flexGrow: key.width || 1,
                                    height: key.height
                                        ? `calc(${key.height * 2.5}rem + ${(key.height - 1) * 4}px)`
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
    };

    return (
        <div className="test-section">
            <h2>Tastatur Test</h2>
            <p>
                Drücken Sie eine beliebige Taste. Getestete Tasten werden grün
                markiert.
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
    );
};

export default KeyboardTest;