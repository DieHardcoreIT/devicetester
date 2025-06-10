import React, { useState, useEffect } from "react";

const AudioTest = () => {
    const [audioContext, setAudioContext] = useState(null);
    const [isStereoTestRunning, setIsStereoTestRunning] = useState(false);

    useEffect(() => {
        const context = new (window.AudioContext || window.webkitAudioContext)();
        setAudioContext(context);
        return () => context.close();
    }, []);

    const startStereoTestSequence = () => {
        if (!audioContext || isStereoTestRunning) return;
        setIsStereoTestRunning(true);
        if (audioContext.state === "suspended") audioContext.resume();

        const now = audioContext.currentTime;
        const peakVolume = 0.5;
        const attackTime = 0.02;
        const toneDuration = 0.8;
        const pauseDuration = 0.4;

        // Linker Kanal
        const oscLeft = audioContext.createOscillator();
        const pannerLeft = audioContext.createStereoPanner();
        const gainLeft = audioContext.createGain();
        oscLeft.type = "sine";
        oscLeft.frequency.setValueAtTime(240, now);
        pannerLeft.pan.setValueAtTime(-1, now);
        gainLeft.gain.setValueAtTime(0, now);
        gainLeft.gain.linearRampToValueAtTime(peakVolume, now + attackTime);
        gainLeft.gain.linearRampToValueAtTime(0, now + toneDuration);
        oscLeft.connect(gainLeft).connect(pannerLeft).connect(audioContext.destination);
        oscLeft.start(now);
        oscLeft.stop(now + toneDuration);

        // Rechter Kanal
        const startTimeRight = now + toneDuration + pauseDuration;
        const oscRight = audioContext.createOscillator();
        const pannerRight = audioContext.createStereoPanner();
        const gainRight = audioContext.createGain();
        oscRight.type = "sine";
        oscRight.frequency.setValueAtTime(480, startTimeRight);
        pannerRight.pan.setValueAtTime(1, startTimeRight);
        gainRight.gain.setValueAtTime(0, startTimeRight);
        gainRight.gain.linearRampToValueAtTime(peakVolume, startTimeRight + attackTime);
        gainRight.gain.linearRampToValueAtTime(0, startTimeRight + toneDuration);
        oscRight.connect(gainRight).connect(pannerRight).connect(audioContext.destination);
        oscRight.start(startTimeRight);
        oscRight.stop(startTimeRight + toneDuration);

        const totalDurationMs = (toneDuration * 2 + pauseDuration) * 1000;
        setTimeout(() => setIsStereoTestRunning(false), totalDurationMs);
    };

    return (
        <div className="test-section">
            <h2>2. Lautsprecher Test (Links/Rechts)</h2>
            <p>
                Startet eine Tonsequenz, die zuerst links und dann rechts
                abgespielt wird.
            </p>
            <button onClick={startStereoTestSequence} disabled={isStereoTestRunning}>
                {isStereoTestRunning ? "Test läuft..." : "Lautsprecher-Test starten"}
            </button>
        </div>
    );
};

export default AudioTest;