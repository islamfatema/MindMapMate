# MindMapMate 🧠💼

A free mind map, project planner, directions helper and step counter for Android. No account, no ads, no tracking.

**[⬇️ Download the Android app](https://github.com/islamfatema/MindMapMate/releases/latest/download/MindMapMate.apk)** (3.5 MB, Android 7 or newer)

**[🌐 Open in the browser](https://islamfatema.github.io/MindMapMate/)** for iPhone, iPad and computers. On iPhone, tap Share, then **Add to Home Screen**. The step counter and the home screen widget need the Android app.

<p>
  <img src="docs/map.png" width="30%" alt="Mind map of a healthy morning routine created by AI">
  <img src="docs/list.png" width="30%" alt="The same map as a checklist">
  <img src="docs/steps.png" width="30%" alt="Step counter with calories and distance">
</p>

## Install

1. Open the download link on your phone.
2. Open the file. If Android asks, allow your browser to install apps.
3. Tap **Install**. Play Protect may say the developer is unknown, because the app is not on the Play Store.

If you have the old 1.0 version, uninstall it first. It was signed with a different key.

## Features

**Mind maps**
- Pan, pinch to zoom, hold and drag to move ideas, undo and redo
- Three layouts, branch colors, folding, six templates
- Date, priority, budget, notes, photo and contacts on every idea
- Map view and checklist view, search across all maps
- Export as PNG, PDF, text or backup file

**AI helper**
- Draws a complete map from one topic, suggests ideas, answers questions
- Uses the free Pollinations.ai service, limited to about one answer every 45 seconds. The app waits and retries.
- Without AI, paste any bulleted list and it becomes a map

**Directions**
- Type or say any address, in any country, and get the route by walking, bus or train, car or bike
- Opens Google Maps from where you are. Contacts and ideas with an address have a Directions button too

**Steps**
- Step counter using the phone's step sensor, with estimated calories and distance. It keeps counting with the screen locked

Weather shows in the app by itself after you allow approximate location once. Add the **MindMapMate weather widget** to your phone's home screen to see it all the time: it refreshes about every 30 minutes, and a tap updates it to where you are now.

Everything except AI, address suggestions and weather works offline.

## Privacy

Maps and step data stay on the phone, apart from Android's own device backup if you have it turned on. These services are contacted only when you use the feature:

| Feature | Service | What is sent |
| --- | --- | --- |
| AI | Pollinations.ai | What you type, and map titles when you ask for ideas. Never contacts, notes, photos or step data. |
| Address suggestions | Photon by Komoot | The address you are typing |
| Weather | Open-Meteo and Photon | Location rounded to about 1 km, to show the temperature and town name |
| Directions | Google Maps | The address you chose, when you tap a travel mode |

## Build

Needs Node 22, JDK 21 and the Android SDK (API 36).

```bash
npm install
npm test
npx cap sync android
cd android && ./gradlew assembleDebug
```

Plain JavaScript, HTML canvas and IndexedDB in `www/`, wrapped with Capacitor 8. The step counter is a small native plugin in [StepsPlugin.java](android/app/src/main/java/com/fateai/mindmapmate/StepsPlugin.java). All user text is drawn with `textContent` or canvas, and imported files are rebuilt field by field, so a map cannot inject code.

Designed and developed by [Fatema Islam](https://github.com/islamfatema).
