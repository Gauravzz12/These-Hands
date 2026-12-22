# Slap SFX licences

All sampled slap sounds in this folder are **CC0** (public domain dedication):
free for commercial use, modification and distribution, no attribution required.
Attribution is recorded here anyway for provenance.

Picked by Gaurav on 2026-12-22 from an 8-candidate CC0 audition pack
(candidates 02, 06 and 08). Playback weighting lives in
`src/game/slapSamples.js`: main sample ~85%, the other two rare (~7.5% each),
tiny pitch/gain jitter only.

| File | Role | Source | Licence |
|------|------|--------|---------|
| `slap-06.wav` | Main (~85%) | rocketpancake, "justa slap smack" — https://freesound.org/people/rocketpancake/sounds/582265/ | Creative Commons 0 (verified on sound page) |
| `slap-02.wav` | Rare (~7.5%) | Blazerdragoon, sharp palm smack — https://freesound.org/people/Blazerdragoon/sounds/206115/ | Creative Commons 0 (verified on sound page) |
| `slap-08.wav` | Rare (~7.5%) | Jordan Irwin (AntumDeluge), "Thwack 01" — https://opengameart.org/content/thwack-sounds | CC0 1.0 (LICENSE.txt inside the downloaded zip) |

Processing applied to each: trimmed to onset, capped at 0.45 s, mono
44.1 kHz WAV, peak-normalized to −1 dB.

Note: the two Freesound files are derived from Freesound's HQ preview MP3
(128 kbps) because the original WAV download requires a Freesound login.
The CC0 licence covers the sound either way; swapping in the original WAVs
later is a drop-in file replacement with the same names.
