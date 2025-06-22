import React, { useState, useRef, useEffect } from "react";
import "./WebcamTest.css";

const WebcamTest = () => {
    const videoRef = useRef(null);
    const [webcamError, setWebcamError] = useState(null);
    const [isTestingActive, setIsTestingActive] = useState(false);
    const [cameraInfo, setCameraInfo] = useState(null);
    const [testResult, setTestResult] = useState(null);
    const [availableCameras, setAvailableCameras] = useState([]);

    // Detect available cameras on component mount
    useEffect(() => {
        const detectCameras = async () => {
            try {
                const devices = await navigator.mediaDevices.enumerateDevices();
                const cameras = devices.filter(device => device.kind === 'videoinput');
                setAvailableCameras(cameras);
            } catch (err) {
                console.error('Camera detection failed:', err);
            }
        };
        detectCameras();
    }, []);

    const analyzeError = (error) => {
        const errorName = error.name || error.code;
        switch (errorName) {
            case 'NotFoundError':
            case 'DevicesNotFoundError':
                return {
                    type: 'no-camera',
                    message: 'Keine Kamera gefunden',
                    details: 'Es wurde keine Webcam an diesem Gerät erkannt. Stellen Sie sicher, dass eine Kamera angeschlossen ist.'
                };
            case 'NotAllowedError':
            case 'PermissionDeniedError':
                return {
                    type: 'permission-denied',
                    message: 'Kamera-Zugriff verweigert',
                    details: 'Die Berechtigung für den Kamera-Zugriff wurde verweigert. Bitte erlauben Sie den Zugriff in den Browser-Einstellungen.'
                };
            case 'NotReadableError':
            case 'TrackStartError':
                return {
                    type: 'hardware-error',
                    message: 'Kamera-Hardware-Fehler',
                    details: 'Die Kamera ist möglicherweise bereits von einer anderen Anwendung in Gebrauch oder defekt.'
                };
            case 'OverconstrainedError':
            case 'ConstraintNotSatisfiedError':
                return {
                    type: 'constraint-error',
                    message: 'Kamera-Anforderungen nicht erfüllbar',
                    details: 'Die angeforderte Videoqualität wird von der Kamera nicht unterstützt.'
                };
            default:
                return {
                    type: 'unknown-error',
                    message: 'Unbekannter Kamera-Fehler',
                    details: `Fehler: ${error.message || 'Unbekannt'}`
                };
        }
    };

    const startWebcamTest = async () => {
        setWebcamError(null);
        setTestResult(null);
        setIsTestingActive(true);
        
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { 
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'user'
                }
            });
            
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                
                // Wait for video metadata to load
                videoRef.current.onloadedmetadata = () => {
                    const videoTrack = stream.getVideoTracks()[0];
                    const settings = videoTrack.getSettings();
                    setCameraInfo({
                        width: settings.width || videoRef.current.videoWidth,
                        height: settings.height || videoRef.current.videoHeight,
                        deviceId: settings.deviceId,
                        label: videoTrack.label || 'Unbekannte Kamera'
                    });
                    
                    // Auto-evaluate after 3 seconds
                    setTimeout(() => {
                        setTestResult('success');
                    }, 3000);
                };
            }
        } catch (err) {
            console.error("Webcam-Fehler:", err);
            const errorInfo = analyzeError(err);
            setWebcamError(errorInfo);
            setTestResult('fail');
            setIsTestingActive(false);
        }
    };

    const stopWebcamTest = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            videoRef.current.srcObject.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
        setIsTestingActive(false);
        setCameraInfo(null);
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
        <div className="webcam-test-container">
            <h2>Webcam Test</h2>
            
            {/* Camera Detection Info */}
            {availableCameras.length === 0 && !isTestingActive && (
                <div className="camera-detection warning">
                    <strong>⚠️ Keine Kameras erkannt</strong>
                    <p>Es wurden keine Webcams gefunden. Stellen Sie sicher, dass eine Kamera angeschlossen ist.</p>
                </div>
            )}
            
            {availableCameras.length > 0 && !isTestingActive && !testResult && (
                <div className="camera-detection good">
                    <strong>📹 {availableCameras.length} Kamera(s) gefunden</strong>
                    <p>Klicken Sie auf "Test starten" um die Kamera zu aktivieren.</p>
                </div>
            )}

            {/* Test Result Display */}
            {testResult && (
                <div className={`test-result ${testResult}`}>
                    {testResult === 'success' ? (
                        <>
                            <div className="result-icon">✅</div>
                            <div className="result-text">
                                <strong>WEBCAM FUNKTIONIERT</strong>
                                {cameraInfo && (
                                    <p>Auflösung: {cameraInfo.width}×{cameraInfo.height} • {cameraInfo.label}</p>
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="result-icon">❌</div>
                            <div className="result-text">
                                <strong>WEBCAM-PROBLEM</strong>
                                <p>Die Kamera konnte nicht aktiviert werden.</p>
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* Video Container with fixed dimensions */}
            <div className="video-container">
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="webcam-video"
                    style={{ display: isTestingActive ? 'block' : 'none' }}
                ></video>
                
                {!isTestingActive && !webcamError && (
                    <div className="video-placeholder">
                        <div className="placeholder-content">
                            <div className="camera-icon">📷</div>
                            <p>Kamera-Vorschau wird hier angezeigt</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Controls */}
            <div className="controls">
                {!isTestingActive ? (
                    <button 
                        onClick={startWebcamTest}
                        disabled={availableCameras.length === 0}
                    >
                        {testResult ? "Erneut testen" : "Test starten"}
                    </button>
                ) : (
                    <button onClick={stopWebcamTest} className="stop-button">
                        Test beenden
                    </button>
                )}
            </div>

            {/* Error Display */}
            {webcamError && (
                <div className={`error-details ${webcamError.type}`}>
                    <div className="error-header">
                        <strong>{webcamError.message}</strong>
                    </div>
                    <p>{webcamError.details}</p>
                    {webcamError.type === 'permission-denied' && (
                        <div className="help-text">
                            <p><strong>Hilfe:</strong></p>
                            <ul>
                                <li>Klicken Sie auf das Kamera-Symbol in der Adressleiste</li>
                                <li>Wählen Sie "Zulassen" für Kamera-Zugriff</li>
                                <li>Laden Sie die Seite neu und versuchen Sie es erneut</li>
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default WebcamTest;