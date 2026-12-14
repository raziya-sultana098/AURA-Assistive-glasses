# VisionBridge AI

**A visual and interactive concept for assistive technology**

> **Prototype, not a device:** VisionBridge AI is a browser-based software
> prototype with predefined, simulated AI outputs. It does not connect to
> smart glasses or other hardware, access a camera or microphone, process live
> images or audio, or run AI models. It is not a validated assistive or safety
> tool.

## Project overview

VisionBridge AI explores how visual and auditory information might be
presented through one accessible interface. It is designed around two broad
audiences:

- Blind and low-vision people, who may benefit from access to information
  about objects, visible text, and spatial context.
- Deaf and hard-of-hearing people, who may benefit from visual access to
  spoken words and selected environmental sound cues.

The project is a college technology-summit concept. The current deliverable
is a static web application built with HTML, CSS, and JavaScript. Users can
navigate a dashboard, explore sample Visual and Hearing Assistance screens,
use accessibility and module settings, and invoke a Voice Assistant for
predefined text. Settings are saved in the browser's local storage. Every
visual or hearing assistance output is predefined demonstration content—not
a live detection or recognition result.

The Voice Assistant uses the browser's built-in SpeechSynthesis API to speak
sample scene descriptions and sample text on request. This is ordinary
browser text-to-speech, not an AI model; available voices and audible output
depend on the browser and device.

## What has been built—and why it matters

| Completed work | What the prototype demonstrates | Why it matters |
| --- | --- | --- |
| **Unified application** | A shared dashboard and navigation connect Visual Assistance, Hearing Assistance, Settings, and project information. | It presents the work as one coherent concept, rather than disconnected demonstrations. |
| **Visual Assistance** | Users can explore predefined scene, object, text, and relative-depth examples. The Voice Assistant can speak the sample description or read sample text. | It lets the team demonstrate how visual information might be presented accessibly without implying that a camera or vision model is running. |
| **Hearing Assistance** | Users can preview sample captions in available language examples, trigger visual sound-category alerts, and review or clear sample alert history. | It demonstrates how captions and notifications could be presented and controlled, without claiming to listen for real speech or sounds. |
| **Voice and accessibility settings** | Users can configure browser speech, assistance modes, captions, sound notifications, text size, contrast, and motion preferences. Settings are saved in the browser. | It highlights user choice and personalization as part of the interface—not just the proposed technology. |
| **Research and presentation materials** | The project documents the problem, research-gap hypothesis, proposed architecture and technologies, limitations, screenshots, local run instructions, and a suggested two-member workflow. | It helps presenters and reviewers distinguish completed interface work from future technical proposals and understand what still needs research. |

This work matters because an assistive interface must do more than display
technical outputs: people need understandable information, meaningful
controls, and honest communication about uncertainty and limitations. A
software prototype can make those design questions visible for discussion
before any sensor or AI integration is considered. It does **not** establish
that the concept improves accessibility, is useful to intended users, or is
safe or reliable; those questions require appropriate research and evaluation.

## Problem statement

People with different vision and hearing access needs may want information
about their surroundings in formats that are easier to perceive. Visual
tasks can include identifying nearby objects, reading environmental text,
and understanding spatial relationships. Hearing-access tasks can include
following conversation and noticing selected environmental sounds.

Needs and preferences vary by person, situation, language, and task. The
design challenge is to explore how these kinds of information could be
organized clearly and accessibly without implying certainty, overwhelming
the user, or presenting automated output as a substitute for personal
judgment or established support.

## Research gap hypothesis

**Hypothesis to investigate:** There may be an interaction-design gap in how
visual and auditory information is prioritized and presented together in a
user-controlled interface—especially how uncertainty, notification burden,
and privacy are communicated.

This is a hypothesis, not a verified gap, novelty claim, or research finding.
Existing products already address parts of visual assistance, speech
transcription, and sound awareness. Establishing a gap would require a
structured review and appropriately planned conversations or co-design with
people with lived experience. The project does not claim that such research
has been completed.

## Proposed solution

The concept brings two sample-driven experiences into one application:

- **Visual Assistance:** choose a predefined scene and inspect illustrative
  object labels, a text example, and a qualitative relative-depth description.
  The user can ask the Voice Assistant to describe the selected scene or read
  the sample text.
- **Hearing Assistance:** view a timed, prewritten caption sample; switch
  between stored language examples; preview sound-category notifications;
  filter or clear a predefined notification history; and turn captions and
  visual sound notifications on or off.

Shared navigation connects the dashboard, both modes, project information,
and settings for browser speech, assistance modes, captions, sound
notifications, text size, contrast, and motion. The interface demonstrates a
possible presentation approach only; it does not demonstrate or evaluate the
proposed AI pipeline.

