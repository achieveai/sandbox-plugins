---
name: sandbox-speech
description: >-
  Use in a hosted AgentOS chat to turn text into an MP3, narrate a video,
  add a voiceover with FFmpeg, or troubleshoot Workbench speech failures.
allowed-tools:
  - Read
  - Bash
user-invocable: true
shell: bash
---

# Narrate from a hosted chat

Check the **Workbench services** section of this chat's connection note.
If text to speech is absent or disabled, stop before sending text. Report
that the hosted speech route is needed. The **Listen** button alone does
not establish access. Outposts and Mini Apps cannot call this route directly.

The HTTPS proxy signs the request for this chat. Keep the default proxy and
TLS checks. Never send credentials, IDs or custom auth headers. Never switch
to a public provider if the request fails.

## Save one MP3

Use only text intended for narration. Each call can cost money. Send 1 to
4096 characters of nonblank text per call, split at sentences if needed.
The service speaks the text as written using its configured voice and model.
Give a URL-encoded, single-line purpose of 1 to 200 characters. It is logged,
so keep private data out of it.

Save the approved script as UTF-8 `narration.txt` using the file tool.
Never paste user text into shell commands. For a fixed test sample only,
run `(set -C; printf '%s' 'Welcome to the demo.' > narration.txt)` in a fresh folder.

```bash
set -euo pipefail
for tool in curl ffprobe python3 awk; do command -v "$tool" >/dev/null; done
out=$(mktemp -d ./narration.XXXXXXXX)
printf 'Output folder: %s\n' "$out"
python3 - "$out/request.json" <<'PY'
import json, sys
from pathlib import Path
text = Path("narration.txt").read_bytes().decode("utf-8-sig")
if not text.strip() or len(text.encode("utf-16-le")) > 4096 * 2:
    sys.exit("Expected 1 to 4096 nonblank UTF-16 units")
body = json.dumps({"input": text}, ensure_ascii=False).encode("utf-8")
if len(body) > 65536:
    sys.exit("Split the script before sending")
Path(sys.argv[1]).write_bytes(body)
PY
result=$(curl -q -sS --max-time 120 -o "$out/response" -w '%{http_code} %{content_type}' \
  -D >(awk 'tolower($1)=="retry-after:" {sub(/\r$/, "", $2); if ($2~/^[0-9]+$/) print "Retry-After (seconds)", $2}' >&2) \
  -H 'Content-Type: application/json' --data-binary @"$out/request.json" \
  'https://workbench.internal/v1/audio/speech?purpose=Narrate%20the%20intro')
case "$result" in
  "200 audio/mpeg"*) ;;
  *) printf 'Speech failed: %s\n' "$result" >&2; exit 1 ;;
esac
test "$(ffprobe -v error -select_streams a:0 -show_entries stream=codec_name \
  -of csv=p=0 "$out/response")" = mp3
mv "$out/response" "$out/voice.mp3"
ffprobe -v error -show_entries format=duration "$out/voice.mp3"
```

On failure, report the status and safe error code from the saved response.
Do not print the whole response or retry blindly.

- **400** Check input, JSON and purpose.
- **401, 403, 404, DNS or TLS failure** Stop. Check the hosted session and Gateway mapping.
- **429** Respect `Retry-After` if available and any daily quota.
- **503** Check speech setup on the server. **502 or 504** Check the provider or shorten the script.

## Add narration to a video

Use the output folder above. Set `out` again if the shell changed.
Compare durations first. If narration runs longer, adjust timing before
mixing. This example keeps the original audio quieter under the voice.

```bash
ffmpeg -n -i clip.mp4 -i "$out/voice.mp3" \
  -filter_complex '[0:a:0]volume=0.2[bed];[bed][1:a:0]amix=inputs=2:duration=longest:normalize=0[mix]' \
  -map 0:v:0 -map '[mix]' -c:v copy -c:a aac "$out/narrated.mp4" &&
ffprobe -v error -show_entries stream=codec_type,duration "$out/narrated.mp4"
```

For a silent clip, omit `-filter_complex` and replace `-map '[mix]'` with
`-map 1:a:0`. Verify both video and audio streams and their durations.
Return the new file paths. Leave the source clip untouched.
