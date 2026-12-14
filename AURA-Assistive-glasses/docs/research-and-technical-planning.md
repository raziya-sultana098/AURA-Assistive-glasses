# VisionBridge AI: Research and Technical Planning

**Phase 2 deliverable · College technology summit**

## Executive summary

VisionBridge AI is a software-only concept for exploring accessible ways to
present visual and auditory information. It focuses on two audiences: blind and
low-vision people, and deaf and hard-of-hearing people. The proposed direction
is a modular interface that can present visual-scene cues, recognized text,
speech transcripts, and environmental-sound labels in an understandable,
user-controlled form.

The technologies in this document—YOLOv8, OpenCV, depth estimation, EasyOCR,
Whisper, and YAMNet—are **candidates for future evaluation only**. This phase
does not install, execute, or integrate any model, use live sensor input, or
claim that any output is safe or reliable assistive guidance.

## 1. Problem statement

People who are blind or have low vision may need accessible descriptions of
nearby objects, printed or displayed text, and spatial context. People who are
deaf or hard of hearing may benefit from timely visual access to spoken words
and selected environmental sounds. Available support needs vary by person,
task, language, setting, and preference; no single interface or model can be
assumed to meet everyone's needs.

The project problem is to explore how these kinds of information could be
organized into an accessible, understandable, and privacy-conscious software
experience, while clearly communicating uncertainty and the limits of
automated interpretation. VisionBridge AI is not intended to replace
established assistive tools, human support, or a person's own judgment.

## 2. Existing technology overview

Assistive products already demonstrate several relevant capabilities:

- **Visual assistance:** Microsoft's Seeing AI describes itself as a visual
  assistant for blind and low-vision people, with features including reading
  and describing visual content [7]. Be My Eyes has also described an AI
  visual-assistance experience alongside its human assistance service [8].
- **Speech access:** Android's Live Transcribe presents speech and selected
  sounds as on-screen text [9].
- **Underlying component technologies:** Object detection, image processing,
  OCR, monocular depth estimation, speech recognition, and audio-event
  classification are established research and software areas. The candidate
  tools below provide examples of these component capabilities [1–6].

These examples show that useful capabilities exist in both complete products
and individual technologies. They do **not** establish that VisionBridge AI's
proposed combination is novel, more accurate, or more useful. A structured
literature review and conversations with intended users are needed before
making those claims.

## 3. Research gap hypothesis

**Hypothesis to investigate:** There may be a user-experience and integration
gap in how information from visual and auditory analysis is selected,
prioritized, and presented together in a transparent, user-controlled
prototype—particularly when the system must communicate uncertainty, avoid
information overload, and respect privacy.

This is a research hypothesis, not a proven gap or novelty claim. Existing
products already address parts of this space. Validate it through:

1. A scoped review of assistive vision, speech-access, and sound-awareness
   products and recent research.
2. Accessible co-design sessions or interviews with blind/low-vision and
   deaf/hard-of-hearing participants, with appropriate consent and
   accessibility accommodations.
3. A comparison of task needs, interaction choices, privacy controls, and
   confidence/uncertainty communication across the reviewed solutions.

Recruitment and study procedures would require institutional approval and
appropriate participant protections before any human-subject research begins.

## 4. Proposed solution

Develop a **browser-based visual and interactive prototype** that presents
clearly labeled, simulated examples of:

- visual-assistance results, such as object labels, detected text, and
  qualitative relative-depth cues; and
- hearing-assistance results, such as a speech transcript and an
  environmental-sound category.

The prototype would demonstrate how a user could select a task, inspect
results, and understand their source and limitations. Any sample inputs or
results used in a later interface demonstration must be synthetic, curated, or
otherwise appropriately licensed and clearly marked as demonstration data.
Phase 2 itself is documentation only: it adds no interface workflow or model
execution.

## 5. Project objectives

1. Define the needs and boundaries of a software-only assistive interface
   concept for the two target user groups.
