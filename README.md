# Red Canyon Frontier

An open-world 3D Western frontier adventure built with modular **Three.js** ES modules—designed to run directly in any modern browser or on **GitHub Pages** with zero build steps, and fully optimized for **Apple Magic Keyboard & Trackpad** (iPadOS & macOS).

## Magic Keyboard & Trackpad Compatibility
- **No Pointer Lock Required**: Works seamlessly in iPadOS Safari and macOS Safari/Chrome using **Arrow Keys (`← ↑ ↓ →`)**, **Trackpad Click-and-Drag**, or **Two-Finger Trackpad Pan** to look around.
- **Trackpad-Ergonomic Aim & Fire**: Press **`C`** (or two-finger tap) to toggle Over-the-Shoulder Aim without having to hold down two trackpad fingers simultaneously, and press **`Enter` / `Return`** (or single-click the trackpad) to fire the Target Repeater or throw your Lasso.
- **No `Esc` Key Needed**: Press **`P`** anytime to pause or view the controls overlay on compact iPad Magic Keyboards that do not have a physical `Esc` key.

## Controls
| Key / Input | Action |
| :--- | :--- |
| **W A S D** | Move / Steer Quarter Horse |
| **Arrow Keys (`← ↑ ↓ →`) / Trackpad Drag** | Look Around |
| **Shift** | Sprint (On Foot) / Gallop (Mounted) |
| **Space** | Jump |
| **E** | Mount / Dismount Quarter Horse |
| **C** or **Two-Finger Click** | Toggle Over-the-Shoulder Aim |
| **Enter / Return** or **Trackpad Click** | Fire Target Repeater / Throw Lasso |
| **F** | Toggle Dead-Eye Slow Motion |
| **1 / 2** or **Q** | Switch between Target Repeater and Lasso |
| **G** | Toggle Handheld Oil Lantern |
| **R** | Rest at Campfire (Restores Cores & Advances Time) |
| **P** | Pause / Show Controls |

## Running Locally or Deploying to GitHub Pages
1. **Local Server**: Because this project uses native ES Modules (`type="module"`), serve the folder over HTTP:
   ```bash
   npx serve .
   # or with Python:
   python3 -m http.server 8080
   ```
2. **GitHub Pages**: Push all files to a GitHub repository, open **Settings → Pages**, select your `main` branch (`/(root)`), and click **Save** to publish your playable 3D game online.
