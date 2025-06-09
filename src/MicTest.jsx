// src/MicTest.js
import React, { useState, useEffect, useRef } from "react";
import "./MicTest.css"; // Wir erstellen diese CSS-Datei für das Styling

const MicTest = () => {
    const [isTesting, setIsTesting] = useState(false);
    const [micStream, setMicStream] = useState(null);
    const [micVolume, setMicVolume] = useState(0);
    const [micError, setMicError] = useState(null);

    // Refs für Objekte, die keine Neu-Renderings auslösen sollen
    const audioContextRef = useRef(null);
    const animationFrameRef = useRef(null);

    // Die Kernlogik zum Starten des Tests
    const startMicTest = async () => {
        // Setzt vorherige Fehler und Zustände zurück
        setMicError(null);
        setMicVolume(0);
        setIsTesting(true);

        try {
            // 1. Zugriff auf den Media-Stream des Mikrofons anfordern
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
            });
            setMicStream(stream);

            // 2. AudioContext erstellen und (wichtig!) fortsetzen
            // Dies ist der entscheidende Fix. Browser starten den AudioContext
            // oft im "suspended"-Zustand, um unerwünschte Audio-Wiedergabe zu verhindern.
            const audioContext = new (window.AudioContext ||
                window.webkitAudioContext)();
            audioContextRef.current = audioContext;

            if (audioContext.state === "suspended") {
                await audioContext.resume();
            }

            // 3. Analyser-Knoten einrichten, um die Lautstärke zu messen
            const source = audioContext.createMediaStreamSource(stream);
            const analyser = audioContext.createAnalyser();
            analyser.fftSize = 256; // Kleinere FFT-Größe für schnellere Reaktion
            source.connect(analyser);

            const dataArray = new Uint8Array(analyser.frequencyBinCount);

            // 4. Animations-Loop zur kontinuierlichen Messung
            const draw = () => {
                animationFrameRef.current = requestAnimationFrame(draw);
                analyser.getByteTimeDomainData(dataArray);

                // Berechnung des RMS-Wertes für eine genauere Lautstärkeanzeige
                let sumSquares = 0.0;
                for (const amplitude of dataArray) {
                    const val = (amplitude - 128) / 128; // Umwandeln in -1.0 bis 1.0
                    sumSquares += val * val;
                }
                const rms = Math.sqrt(sumSquares / dataArray.length);
                const volumePercentage = Math.round(rms * 150); // Skalierungsfaktor angepasst
                setMicVolume(Math.min(100, volumePercentage)); // Auf 100% begrenzen
            };
            draw();
        } catch (err) {
            console.error("Mikrofon-Fehler:", err);
            if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
                setMicError("Zugriff auf Mikrofon verweigert. Bitte Berechtigung erteilen.");
            } else {
                setMicError("Mikrofon nicht gefunden oder ein anderer Fehler ist aufgetreten.");
            }
            setIsTesting(false);
        }
    };

    // Funktion zum Stoppen des Tests und zur Freigabe der Ressourcen
    const stopMicTest = () => {
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }
        if (audioContextRef.current) {
            audioContextRef.current.close();
        }
        if (micStream) {
            micStream.getTracks().forEach((track) => track.stop());
        }
        setIsTesting(false);
        setMicStream(null);
    };

    // Effekt zur Bereinigung, wenn die Komponente verlassen wird
    useEffect(() => {
        return () => {
            stopMicTest();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="mic-test-container">
            <h2>3. Mikrofon Test</h2>
            {!isTesting ? (
                <button onClick={startMicTest}>Mikrofon Test starten</button>
            ) : (
                <button onClick={stopMicTest} className="stop-button">
                    Test beenden
                </button>
            )}

            {micError && <p className="error">{micError}</p>}

            {isTesting && !micError && (
                <div className="mic-visualizer">
                    <p>Sprechen Sie in Ihr Mikrofon...</p>
                    <div className="volume-bar-container">
                        <div
                            className="volume-bar"
                            style={{ width: `${micVolume}%` }}
                        ></div>
                    </div>
                    <span>Lautstärke: {micVolume}%</span>
                    {
                        /*

                    {micVolume === 0 && (
                        <p className="hint">
                            Kein Eingangssignal? Stellen Sie sicher, dass das
                            richtige Mikrofon in Ihrem Betriebssystem ausgewählt
                            und nicht stummgeschaltet ist.
                        </p>
                    )}
                         */
                    }
                </div>
            )}
        </div>
    );
};

export default MicTest;