2. Document a modular, multimodal architecture and the role of each proposed
   technology.
3. Keep future interaction work visibly separate from real sensor access and
   inference; label simulated outputs so they cannot be mistaken for live
   results.
4. Establish evaluation criteria for usability, accessibility, output
   quality, latency, resource requirements, privacy, and failure handling.
5. Prioritize user control, readable presentation, keyboard access, and
   clear uncertainty communication. Target WCAG 2.2 AA as a design and review
   goal for the web prototype [10].
6. Require further technical, licensing, privacy, and user-centered review
   before selecting or integrating any model.

## 6. Target users

### Primary groups

- **Blind and low-vision people:** may benefit from optional access to scene
  descriptions, text in the environment, and carefully qualified spatial
  context.
- **Deaf and hard-of-hearing people:** may benefit from optional on-screen
  speech transcripts and selected sound-event notifications.

These are broad groups, not uniform personas. Vision, hearing, language,
technology comfort, and preferred strategies vary. The interface must not
assume that every person wants the same notifications, modalities, or level of
detail. Future design decisions should be informed by people with lived
experience; this document does not claim that such consultation has already
occurred.

## 7. Proposed system architecture

The diagram represents a **future conceptual design**, not implemented
components:

```text
                  User-controlled prototype interface
             task selection · results · limits · settings
                               |
                 Demonstration-input boundary
            curated/synthetic samples only in prototype
                     /                    \
            Visual-analysis path       Audio-analysis path
           image sample input           audio sample input
                  |                            |
        OpenCV image preparation       audio preparation
          /        |        \             /           \
     YOLOv8     EasyOCR   Depth       Whisper       YAMNet
    objects      text   estimation   transcript   sound labels
          \        |        /             \           /
             Result normalization and confidence/limit metadata
                               |
              Accessible, user-controlled presentation
```

### Architectural responsibilities

1. **Presentation layer:** the existing HTML/CSS foundation is the starting
   point. Future JavaScript may control interface interactions only; it does
   not imply that machine-learning inference runs in the browser.
2. **Demonstration-input boundary:** Phase 1/2 has no camera or microphone
   integration. Any future visual walkthrough should use clearly identified
   sample data rather than capture from a device.
3. **Modality-specific processing:** visual and audio tasks remain separate
   branches so each result can be described and evaluated for its own limits.
4. **Result normalization:** a future integration should represent outputs
   with fields such as modality, label or transcript, timestamp, confidence
   where available, and a limitation/status message. Confidence values from
   different models are not directly comparable.
5. **Presentation and safeguards:** show concise, non-color-only status;
   allow the user to control task and notification density; expose uncertainty
   and failure; never phrase uncertain detections as guaranteed facts or
   navigation instructions.

If models are considered in a later phase, their runtime location (device,
local computer, or remote service) must be decided separately. A remote
service would require explicit privacy, consent, data-retention, and security
review. This planning document authorizes neither that service nor sensor
capture.

## 8. Technology and algorithm selection

The following is a **candidate mapping** to the requested technologies. It
does not select production models, versions, weights, datasets, or deployment
hardware.

