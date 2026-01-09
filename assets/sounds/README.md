# Sound Files

This directory contains sound effects for the quiz game.

## Current Setup

The game currently uses royalty-free online sound sources from Mixkit.co:
- `correct.mp3` - Success sound (played when answer is correct)
- `wrong.mp3` - Error sound (played when answer is wrong)
- `click.mp3` - Click sound (played on button interactions)

## To Use Local Sound Files

1. Download or create your own sound files
2. Name them: `correct.mp3`, `wrong.mp3`, `click.mp3`
3. Place them in this directory (`assets/sounds/`)
4. Update `script.js` to use local paths:

```javascript
const soundCorrect = new Audio("./assets/sounds/correct.mp3");
const soundWrong = new Audio("./assets/sounds/wrong.mp3");
const soundClick = new Audio("./assets/sounds/click.mp3");
```

## Royalty-Free Sound Sources

- Mixkit: https://mixkit.co/free-sound-effects/
- Freesound: https://freesound.org/
- Zapsplat: https://www.zapsplat.com/
