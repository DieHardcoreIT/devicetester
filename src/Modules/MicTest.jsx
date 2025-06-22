import React, { useState, useEffect, useRef, useCallback } from "react";
import "./MicTest.css";

const SOUND_THRESHOLD = 8; // Schwelle für Signaldetektion in %

const MicTestReunified = () => {
    const [isTesting, setIsTesting] = useState(false);
    const [micVolume, setMicVolume] = useState(0);
    const [isSignalDetected, setIsSignalDetected] = useState(false);
    const [micError, setMicError] = useState(null);
    const [strongSignalDetected, setStrongSignalDetected] = useState(false);

    // Refs für eine saubere Ressourcenverwaltung
    const micStreamRef = useRef(null);
    const audioContextRef = useRef(null);
    const animationFrameRef = useRef(null);

    const stopTest = useCallback(() => {
        if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        if (audioContextRef.current) audioContextRef.current.close();
        if (micStreamRef.current)
            micStreamRef.current.getTracks().forEach((track) => track.stop());

        // Refs und State zurücksetzen
        micStreamRef.current = null;
        audioContextRef.current = null;
        setIsTesting(false);
        setMicVolume(0);
        setIsSignalDetected(false);
        setStrongSignalDetected(false);
    }, []);

    const startTest = async () => {
        stopTest(); // Startet immer mit einem sauberen Zustand
        setMicError(null);
        setIsTesting(true);

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            micStreamRef.current = stream;

            const audioContext = new (window.AudioContext ||
                window.webkitAudioContext)();
            audioContextRef.current = audioContext;
            if (audioContext.state === "suspended") await audioContext.resume();

            const source = audioContext.createMediaStreamSource(stream);
            const analyser = audioContext.createAnalyser();
            analyser.fftSize = 256;
            source.connect(analyser);

            const dataArray = new Uint8Array(analyser.frequencyBinCount);

            const draw = () => {
                analyser.getByteTimeDomainData(dataArray);
                let sumSquares = 0.0;
                for (const amplitude of dataArray) {
                    const val = (amplitude - 128) / 128;
                    sumSquares += val * val;
                }
                const rms = Math.sqrt(sumSquares / dataArray.length);
                const currentVolume = Math.min(100, Math.round(rms * 150));
                setMicVolume(currentVolume);

                if (currentVolume > SOUND_THRESHOLD) {
                    if (!isSignalDetected) setIsSignalDetected(true);
                }

                // Starkes Signal für eindeutige Erkennung
                if (currentVolume > 25) {
                    if (!strongSignalDetected) setStrongSignalDetected(true);
                }

                animationFrameRef.current = requestAnimationFrame(draw);
            };
            draw();
        } catch (err) {
            setMicError(
                "Zugriff auf Mikrofon fehlgeschlagen. Bitte Berechtigung erteilen.",
            );
            stopTest();
        }
    };

    useEffect(() => {
        return stopTest;
    }, [stopTest]);

    return (
        <div className="mic-test-reunified">
            <h2>Mikrofon Test</h2>
            <div className="visualizer-area">
                <div className="volume-bar-container">
                    <div
                        className={`volume-bar ${strongSignalDetected ? "strong-signal" : isSignalDetected ? "detected" : ""}`}
                        style={{ width: `${micVolume}%` }}
                    ></div>
                </div>
                
                <div className="status-display">
                    {strongSignalDetected && (
                        <div className="signal-status success">
                            <div className="status-icon">✅</div>
                            <div className="status-text">
                                <strong>MIKROFON FUNKTIONIERT EINWANDFREI</strong>
                                <p>Starkes, klares Signal empfangen</p>
                            </div>
                        </div>
                    )}
                    
                    {isSignalDetected && !strongSignalDetected && (
                        <div className="signal-status partial">
                            <div className="status-icon">⚠️</div>
                            <div className="status-text">
                                <strong>SCHWACHES SIGNAL</strong>
                                <p>Sprechen Sie lauter oder gehen Sie näher zum Mikrofon</p>
                            </div>
                        </div>
                    )}
                </div>

                {isTesting && (
                    <div className="status-text-area">
                        <p className="status-text">
                            <strong>Sprechen Sie jetzt in Ihr Mikrofon</strong>
                        </p>
                        <p className="volume-display">Lautstärke: {micVolume}%</p>
                    </div>
                )}
            </div>

            {!isTesting && (
                <div className="test-instructions">
                    <p>
                        Klicken Sie auf "Test starten" und sprechen Sie in Ihr Mikrofon.
                    </p>
                    <p className="hint">
                        Der grüne Balken zeigt die Mikrofon-Aktivität. 
                        Ein deutlicher Ausschlag bestätigt die Funktion.
                    </p>
                </div>
            )}

            <div className="controls">
                {!isTesting ? (
                    <button onClick={startTest}>Test starten</button>
                ) : (
                    <button onClick={stopTest} className="stop-button">
                        Test beenden
                    </button>
                )}
            </div>

            {micError && <p className="error">{micError}</p>}
        </div>
    );
};

export default MicTestReunified;