## Prototype screenshots

Screenshots below show the actual sample-only application. All results shown
are simulated and must not be interpreted as live assistance.

### Visual Assistance

![VisionBridge AI Visual Assistance screen showing a predefined scene and illustrative sample outputs](screenshots/visual-assistance.png)

### Hearing Assistance

![VisionBridge AI Hearing Assistance screen showing a sample caption, sound categories, and predefined notification history](screenshots/hearing-assistance.png)

## System architecture

### What is implemented

```text
User
  |
  v
Static browser application (HTML, CSS, JavaScript)
  |
  +-- Shared dashboard, hash navigation, About, local settings
  |
  +-- Visual Assistance
  |     predefined scene choice -> illustrative object/text/depth examples
  |                              -> optional browser text-to-speech
  |
  +-- Hearing Assistance
        stored caption examples -> sample sound alerts and history
```

The Visual and Hearing screens display predefined content. There is no
camera/microphone input, model inference, backend service, or hardware
connection in this implementation. Browser text-to-speech is triggered only
by the user and reads fixed sample text. Presentation settings are stored in
local storage on the current browser.

### Proposed future architecture—not implemented

```text
                     User-controlled interface
                                |
                    Input and consent boundary
                     /                    \
             Future visual path       Future audio path
          image input, if approved   audio input, if approved
                   |                       |
             OpenCV preparation       audio preparation
             /      |       \            /        \
         YOLOv8   EasyOCR   Depth     Whisper     YAMNet
        objects    text   estimation transcript sound classes
             \      |       /            \        /
              Future result normalization and uncertainty
                                |
                  Accessible, user-controlled display
```

This diagram is a planning concept only. It does not describe components
running in the current application. Any future sensor access, model hosting,
or collection of user data would require separate technical, privacy,
security, licensing, and user-centered review.

## Proposed technologies and algorithms

These are candidates for future evaluation, not dependencies or implemented
features. No model version, weights, dataset, runtime, or deployment device
has been selected. More context and references are in
[Research and Technical Planning](docs/research-and-technical-planning.md).

| Candidate | Possible role in a future system | Important limitation |
| --- | --- | --- |
| **YOLOv8** | Single-stage object detection; could produce object classes, bounding boxes, and model scores. | A detection is not a guarantee of correct identification or safety. Coverage, occlusion, lighting, latency, and licensing would need review. |
| **OpenCV** | Image-processing toolkit for operations such as resizing, color conversion, and input-quality checks before a vision model. | It is not itself an object-recognition model; preprocessing can affect downstream results. |
| **Depth estimation** | A monocular depth-estimation model could provide a relative near/far map from an image. | Relative depth is not automatically a measured distance and should not be treated as mobility or navigation guidance. |
| **EasyOCR** | Text detection and recognition for printed text in an image, potentially with text locations and confidence values. | Blur, glare, layout, handwriting, and language/script coverage can affect results. |
| **Whisper** | Automatic speech recognition that could produce a transcript from an audio sample. | Noise, overlapping speakers, accents, and language affect transcription; a transcript is not a verified record. |
| **YAMNet** | Audio-event classification that could assign scores to environmental sound categories. | A class score does not establish certainty, source location, or full context; missed and false alerts must be evaluated. |

Technology selection is not complete. Before any integration, candidates would
need to be compared using documented scenarios and suitable data, with
attention to task quality, robustness, latency, compute requirements,
accessibility, privacy, licensing, and the consequences of errors. No
performance metrics are claimed for this prototype.

## Limitations and responsible use

- The application uses predefined examples; no image or audio is analyzed.
- Browser speech synthesis can speak fixed sample text when supported; it
  does not recognize speech, describe an unseen scene, or generate AI output.
  Voice availability and audible playback depend on browser/device support.
- There is no real-time transcription, sound detection, OCR, object
  recognition, or depth estimation.
- Hearing language options select prewritten samples; they do not translate
  live speech or audio.
- Visual depth descriptions are illustrative and are not measurements.
- The prototype has no hardware integration and is not a working pair of
  smart glasses.
- No model accuracy, latency, usability, or safety evaluation is reported.
- No completed user study or co-design findings are represented here.
- Sample alerts are not emergency notifications. Do not rely on this concept
  for navigation, hazard detection, medical decisions, or other safety-critical
  tasks.

## Future development possibilities

Possible next steps—subject to scope approval and appropriate review—include:

1. Conduct accessible co-design or interviews with intended users, with
   informed consent and any required institutional approval.
2. Test the interface with assistive technologies and review it against
   accessibility standards, including keyboard use, focus visibility,
   screen-reader behavior, contrast, text scaling, and reduced motion.
