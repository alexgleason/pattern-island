# NIP-ACNH: Animal Crossing Pattern Sharing

`draft` `optional`

This NIP defines a protocol for sharing Animal Crossing: New Leaf and New Horizons custom patterns over Nostr.

## Event Kind

- `30587`: Animal Crossing Pattern

This is an addressable event using the `d` tag as identifier.

## Event Format

### Pattern Event (kind 30587)

```json
{
  "kind": 30587,
  "content": "<base64-encoded pattern file>",
  "tags": [
    ["d", "<unique-identifier>"],
    ["title", "<pattern-title>"],
    ["game", "<acnl|acnh>"],
    ["creator", "<original-creator-name>"],
    ["town", "<town-name>"],
    ["t", "animalcrossing"],
    ["alt", "Animal Crossing pattern: <pattern-title>"]
  ],
  // ...other fields
}
```

### Tags

- `d` (required): Unique identifier for this pattern. Recommended format: `<timestamp>-<random>`
- `title` (required): The pattern's title/name
- `game` (required): Game version - either `acnl` (Animal Crossing: New Leaf) or `acnh` (Animal Crossing: New Horizons)
- `creator` (optional): Original creator name stored in the pattern file
- `town` (optional): Town/island name stored in the pattern file
- `t` (recommended): Hashtags for categorization, should include "animalcrossing"
- `alt` (required): Human-readable description of the event per NIP-31

### Content

The `content` field contains the pattern file encoded as base64. This includes the complete binary pattern file (.acnl or .acnh format) which contains:

- Pattern metadata (title, creator, town)
- Color palette (15 colors in RGB format)
- Pattern pixel data (32x32 grid, 4-bit indexed color)
- Pattern type information

### File Format

**Animal Crossing: New Leaf (.acnl)**: 620 bytes
- Bytes 0-41: Pattern title (UTF-16LE, max 20 characters)
- Bytes 42-61: Creator name (UTF-16LE, max 9 characters)
- Bytes 62-81: Town name (UTF-16LE, max 9 characters)
- Bytes 82-127: Pattern metadata and type
- Bytes 128-619: Pattern pixel data and palette

**Animal Crossing: New Horizons (.acnh)**: Similar structure with extended metadata

## Client Implementation

### Publishing Patterns

1. User selects a .acnl or .acnh file
2. Client reads the binary file and extracts metadata (title, creator, town)
3. Client encodes the entire file as base64
4. Client creates a kind 30587 event with appropriate tags
5. Client publishes the event to configured relays

### Displaying Patterns

1. Client queries for kind 30587 events
2. Client decodes the base64 content to get the binary pattern file
3. Client parses the binary format to extract:
   - Pattern title, creator, town
   - 15-color palette (RGB values)
   - 32x32 pixel grid (4-bit color indices)
4. Client renders the pattern on an HTML canvas or similar
5. Client provides download functionality to save the .acnl/.acnh file

### Pattern Rendering

To display a pattern:

```javascript
// Decode base64 content
const binaryData = atob(event.content);
const bytes = new Uint8Array(binaryData.length);
for (let i = 0; i < binaryData.length; i++) {
  bytes[i] = binaryData.charCodeAt(i);
}

// Parse pattern based on game type
const gameTag = event.tags.find(t => t[0] === 'game')?.[1];
const pattern = parsePattern(bytes, gameTag);

// Render to canvas
renderPattern(canvas, pattern);
```

## Pattern Discovery

Clients can discover patterns using standard Nostr queries:

```json
{
  "kinds": [30587],
  "#t": ["animalcrossing"],
  "limit": 50
}
```

Filter by game version:
```json
{
  "kinds": [30587],
  "#game": ["acnl"],
  "limit": 50
}
```

Find patterns by a specific author:
```json
{
  "kinds": [30587],
  "authors": ["<pubkey>"],
  "limit": 50
}
```

## Implementation Notes

- Pattern files are small (620-680 bytes), making base64 encoding practical
- The `d` tag should be unique per pattern to enable updates/replacements
- Clients should validate pattern file size and structure before publishing
- Color rendering should follow Animal Crossing's RGB color format
- Pattern types (normal, pro, etc.) are embedded in the binary format

## Interoperability

This NIP enables:
- Cross-platform pattern sharing (web, mobile, desktop)
- Decentralized pattern libraries
- Pattern attribution and provenance through Nostr pubkeys
- Community curation through reactions (NIP-25) and reposts (NIP-18)
- Comments and discussion using NIP-22

## References

- [Animal Crossing Pattern Editor](https://acpatterns.com/) - Web-based pattern editor
- [NIP-01: Basic protocol flow description](https://github.com/nostr-protocol/nips/blob/master/01.md)
- [NIP-31: Dealing with Unknown Events](https://github.com/nostr-protocol/nips/blob/master/31.md)

## Example

```json
{
  "kind": 30587,
  "pubkey": "...",
  "created_at": 1703174400,
  "content": "RwBhAG0AZQAgAEIAbwB5ACAATgBvAG8AawBQAGgAbwBuAGUAAAAAAAAARAAKHgC...",
  "tags": [
    ["d", "1703174400-abc123"],
    ["title", "Game Boy NookPhone"],
    ["game", "acnl"],
    ["creator", "David"],
    ["town", "Shmorple"],
    ["t", "animalcrossing"],
    ["t", "gameboy"],
    ["t", "pixel"],
    ["alt", "Animal Crossing pattern: Game Boy NookPhone"]
  ],
  "id": "...",
  "sig": "..."
}
```
