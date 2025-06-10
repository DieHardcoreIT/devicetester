// src/MicTest.js
import React, { useState, useEffect, useRef } from "react";
import "./MicTest.css"; // Wir verwenden die gleiche CSS-Datei

const MicTest = () => {
    const [isTesting, setIsTesting] = useState(false);
    const [micStream, setMicStream] = useState(null);
    const [micVolume, setMicVolume] = useState(0);
    const [maxMicVolume, setMaxMicVolume] = useState(0); // NEU: State für Spitzenwert
    const [micError, setMicError] = useState(null);

    const audioContextRef = useRef(null);
    const animationFrameRef = useRef(null);

    const startMicTest = async () => {
        setMicError(null);
        setMicVolume(0);
        setMaxMicVolume(0); // NEU: Spitzenwert zurücksetzen
        setIsTesting(true);

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
            });
            setMicStream(stream);

            const audioContext = new (window.AudioContext ||
                window.webkitAudioContext)();
            audioContextRef.current = audioContext;

            if (audioContext.state === "suspended") {
                await audioContext.resume();
            }

            const source = audioContext.createMediaStreamSource(stream);
            const analyser = audioContext.createAnalyser();
            analyser.fftSize = 256;
            source.connect(analyser);

            const dataArray = new Uint8Array(analyser.frequencyBinCount);

            const draw = () => {
                animationFrameRef.current = requestAnimationFrame(draw);
                analyser.getByteTimeDomainData(dataArray);

                let sumSquares = 0.0;
                for (const amplitude of dataArray) {
                    const val = (amplitude - 128) / 128;
                    sumSquares += val * val;
                }
                const rms = Math.sqrt(sumSquares / dataArray.length);
                const currentVolume = Math.min(100, Math.round(rms * 150));

                setMicVolume(currentVolume);
                // NEU: Setze den Maximalwert, wenn der aktuelle Wert höher ist
                setMaxMicVolume((prevMax) => Math.max(prevMax, currentVolume));
            };
            draw();
        } catch (err) {
            console.error("Mikrofon-Fehler:", err);
            setMicError(
                "Zugriff auf Mikrofon fehlgeschlagen. Bitte Berechtigung erteilen.",
            );
            setIsTesting(false);
        }
    };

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
        // Optional: Werte nach dem Stoppen zurücksetzen für eine saubere UI
        setMicVolume(0);
        setMaxMicVolume(0);
    };

    useEffect(() => {
        return () => stopMicTest();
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
                        <div
                            className="max-volume-marker"
                            style={{ left: `${maxMicVolume}%` }}
                        ></div>
                    </div>
                    <span>
						Aktuell: {micVolume}% / Max: {maxMicVolume}%
					</span>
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