3. Define user-centered scenarios and evaluation criteria before comparing
   candidate models on appropriate, documented data.
4. Investigate uncertainty presentation, notification controls, failure
   states, language coverage, and the risk of false or missed outputs.
5. Evaluate privacy-preserving processing options, model/data licenses,
   resource requirements, and deployment constraints before considering
   sensors or hardware.

These are possibilities, not committed features or completed work.

## Run the prototype locally

The project is a static website. It has no package installation, build step,
or external runtime dependency.

### Open the file directly

1. Download or clone this repository.
2. Open `index.html` in a current desktop browser.
3. Use the navigation to explore Overview, Visual, Hearing, Settings, and
   About.

### Optional: use a local static server

If Python is installed, open PowerShell in the repository folder and run:

```powershell
py -m http.server 8000
```

Then open `http://localhost:8000` in a browser. Stop the server with
`Ctrl+C`. This serves the same static prototype; it does not enable AI or
hardware features.

## Two-member contribution structure

The following is a **suggested role split**, not a record of who completed
which work. Replace the labels with the contributors' names and adjust the
responsibilities to match actual contributions before submission.

| Contributor | Suggested area of ownership |
| --- | --- |
| **Member 1 — Interface and Visual Assistance** | Coordinate shared layout and design consistency; maintain the dashboard, Visual Assistance presentation, responsive behavior, and related screenshot assets. |
| **Member 2 — Hearing Assistance and Research** | Coordinate the Hearing Assistance sample experience; maintain research/technology documentation and review the proposed architecture and limitations. |
| **Both members — Integration and review** | Agree on scope, review each other's changes, check accessibility and responsive behavior, verify that simulated content is clearly labeled, and prepare the final presentation together. |

Use focused branches and pull requests, with one contributor reviewing the
other's changes. See [the collaboration guide](docs/collaboration.md) for the
repository workflow.

## Project structure

| Path | Purpose |
| --- | --- |
| `README.md` | Project overview, scope, research hypothesis, proposed architecture and technologies, limitations, run instructions, and contribution structure. |
| `index.html` | Unified dashboard, navigation, assistance views, settings, and project information. |
| `.gitignore` | Excludes generated dependencies, build output, and common operating-system files. |
| `.github/` | GitHub collaboration materials. |
| `.github/pull_request_template.md` | Shared checklist for describing and reviewing proposed changes. |
| `styles/` | Shared presentation and design foundation. |
| `styles/design-tokens.css` | Shared color, typography, spacing, shape, and focus-ring tokens. |
| `styles/base.css` | Global styles and responsive layouts for the dashboard and prototype views. |
| `scripts/` | Browser-side navigation and predefined sample interactions. |
| `scripts/app.js` | Hash navigation, local settings persistence, predefined sample interactions, and optional browser SpeechSynthesis playback; no model inference or sensor APIs. |
| `scripts/README.md` | Documents script responsibilities, browser speech, and the non-hardware/non-AI boundary. |
| `src/` | Documentation for the assistance experiences. |
| `src/visual-assistance/` | Visual Assistance module documentation. |
| `src/visual-assistance/README.md` | Documents Visual Assistance sample behavior and scope. |
| `src/hearing-assistance/` | Hearing Assistance module documentation. |
| `src/hearing-assistance/README.md` | Documents Hearing Assistance samples and proposed technologies. |
| `assets/` | Local asset guidance for the prototype. |
| `assets/images/` | Image asset guidance. |
| `assets/images/README.md` | Image-use and accessibility expectations. |
| `assets/icons/` | Icon asset guidance. |
| `assets/icons/README.md` | Icon-use and attribution expectations. |
| `docs/` | Research and collaboration documents. |
| `docs/research-and-technical-planning.md` | Detailed problem framing, existing technology overview, research hypothesis, objectives, proposed architecture, candidate technologies, and references. |
| `docs/collaboration.md` | Two-person branch, pull-request, and review workflow. |
| `screenshots/` | Captured views of the visual prototype. |
| `screenshots/visual-assistance.png` | Captured view of the Visual Assistance sample screen. |
| `screenshots/hearing-assistance.png` | Captured view of the Hearing Assistance sample screen. |
| `screenshots/README.md` | Screenshot capture, naming, and privacy guidance. |

## Design and scope principles

- Keep all sample outputs visibly identified as simulated or predefined.
- Preserve the shared design tokens and consistent navigation.
- Use readable text, semantic structure, keyboard-accessible controls, and
  visible focus indicators.
- Do not imply that candidate technologies are already integrated.
- Do not present this prototype as reliable assistive, emergency, or
  safety-critical guidance.
