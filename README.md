<div align="center">

# 🎬 MemeCam

### turn your hands into memes 📸🤳

✦ ✦ ✦

**a silly little web app that reads your hand gestures through your camera and stamps a meme preview on the side panel in real time.** ✨

<img alt="yay" src="https://img.shields.io/badge/status-very%20certified%20meme%20machine-ff69b4" />
<img alt="yay" src="https://img.shields.io/badge/hands-required%20💅-aarrggbb" />

✦ ✦ ✦

</div>

---

## 🌈 what is this?

no seriously. you open the page, allow the camera, and wave your hand around.
the magic ml brain 🧠 figures out your **pose** and shows you a meme.

some poses have *very special images* — because ashyyy said so 🥺

| pose 🖐️ | result 🎁 |
|---|---|
| ✌️ peace | yui says hi |
| 👍 thumbs up | certified approval |
| 🤘 rock on | rock & roll |
| ☝️ one finger | you know what it is |

...and everything else just keeps the preview nice and clear (like a good little preview should be) ✨

---

## ✨ features

- 🖐️ **advanced multi-hand tracking** — both hands, live skeletons, L/R labels
- 🧠 **16+ gestures recognized** — fist, ok, peace, rock, call me, finger guns, pinky promise, and more
- 📰 **aesthetic classic newspaper vibes** — black & white, serif typography, "THE DAILY MEME"
- 🪟 **side preview panel** — stamped in with a little pop
- 🔍 **live diagnostics** — fps, hand count, model status, raw pose
- ⚡ **gpu → cpu fallback** — works even on tired machines

---

## 🚀 installation

<details>
<summary> <b> 📦 click here to install & run </b> </summary>

<br/>

**you need:** [node.js](https://nodejs.org) (v18+) and a camera 📷

### option 1 — the lazy way (recommended) 🥱

1. download / clone this repo
2. double-click **`run.bat`**
3. your browser opens `http://localhost:8123` ✨ done

### option 2 — the terminal way 💻

```bash
git clone https://github.com/ashyyhere/MemeCam.git
cd MemeCam
node server.js
```

then open **http://localhost:8123** in your browser.

> 🐛 no node? the app is static — you can also just serve the folder:
> `npx serve .` and open the url it prints.

</details>

---

## 🧠 tech behind it

<details>
<summary> <b> 🤓 click here for the nerd stuff </b> </summary>

<br/>

- **mediapipe tasks-vision** (`@mediapipe/tasks-vision@0.10.14`) — the `HandLandmarker` model gives us 21 landmarks per hand, plus handedness, in real time
- **vanilla js + es modules** — no build step, no framework, just vibes
- **canvas 2d** — for the skeleton overlay (drawn right on the camera feed), the finger readout, and the image previews
- **gesture math** — fingers are "extended" if their tip is far enough from their joint base (image-plane distance), the thumb is judged by distance from the palm center, and poses are classified from finger combos
- **stability filtering** — a pose must hold for a few frames before the meme changes, so it doesn't flicker like a broken tv 📺
- **wave detection** 🫠 — palm + horizontal oscillation = a wave
- **zero dependencies server** — a tiny `http` server in `server.js`

**file map 🗺️**

```
📁 MemeCam
 ├─ index.html      the page
 ├─ style.css       the classic paper aesthetic
 ├─ app.js          camera, tracking, preview logic
 ├─ gestures.js     finger & pose classification
 ├─ memes.js        meme pools + canvas drawing
 ├─ server.js       zero-dep local server
 ├─ run.bat         double-click launcher
 ├─ test-gestures.js synthetic classifier tests
 └─ *.jpg           the special pose images 🤫
```

</details>

---

## 🕹️ gesture guide

<details>
<summary> <b> 🖐️ click here for the gestures </b> </summary>

<br/>

| gesture | how |
|---|---|
| ✌️ peace | index + middle up |
| 👍 thumbs up | just the thumb |
| 🤘 rock on | index + pinky up |
| ☝️ one finger | any single finger up |
| ✊ fist | all fingers curled |
| 👌 ok | thumb touches index tip |
| 🤙 call me | thumb + pinky |
| 🔫 finger guns | thumb + index |
| 🫖 pinky promise | just the pinky |
| 💍 the ring | just the ring finger |
| 🖐️ high five | all fingers + thumb |
| 👋 wave | high five + wiggle |

</details>

---

<div align="center">

✦ ✦ ✦

### made with <3 by ashyyyy 🎀

*"all the memes fit to frame"*

</div>
