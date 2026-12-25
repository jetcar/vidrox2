# Graph Report - vidrox  (2026-12-25)

## Corpus Check
- 82 files · ~37,821 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: .xml 8, (none) 4, .properties 2)

## Summary
- 910 nodes · 1653 edges · 63 communities (35 shown, 28 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 67 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7317c5f8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- WebViewModel
- YoutubeWVWebViewSupport.kt
- raw/userscripts.js
- SponsorBlockClient
- DownloaderVM.kt
- scripts
- capture.mjs
- .body
- assets/userscripts.js
- remote/MainActivity.kt
- Foundation
- WebViewClient
- Implementation Plan: VidroX for iPhone
- ai-analyze.mjs
- vidrox/MainActivity.kt
- managePerms.kt
- RemoteScreen
- ADR-001: Build an unsigned iOS package for Sideloadly
- VidroX
- Spec: VidroX for iPhone
- LayoutDebugBorders.kt
- YouTube TV fixture capture for filtering
- Android VidroX Remote Tasks
- RemoteAction
- package-ipa.sh
- Coordinator
- RemoteRelease.kt
- ScriptBridge
- .pageZoom
- RemoteControlServer.kt
- ADR-002: Use NSD and a local TCP protocol for Android remote control
- View
- RemoteKey
- manageUpdate.kt
- .addUserScript
- SwiftUI
- YoutubeWV
- WebViewClient
- analyze.mjs
- Specification: VidroX Remote Protocol
- Specification: VidroX Remote for Android
- package.json
- CAPABILITY-MAP-android-remote.md
- ClientError
- NetworkCallback
- adblock.test.mjs
- .shouldInterceptRequest
- save-storage-state.mjs
- Specification: Android VidroX Receiver
- readRaw

## God Nodes (most connected - your core abstractions)
1. `WebViewModel` - 28 edges
2. `YoutubeWV()` - 27 edges
3. `RemoteAction` - 16 edges
4. `RemoteCommand` - 15 edges
5. `Coordinator` - 14 edges
6. `RemoteDiscovery` - 14 edges
7. `RemoteControlServer` - 13 edges
8. `ScriptBridge` - 13 edges
9. `RemoteKey` - 12 edges
10. `JavaScriptEvaluator` - 10 edges

## Surprising Connections (you probably didn't know these)
- `Behavior` --references--> `YoutubeWV()`  [INFERRED]
  SPEC-android-receiver.md → app/src/main/java/com/jetcar/vidrox/ui/screens/YoutubeWV.kt
- `YouTubeBrowser()` --calls--> `WebChromeClient`  [EXTRACTED]
  remote/src/main/java/com/jetcar/vidrox/remote/YouTubeBrowser.kt → app/src/main/java/com/jetcar/vidrox/utils/managePerms.kt
- `.body` --calls--> `ContentView`  [INFERRED]
  ios/VidroX/App/VidroXApp.swift → ios/VidroX/App/ContentView.swift
- `ControlButton()` --references--> `RemoteAction`  [EXTRACTED]
  remote/src/main/java/com/jetcar/vidrox/remote/MainActivity.kt → remote-core/src/main/kotlin/com/jetcar/vidrox/remote/core/RemoteProtocol.kt
- `YoutubeWV()` --calls--> `SplashLoading()`  [INFERRED]
  app/src/main/java/com/jetcar/vidrox/ui/screens/YoutubeWV.kt → app/src/main/java/com/jetcar/vidrox/ui/screens/SplashLoading.kt

## Import Cycles
- None detected.

## Communities (63 total, 28 thin omitted)

### Community 0 - "WebViewModel"
Cohesion: 0.20
Nodes (3): WebViewModel, .versionLabel, WebViewModelTests

### Community 2 - "raw/userscripts.js"
Cohesion: 0.08
Nodes (28): addMenuButton(), applyShortsHidingCSS(), captureAdRangesFromPlayerResponse(), collectDeclaredAdRanges(), customAction(), execute_once_dom_loaded(), filterAdsFromSectionList(), filterShortsFromSectionList() (+20 more)

### Community 4 - "DownloaderVM.kt"
Cohesion: 0.06
Nodes (7): InvalidUpdateException, UpdateViewModel, fetchScripts(), NetworkBridge, UpdateInstallReceiver, RemoteUpdateInstallReceiver, InvalidRemoteUpdate

### Community 5 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, ai-analyze, analyze, capture, check, save-storage-state, test

### Community 6 - "capture.mjs"
Cohesion: 0.19
Nodes (18): AD_RESPONSE_KEYWORDS, buildCaptureTargets(), buildResponseFileName(), captureTarget(), DEFAULT_CAPTURES, isTextualContentType(), main(), matchesAdSignal() (+10 more)

### Community 7 - ".body"
Cohesion: 0.21
Nodes (5): .body, LoadingOverlay, .body, OfflineOverlay, .body

### Community 8 - "assets/userscripts.js"
Cohesion: 0.12
Nodes (16): addMenuButton(), applyShortsHidingCSS(), customAction(), execute_once_dom_loaded(), getSearchBar(), getShelfTitleText(), installShortsHidingObserver(), isShortsEndpoint() (+8 more)

### Community 9 - "remote/MainActivity.kt"
Cohesion: 0.05
Nodes (10): UpdateAppScreen(), UpdateDialog(), YTButton(), SplashLoading(), DirectionPadOverlay(), NavigationButton(), OfflineOverlay(), RemoteUpdateDialog() (+2 more)

### Community 10 - "Foundation"
Cohesion: 0.18
Nodes (7): Combine, CoreGraphics, Foundation, ContentRuleTests, VidroX, WebKit, XCTest

### Community 12 - "Implementation Plan: VidroX for iPhone"
Cohesion: 0.07
Nodes (26): ExitBridge, Architecture Decisions, Architecture Decisions, Checkpoint: Complete, Checkpoint: End to End, Checkpoint: Foundation, Checkpoint: Receiver, Checkpoint: Web Integration (+18 more)

### Community 13 - "ai-analyze.mjs"
Cohesion: 0.17
Nodes (17): AD_CLASS_PATTERNS, AD_JSON_KEY_SET, AD_JSON_KEYS, AD_URL_KEYWORDS, buildPrompt(), callGitHubModels(), collectAdPayloadSignals(), __dirname (+9 more)

### Community 17 - "managePerms.kt"
Cohesion: 0.23
Nodes (3): hasPermission(), rememberWebChromeClient(), WebChromeClient

### Community 18 - "RemoteScreen"
Cohesion: 0.14
Nodes (10): ConnectionPanel(), ControlButton(), ControlsPanel(), DevicePickerDialog(), MainActivity, RemoteLayout(), RemoteScreen(), VidroXRemoteTheme() (+2 more)

### Community 19 - "ADR-001: Build an unsigned iOS package for Sideloadly"
Cohesion: 0.17
Nodes (11): Ad Hoc signed IPA, ADR-001: Build an unsigned iOS package for Sideloadly, Alternatives Considered, Consequences, Context, Date, Decision, Local Xcode build (+3 more)

### Community 20 - "VidroX"
Cohesion: 0.17
Nodes (11): After Installation, Android phone remote, Build Instructions, Building from Source, Contributing, Features, How Shorts Blocking Works, iPhone build for Sideloadly (+3 more)

### Community 21 - "Spec: VidroX for iPhone"
Cohesion: 0.18
Nodes (10): Boundaries, Code Style, Commands, Objective, Open Questions, Project Structure, Spec: VidroX for iPhone, Success Criteria (+2 more)

### Community 23 - "YouTube TV fixture capture for filtering"
Cohesion: 0.22
Nodes (8): Create a storage state locally, Good maintenance workflow, How to use the artifacts, Recommended capture targets, Secret required, What the capture workflow does, Why this is safer than auto-rewriting filters, YouTube TV fixture capture for filtering

### Community 24 - "Android VidroX Remote Tasks"
Cohesion: 0.12
Nodes (16): Android VidroX Remote Tasks, Checkpoint: Complete, Checkpoint: End to End, Checkpoint: Web Integration, Task 1: Add the iOS project and WebView shell, Task 2: Inject scripts and block advertising hosts, Task 3: Implement native JavaScript bridges, Task 4: Add iPhone controls and connection UI (+8 more)

### Community 25 - "RemoteAction"
Cohesion: 0.07
Nodes (18): WebViewRemoteDispatcher, dispatchDpadKey(), RemoteAction, BACK, DOWN, LEFT, OPEN, PLAY_PAUSE (+10 more)

### Community 36 - "RemoteRelease.kt"
Cohesion: 0.15
Nodes (9): compareVersions(), fetchRemoteRelease(), findRemoteApkAsset(), getRemoteUpdate(), localVersion(), remoteAssetName(), RemoteRelease, RemoteUpdateViewModel (+1 more)

### Community 39 - "RemoteControlServer.kt"
Cohesion: 0.06
Nodes (5): RemoteControlServer, RegistrationListener, RemoteDiscovery, ResolveListener, ResolveRequest

### Community 40 - "ADR-002: Use NSD and a local TCP protocol for Android remote control"
Cohesion: 0.17
Nodes (11): ADR-002: Use NSD and a local TCP protocol for Android remote control, Alternatives Considered, Cloud relay, Consequences, Context, Date, Decision, Google Cast SDK (+3 more)

### Community 41 - "View"
Cohesion: 0.18
Nodes (6): ContentView, ButtonStyle, .remoteControl, DirectionPadView, .body, RemoteControlButtonStyle

### Community 42 - "RemoteKey"
Cohesion: 0.18
Nodes (8): RemoteKey, down, escape, .event, left, right, select, up

### Community 43 - "manageUpdate.kt"
Cohesion: 0.17
Nodes (9): YoutubeVM, JavaScriptEvaluator, compareVersions(), fetchUpdate(), findApkAsset(), getLocalVersion(), getSkipVersion(), getUpdate() (+1 more)

### Community 46 - "SwiftUI"
Cohesion: 0.15
Nodes (5): VidroXApp, .body, ContentViewLayoutTests, SwiftUI, UIKit

### Community 47 - "YoutubeWV"
Cohesion: 0.28
Nodes (7): YoutubeWV(), configureCookies(), configureFocusAndTouch(), configureScale(), configureWebSettings(), shouldCheckForUpdate(), tryAddDocumentStartScript()

### Community 49 - "analyze.mjs"
Cohesion: 0.23
Nodes (14): AD_CLASS_PATTERNS, AD_JSON_KEY_SET, AD_JSON_KEYS, AD_KEYWORDS, analyzeFixtures(), collectAdPayloadSignals(), extractExternalScriptUrls(), findAdNetworkEndpoints() (+6 more)

### Community 50 - "Specification: VidroX Remote Protocol"
Cohesion: 0.33
Nodes (5): Contract, Goal, Security boundaries, Specification: VidroX Remote Protocol, Success criteria

### Community 51 - "Specification: VidroX Remote for Android"
Cohesion: 0.40
Nodes (4): Behavior, Goal, Specification: VidroX Remote for Android, Success criteria

### Community 52 - "package.json"
Cohesion: 0.29
Nodes (6): playwright, dependencies, playwright, name, private, type

### Community 55 - "ClientError"
Cohesion: 0.25
Nodes (5): ClientError, disallowedEndpoint, invalidResponse, invalidURL, unsuccessfulStatus

### Community 57 - "adblock.test.mjs"
Cohesion: 0.18
Nodes (5): ad, continuation, nextTile, source, tile

### Community 59 - ".shouldInterceptRequest"
Cohesion: 0.38
Nodes (3): emptyResponse(), isAdUrl(), How Ad Blocking Works

### Community 61 - "Specification: Android VidroX Receiver"
Cohesion: 0.33
Nodes (5): Behavior, Failure handling, Goal, Specification: Android VidroX Receiver, Success criteria

## Knowledge Gaps
- **146 isolated node(s):** `CoreGraphics`, `.body`, `.body`, `invalidURL`, `disallowedEndpoint` (+141 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 302 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `WebViewModel` connect `WebViewModel` to `Coordinator`, `.body`, `View`, `Foundation`, `RemoteKey`?**
  _High betweenness centrality (0.155) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `WebViewModel` (e.g. with `ContentView` and `.testCancelledNavigationDoesNotShowOfflineState()`) actually correct?**
  _`WebViewModel` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `CoreGraphics`, `.body`, `.body` to the rest of the system?**
  _146 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `raw/userscripts.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08080808080808081 - nodes in this community are weakly interconnected._
- **Why does `ExitBridge` connect `Implementation Plan: VidroX for iPhone` to `remote/MainActivity.kt`, `YoutubeWV`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Are the 12 inferred relationships involving `YoutubeWV()` (e.g. with `SplashLoading()` and `DirectionPadOverlay()`) actually correct?**
  _`YoutubeWV()` has 12 INFERRED edges - model-reasoned connections that need verification._
- **Should `DownloaderVM.kt` be split into smaller, more focused modules?**
  _Cohesion score 0.058173076923076925 - nodes in this community are weakly interconnected._