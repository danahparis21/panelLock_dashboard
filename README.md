# PaneLock™ - Rural Barangay Solar Streetlight Monitoring Dashboard

A physical-security telemetry dashboard for rural barangays to monitor solar streetlights and deter panel theft. Developed based on the **PaneLock: Rural Solar Streetlight Panel Theft Deterrent** proposal by **Team Hot Wheels** for **Barangay Cogunan, Nasugbu, Batangas**.

---

## 🌟 Features

- **3D Digital Twin (Three.js)**: Isometric rural road segment with 10 solar streetlight poles, houses, and an authentic Filipino **Sari-Sari Store** with awning, security grille, and soda crates.
- **Dynamic Time of Day & Dark Mode Engine**:
  - **Day (Solar Noon)**: Bright daylight sky, solar panels peak charging, streetlights OFF, clean Light UI.
  - **Afternoon (Golden Sunset)**: Warm orangey sunset sky, low-angle golden sun rays.
  - **Evening (Blue Hour)**: Deep blue dusk sky, dusk sensors trigger, streetlights turn ON with warm LED light cones.
  - **Night (Midnight)**: Midnight dark sky with illuminated streetlights, and the **entire UI automatically transitions into high-contrast tactical Dark Mode**!
  - **Auto 24hr Cycle**: Seamlessly transitions time every 5 seconds.
- **Tri-Tier Movement & Tamper Alerts**:
  - **Level 1 (Caution)**: Incidental vibration or wind load.
  - **Level 2 (Warning)**: Sustained cage movement or access panel tampering.
  - **Level 3 (Priority Breach)**: Forced entry, panel disconnection, or theft in progress with emergency Tanod dispatch.
- **Maintenance Pre-Log Procedure**: Pre-logging system that automatically matches sensor trips to authorized work orders, suppressing false alarms.
- **Hardware Telemetry Simulation Drawer**: Real-time simulation of SW-420 vibration sensors and SIM800L 24hr status heartbeat SMS.
- **Audio Siren Synthesizer**: Web Audio API alert chime, warning beeps, and emergency siren.

---

## 🚀 Instant Deployment (Vercel / GitHub Pages)

This is a pure client-side web application built with **HTML5, CSS3, and JavaScript**. Zero build steps or package managers required.

### Deploying to Vercel:
1. Initialize git and commit:
   ```bash
   git init
   git add .
   git commit -m "Initial commit of PaneLock Dashboard"
   ```
2. Push to your GitHub repository.
3. Import the repository in [Vercel](https://vercel.com/new).
4. Vercel will automatically detect `index.html` and deploy your live dashboard URL in seconds!

---

## 👥 Project Proponents (Team Hot Wheels)
- **Jared Jeffrey Abellera** — Project Lead
- **Mica Danah Paris** — Technical / IoT Developer
- **Gemwil Alcaraz** — Risk & Security Analyst
- **Roel Bendaña** — Quality Assurance & Testing Lead
- **Sofia La-Arni Tapongco** — System / Requirements Analyst
- **Theresa Valiente** — Documentation & Records Officer
- **Erich Castillo** — Budget & Costing Officer
