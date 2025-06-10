import React, { useState, useEffect, useRef, useCallback } from "react";
import "./MicTest.css";

const SOUND_THRESHOLD = 3; // Schwelle in %
const CLICK_COOLDOWN = 200; // Cooldown für den Klick-Ton in ms

// Akustisches Feedback (unverändert)
const playClickSound = () => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.6, audioContext.currentTime + 0.01);
    gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.1);
    oscillator.connect(gainNode).connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.1);
};

const MicTestReunified = () => {
    const [isTesting, setIsTesting] = useState(false);
    const [micVolume, setMicVolume] = useState(0);
    const [isSignalDetected, setIsSignalDetected] = useState(false);
    const [micError, setMicError] = useState(null);

    // Refs für eine saubere Ressourcenverwaltung
    const micStreamRef = useRef(null);
    const audioContextRef = useRef(null);
    const animationFrameRef = useRef(null);
    const lastClickTimeRef = useRef(0);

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
                    const now = Date.now();
                    if (now - lastClickTimeRef.current > CLICK_COOLDOWN) {
                        playClickSound();
                        lastClickTimeRef.current = now;
                    }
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
            <h2>3. Mikrofon Test</h2>
            <div className="visualizer-area">
                <div className="volume-bar-container">
                    <div
                        className={`volume-bar ${isSignalDetected ? "detected" : ""}`}
                        style={{ width: `${micVolume}%` }}
                    ></div>
                </div>
                <div className="status-text-area">
                    {isTesting ? (
                        isSignalDetected ? (
                            <p className="status-text detected-text">
                                ✓ SIGNAL ERKANNT!
                            </p>
                        ) : (
                            <p className="status-text">Ich höre zu...</p>
                        )
                    ) : (
                        <p className="status-text muted">
                            Test starten, um das Mikrofon zu prüfen.
                        </p>
                    )}
                </div>
            </div>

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