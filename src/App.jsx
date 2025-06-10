import React from "react";
import WebcamTest from "./Modules/WebcamTest.jsx";
import AudioTest from "./Modules/AudioTest.jsx";
import MicTest from "./Modules/MicTest.jsx";
import KeyboardTest from "./Modules/KeyboardTest.jsx";
import BatteryTest from "./Modules/BatteryTest.jsx";
import ScreenTester from "./Modules/ScreenTester.jsx";
import "./App.css";

function App() {
    return (
        <div className="App">
            <h1>Geräte-Tester</h1>
            <WebcamTest />
            <AudioTest />
            <MicTest />
            <KeyboardTest />
            <BatteryTest />
            <ScreenTester />
        </div>
    );
}

export default App;