import React, { useState, useRef, useEffect } from "react";

const WebcamTest = () => {
    const videoRef = useRef(null);
    const [webcamError, setWebcamError] = useState(null);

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

    // Bereinigung, wenn die Komponente verlassen wird
    useEffect(() => {
        const currentVideoRef = videoRef.current;
        return () => {
            if (currentVideoRef && currentVideoRef.srcObject) {
                currentVideoRef.srcObject
                    .getTracks()
                    .forEach((track) => track.stop());
            }
        };
    }, []);

    return (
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
    );
};

export default WebcamTest;