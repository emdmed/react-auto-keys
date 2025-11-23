# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

react-auto-keys is an npm package that automatically assigns React keys to elements when mapping over arrays. It eliminates the need to manually specify `key` props in `.map()` calls.

## Architecture

The library exports from `src/index.js` which re-exports from `src/AutoKeys.js`:

- **autoKeys** - Core function that wraps array mapping and auto-assigns keys
- **KeyedFragment** - Component wrapper for declarative usage

### Key Generation Strategies

The `keyStrategy` option controls how keys are generated:
- `auto` (default) - Tries property extraction first, falls back to object reference
- `property` - Extracts from common id properties (id, key, uuid, _id)
- `reference` - Uses WeakMap for stable object reference tracking
- `content` - Generates DJB2 hash from JSON-serialized object

## Development

No build step required - this is a pure JavaScript package. The `src/` directory is published directly.

**Peer dependency:** React >=16.8.0