| Proposed technology | Intended purpose | Candidate algorithm/output | Key consideration |
| --- | --- | --- | --- |
| **YOLOv8** | Find and locate common objects in an image. | Single-stage object detection; candidate output is class labels, bounding boxes, and model scores. | Test small/partly occluded objects, scene diversity, latency, and class coverage. Detection is not a guarantee that an object is safe or correctly identified. Review current model alternatives and licensing before adoption [1]. |
| **OpenCV** | Prepare and transform image inputs for a future vision pipeline. | Conventional image operations such as resizing, color conversion, and image-quality checks; it is a processing toolkit, not by itself the selected recognition model. | Preprocessing choices can remove useful detail or affect downstream accuracy. Keep transformations documented and evaluate their impact [2]. |
| **Depth estimation** | Estimate relative near/far structure from an image to provide cautious spatial context. | Candidate monocular depth prediction produces a relative depth map; Depth Anything V2 is one research candidate for later comparison [3]. | Relative depth is not automatically metric distance. Scale, scene conditions, camera calibration, and model uncertainty limit safety-critical interpretation. Do not generate step-by-step mobility guidance from it. |
| **EasyOCR** | Read printed text present in an image. | Text detection followed by character/word recognition; candidate output is text with locations and recognition confidence. | Language/script coverage, blur, glare, layout, and handwriting affect results. Show uncertain text as uncertain and check language needs [4]. |
| **Whisper** | Convert speech in an audio sample into text. | Automatic speech recognition; candidate output is a transcript with segment timing where available. | Noise, overlap, accents, and language influence word error. Transcription is not a verified record; consider processing location, latency, and consent [5]. |
| **YAMNet** | Classify selected non-speech environmental sounds. | Audio event classification over AudioSet-style classes; the published TensorFlow tutorial describes 521 event classes and score outputs [6]. | A class score is not certainty, source location, or a complete understanding of context. Evaluate false alerts, missing events, and environmental diversity. |

### Selection and evaluation approach

Before any later integration, compare candidate versions using the same
documented scenarios and appropriate validation data. Assess:

- **Task quality:** per-class detection precision/recall, OCR character or
  word error, speech word error, event-class precision/recall, and depth
  ranking error, as applicable.
- **Robustness:** varied lighting, distance, occlusion, noise, accents,
  languages, and recording conditions; report known dataset limitations.
- **Practicality:** end-to-end latency, memory, compute/power needs, model
  size, and whether the intended deployment environment is feasible.
- **Accessible usefulness:** whether target users can understand, control,
  dismiss, and recover from outputs; assess notification burden and error
  consequences with participants.
- **Governance:** model and dataset provenance, license compatibility,
  privacy, retention, consent, and ability to run without network access.

Do not use one aggregate accuracy score to imply that the system is safe.
Evaluation thresholds and scenarios should be agreed with users and reviewers
before testing. YOLOv8 is retained here because it was specified in the
project brief; Ultralytics' current documentation points new projects toward
newer model options, so YOLOv8 should be benchmarked rather than assumed to be
the final choice [1].

## Scope, safety, and implementation boundary

- This Phase 2 deliverable is research and technical planning only.
- No AI models, model weights, Python inference services, APIs, devices, camera,
  or microphone are installed, called, or executed.
- At the end of Phase 2, the browser prototype was a static introduction; this
  planning document itself adds no interaction or model execution.
- Any later prototype output must be clearly labeled as simulated or
  experimental and must not be presented as reliable navigation, emergency,
  medical, or safety advice.

## References

1. Ultralytics, [YOLOv8 documentation](https://docs.ultralytics.com/models/yolov8/).
2. OpenCV, [OpenCV-Python tutorials](https://docs.opencv.org/4.x/d6/d00/tutorial_py_root.html).
3. Yang et al., [Depth Anything V2](https://arxiv.org/abs/2406.09414), 2024.
4. JaidedAI, [EasyOCR project](https://github.com/JaidedAI/EasyOCR).
5. OpenAI, [Whisper project](https://github.com/openai/whisper).
6. TensorFlow, [YAMNet audio classification tutorial](https://www.tensorflow.org/hub/tutorials/yamnet).
7. Microsoft, [Seeing AI](https://www.seeingai.com/).
8. Be My Eyes, [Introducing Be My AI](https://www.bemyeyes.com/blog/introducing-be-my-ai/), 7 August 2023.
9. Google Accessibility, [Use Live Transcribe](https://support.google.com/accessibility/android/answer/9158064).
10. W3C, [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/).

Online references accessed 14 December 2026. Product features and model
documentation may change; verify current details, terms, and licenses before
implementation.
