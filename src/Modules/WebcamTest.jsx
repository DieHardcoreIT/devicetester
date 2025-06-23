import React, { useState, useRef, useEffect } from "react";
import "./WebcamTest.css";

const WebcamTest = () => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [webcamError, setWebcamError] = useState(null);
    const [isTestingActive, setIsTestingActive] = useState(false);
    const [cameraInfo, setCameraInfo] = useState(null);
    const [testResult, setTestResult] = useState(null);
    const [availableCameras, setAvailableCameras] = useState([]);
    const [privacyCoverDetected, setPrivacyCoverDetected] = useState(false);
    const detectionIntervalRef = useRef(null);
    const evaluationTimeoutRef = useRef(null);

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

    // Detect if camera is covered or showing black screen
    const detectPrivacyCover = () => {
        if (!videoRef.current || !canvasRef.current) return;
        
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        
        // Set canvas size to match video
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        
        // Draw current video frame to canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Get image data
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        // Calculate color variance and darkness
        let darkPixels = 0;
        let totalBrightness = 0;
        const colorMap = new Map();
        const threshold = 30; // Brightness threshold for "dark" pixels
        
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const brightness = (r + g + b) / 3;
            
            // Create color key (reduce precision to group similar colors)
            const colorKey = `${Math.floor(r/10)*10},${Math.floor(g/10)*10},${Math.floor(b/10)*10}`;
            colorMap.set(colorKey, (colorMap.get(colorKey) || 0) + 1);
            
            totalBrightness += brightness;
            if (brightness < threshold) {
                darkPixels++;
            }
        }
        
        const totalPixels = data.length / 4;
        const darkPercentage = (darkPixels / totalPixels) * 100;
        const avgBrightness = totalBrightness / totalPixels;
        
        // Check color uniformity - if most pixels are the same color
        const mostCommonColorCount = Math.max(...colorMap.values());
        const colorUniformity = (mostCommonColorCount / totalPixels) * 100;
        
        // Privacy cover detected if:
        // 1. More than 95% of pixels are dark OR
        // 2. Average brightness is very low OR
        // 3. More than 80% of pixels are the same color (uniform image)
        if (darkPercentage > 95 || avgBrightness < 10 || colorUniformity > 80) {
            setPrivacyCoverDetected(true);
        } else {
            setPrivacyCoverDetected(false);
        }
    };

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
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    aspectRatio: { ideal: 4/3 },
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
                    
                    // Start privacy cover detection after 1 second
                    setTimeout(() => {
                        // Initial detection
                        detectPrivacyCover();
                        
                        // Start periodic detection
                        detectionIntervalRef.current = setInterval(detectPrivacyCover, 1000);
                        
                        // Auto-evaluate after 3 seconds total (2 more seconds)
                        evaluationTimeoutRef.current = setTimeout(() => {
                            // Will be handled by useEffect watching privacyCoverDetected
                            if (!webcamError) {
                                setTestResult('pending-evaluation');
                            }
                        }, 2000);
                    }, 1000);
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
        if (detectionIntervalRef.current) {
            clearInterval(detectionIntervalRef.current);
            detectionIntervalRef.current = null;
        }
        setIsTestingActive(false);
        setCameraInfo(null);
        setPrivacyCoverDetected(false);
    };

    // Handle test evaluation based on privacy cover detection
    useEffect(() => {
        if (testResult === 'pending-evaluation' && isTestingActive) {
            if (!privacyCoverDetected) {
                setTestResult('success');
            }
            // If privacy cover is detected, don't set any result, just keep showing the warning
        }
    }, [privacyCoverDetected, testResult, isTestingActive]);

    // Bereinigung, wenn die Komponente verlassen wird
    useEffect(() => {
        const currentVideoRef = videoRef.current;
        return () => {
            if (currentVideoRef && currentVideoRef.srcObject) {
                currentVideoRef.srcObject
                    .getTracks()
                    .forEach((track) => track.stop());
            }
            if (detectionIntervalRef.current) {
                clearInterval(detectionIntervalRef.current);
            }
            if (evaluationTimeoutRef.current) {
                clearTimeout(evaluationTimeoutRef.current);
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
            {testResult && !privacyCoverDetected && (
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

            {/* Privacy Cover Warning */}
            {privacyCoverDetected && isTestingActive && (
                <div className="privacy-cover-warning">
                    <div className="warning-icon">🔒</div>
                    <div className="warning-text">
                        <strong>Privatsphäreschutz erkannt</strong>
                        <p>Die Kamera scheint abgedeckt zu sein oder zeigt ein schwarzes Bild. Bitte entfernen Sie die Abdeckung.</p>
                    </div>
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

            {/* Hidden canvas for privacy detection */}
            <canvas 
                ref={canvasRef} 
                style={{ display: 'none' }}
            ></canvas>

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