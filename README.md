# Quiz Master - Premium HTML5 Quiz Game

A modern, feature-rich quiz game with 30 categories, 300 questions, and full monetization support for both Google AdSense and Facebook Audience Network.

## Features

### Game Features
- 30 diverse quiz categories with 10 questions each (300 total questions)
- Dynamic timer system with visual urgency indicators
- Streak bonus scoring system
- Progressive difficulty with time and streak bonuses
- Continue feature (watch rewarded ad for extra life)
- Local leaderboard (Top 10 scores)
- Smooth animations and transitions
- Fully responsive design (mobile-first)
- Sound effects for all interactions

### Monetization Features
- **Banner Ads** - Always visible during gameplay
- **Interstitial Ads** - Shown after game over
- **Rewarded Video Ads** - Used for continue feature
- **Dual Environment Support** - Switch between Google AdSense and Facebook Audience Network

## Environment Setup

### Switching Ad Providers

Open `script.js` and change the `ENV` variable at the top of the file:

```javascript
// For Google AdSense / Ad Manager
const ENV = "ADSENSE";

// For Facebook Audience Network
const ENV = "FACEBOOK";
```

### Google AdSense / Ad Manager Integration

To integrate Google AdSense ads:

1. Set `ENV = "ADSENSE"` in `script.js`
2. Replace placeholder ad code with your AdSense ad units:
   - Banner ads: Update `loadBannerAd()` function
   - Interstitial ads: Update `showAdSenseInterstitial()` function
   - Rewarded ads: Update `showAdSenseRewarded()` function
3. Add your AdSense script tag to `index.html` if needed:
   ```html
   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXX"></script>
   ```

### Facebook Audience Network Integration

To integrate Facebook Audience Network ads:

1. Set `ENV = "FACEBOOK"` in `script.js`
2. Add Facebook Instant Games SDK to `index.html`:
   ```html
   <script src="https://connect.facebook.net/en_US/fbinstant.6.3.js"></script>
   ```
3. Replace `YOUR_PLACEMENT_ID` in the following functions:
   - `showFacebookInterstitial()` - For interstitial ads
   - `showFacebookRewarded()` - For rewarded video ads
4. Update `loadBannerAd()` function with your Facebook banner ad code

## File Structure

```
/project
  /assets
    /sounds
      correct.mp3
      wrong.mp3
      click.mp3
      README.md
    questions.json
  index.html
  style.css
  script.js
  README.md
```

## Customization

### Adding More Categories

Edit `assets/questions.json` and add new categories following this structure:

```json
{
  "id": "category-id",
  "name": "Category Name",
  "questions": [
    {
      "question": "Your question here?",
      "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
      "answer": "Correct Option"
    }
  ]
}
```

### Modifying Game Settings

Edit these variables in `script.js`:

- `timeLeft = 15` - Timer duration per question (seconds)
- `basePoints = 10` - Base points for correct answer
- `streakBonus = (streak - 1) * 5` - Bonus points per streak
- `timeBonus = Math.floor(timeLeft / 2)` - Bonus points based on remaining time

### Changing Colors

Edit CSS variables in `style.css`:

```css
:root {
  --primary: #00D9FF;        /* Main accent color */
  --secondary: #FF6B6B;      /* Secondary accent */
  --success: #51CF66;        /* Correct answer */
  --error: #FF6B6B;          /* Wrong answer */
  --bg-dark: #0F1419;        /* Background */
  --bg-card: #1C2938;        /* Card background */
}
```

## Sound Effects

The game uses online sound sources by default (Mixkit.co). To use local sound files:

1. Place your MP3 files in `assets/sounds/`
2. Update the paths in `script.js`:
   ```javascript
   const soundCorrect = new Audio("./assets/sounds/correct.mp3");
   const soundWrong = new Audio("./assets/sounds/wrong.mp3");
   const soundClick = new Audio("./assets/sounds/click.mp3");
   ```

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile, Samsung Internet)

## Performance Optimization

- All animations use CSS transforms for GPU acceleration
- Images are optimized for web
- Minimal JavaScript libraries (vanilla JS)
- Efficient localStorage usage
- Lazy loading for ads

## Deployment

### Web Browser Deployment
1. Upload all files to your web server
2. Ensure proper MIME types are set
3. Enable HTTPS for best ad performance
4. Configure your ad accounts (AdSense or Facebook)

### Facebook Instant Games Deployment
1. Set `ENV = "FACEBOOK"` in `script.js`
2. Create Facebook App at https://developers.facebook.com
3. Upload game files to Facebook hosting
4. Configure Audience Network placement IDs
5. Submit for review

### Android WebView
1. Bundle files in Android assets folder
2. Configure WebView to allow JavaScript
3. Handle ad loading in WebView
4. Test thoroughly on different Android versions

## License

All game code is provided as-is for use in your projects.

## Credits

- Sound effects: Mixkit.co (royalty-free)
- Quiz questions: General knowledge compilation

## Support

For issues or questions:
- Check browser console for errors
- Verify ad configuration
- Test sound file paths
- Ensure questions.json is valid JSON

## Version

1.0.0 - Initial release with full feature set
