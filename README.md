# AC Pattern Share

Share Animal Crossing: New Leaf and New Horizons custom patterns on Nostr.

## Features

- 🎨 **Upload & Share**: Share your custom .acnl and .acnh pattern files
- 🔍 **Browse Patterns**: Discover patterns shared by the community
- 🎮 **Game Filtering**: Filter by New Leaf or New Horizons
- 🏷️ **Tag System**: Categorize and search patterns by tags
- 📥 **Download**: Download patterns to use in your game
- 🔐 **Decentralized**: Built on Nostr for censorship-resistant sharing
- 👤 **Attribution**: Patterns linked to creator's Nostr identity

## How It Works

AC Pattern Share uses a custom Nostr protocol (kind 30587) to store and share Animal Crossing patterns. Pattern files are:

1. Base64 encoded and stored in the event content
2. Tagged with metadata (title, game version, creator, tags)
3. Published to Nostr relays as addressable events
4. Rendered in-browser using HTML canvas

## Pattern Format

### Supported Files
- `.acnl` - Animal Crossing: New Leaf patterns (620 bytes)
- `.acnh` - Animal Crossing: New Horizons patterns (coming soon)

### File Structure
ACNL patterns contain:
- Pattern title (UTF-16LE, max 20 chars)
- Creator name (UTF-16LE, max 9 chars)
- Town name (UTF-16LE, max 9 chars)
- 15-color RGB palette
- 32x32 pixel grid (4-bit indexed color)

## Technical Details

### Nostr Integration

**Event Kind**: `30587` (Addressable Event)

**Required Tags**:
- `d`: Unique identifier (format: `timestamp-random`)
- `title`: Pattern title
- `game`: Game version (`acnl` or `acnh`)
- `alt`: Human-readable description per NIP-31

**Optional Tags**:
- `creator`: Original creator name from pattern file
- `town`: Town/island name from pattern file
- `t`: Hashtags for categorization

**Content**: Base64-encoded pattern file

### Architecture

- **Frontend**: React 18 with TypeScript
- **Styling**: TailwindCSS + shadcn/ui
- **State Management**: TanStack Query
- **Nostr**: Nostrify for event handling
- **Routing**: React Router with NIP-19 support

### Key Components

- `PatternCard`: Displays pattern with canvas rendering
- `UploadPattern`: File upload and publishing interface
- `usePatterns`: Query hook for fetching patterns
- `acPatternUtils`: Pattern parsing and rendering utilities

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Run tests
npm run test
```

## Custom NIP

This project implements a custom Nostr protocol documented in `NIP.md`. The protocol defines:

- Event structure for pattern sharing
- Tag specifications
- Pattern file format documentation
- Client implementation guidelines
- Discovery and querying patterns

## Interoperability

Patterns can be:
- Shared via NIP-19 `naddr` identifiers
- Commented on using NIP-22
- Reacted to using NIP-25
- Reposted using NIP-18

## Pattern Sources

You can create patterns using:
- [AC Patterns](https://acpatterns.com/) - Web-based pattern editor
- In-game pattern editor (Animal Crossing: New Leaf/New Horizons)
- [Pattern Pro Editor](https://www.thulinma.com/acnl/) - Advanced pattern tool

## License

Public Domain

## Credits

Built with [Shakespeare](https://shakespeare.diy) - an AI-powered web development platform.

## Contributing

This project uses a custom Nostr protocol. To contribute:

1. Read `NIP.md` for protocol specification
2. Test patterns on multiple relays
3. Ensure backward compatibility
4. Follow existing code patterns

## Future Enhancements

- [ ] Full ACNH format support
- [ ] Pattern editor integration
- [ ] User galleries and collections
- [ ] Pattern search improvements
- [ ] QR code generation for in-game import
- [ ] Pattern variations and remixes
- [ ] Community curation features
