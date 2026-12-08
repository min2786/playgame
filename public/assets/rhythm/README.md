# Rhythm & Blues — Orchestral Classics Asset Pack

## Included
- 10 newly synthesized orchestral-style MP3 tracks (stereo, 192 kbps)
- 10 four-lane rhythm charts (JSON)
- 10 original track cover artworks (JPG)
- Instrument-specific keyboard samples (piano, violin, brass, flute, strings, choir; 4 notes each)
- Hit judgment SFX and UI icon PNGs
- `manifest.json` with paths, BPM, key, instrument, and song metadata

## Public-domain / copyright note
The underlying compositions are public-domain works. This pack contains newly generated arrangements and synthesized renders; it does not include commercial recordings or sampled masters. Public-domain status can vary by jurisdiction for specific editions/arrangements, so use only the included newly generated files.

## Integration
Load `manifest.json`, then for each song:
- audio: `audio/<id>.mp3`
- chart: `charts/<id>.json`
- cover: `covers/<id>.jpg`

For each song, use the `lead` instrument's keyboard samples from `sfx/<lead>/key_1.wav` through `key_4.wav` so each lane produces a pitched sound matching the song's featured instrument.
