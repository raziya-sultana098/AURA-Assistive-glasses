# Browser scripts

`app.js` provides hash-based navigation between the dashboard, Visual
Assistance, Hearing Assistance, project information, and settings. It manages
predefined scene, caption, and sound examples; clearable sample alert history;
and settings persisted in browser local storage.

The Voice Assistant passes fixed sample strings to the browser's
`SpeechSynthesis` API when available. It does not recognize speech, infer
scene descriptions, or run an AI model. The script does not access a camera or
microphone, process live image or audio data, or connect to hardware.
