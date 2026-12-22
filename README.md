# Skyquill Dash

**For Online Play: [https://shabbirmai124.github.io/Skyquill-Dash-Pro.github.io/](https://shabbirmai124.github.io/Skyquill-Dash-Pro.github.io/)**

**Skyquill Dash** is a feature-rich, modern web-based arcade game that brings fast-paced, skill-based sky-runner gameplay to the browser with a professional, polished UI and extended gameplay mechanics.

Created by **Md Shabbir Mia**.

## 🎮 Features

* **Classic Arcade Gameplay**: Tap or press space to fly, dodge sky-pylons, and survive as long as you can.
* **Coin System & Shop**: Collect star tokens and coins during gameplay to unlock unique Courier Skins (each with distinct colors and effects).
* **Combo Multipliers**: Navigate through pylons quickly in succession to build up combos and earn bonus points/coins.
* **Achievements**: Complete specific milestones to earn awards and extra coin rewards.
* **Daily Rewards**: Come back every 24 hours to claim your free coin bonus.
* **Themes & Difficulties**: Switch between visually distinct environments (Day, Night, Space, Forest) and adjust the challenge level (Easy, Normal, Hard).
* **Local Leaderboard**: Keeps track of your top 10 best personal runs.
* **Responsive UI**: Features a modern, "glassmorphism" overlay design that scales perfectly on desktop, tablet, and mobile browsers.

## 💻 Built With (Tech Stack)

This project is built using pure, vanilla web technologies without any heavy game engines (like Unity or Godot), relying entirely on the browser's native rendering capabilities.

* **HTML5**: Used for structuring the UI overlays and providing the `<canvas>` element where the game is drawn.
* **CSS3**: Handles all the beautiful UI styling, glassmorphism effects, CSS animations, responsive layouts, and menu transitions.
* **JavaScript (ES6+)**: The core engine of the game. It handles physics, collision detection, particle systems, saving/loading data (via LocalStorage), audio management, and rendering to the Canvas.
* **Node.js & Express**: Serves the application and game modules locally during development and in production.

## 🚀 How to Run Locally

1. Make sure you have [Node.js](https://nodejs.org/) installed on your machine.
2. Open your terminal in the project directory.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to `http://localhost:3000/`.

## 📦 How to Build for Production

To verify the production build and assets:

```bash
npm run build
```

You can also run the physics tests and syntax checks:

```bash
npm test
npm run lint
```
