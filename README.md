[![Community Project header](https://github.com/newrelic/opensource-website/raw/master/src/images/categories/Community_Project.png)](https://opensource.newrelic.com/oss-category/#community-project)

# New Relic Video.js Tracker

[![npm version](https://badge.fury.io/js/%40newrelic%2Fvideo-videojs.svg)](https://badge.fury.io/js/%40newrelic%2Fvideo-videojs)
[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)

The New Relic Video.js Tracker provides comprehensive video analytics for applications using Video.js Player. Track video events, monitor playback quality, identify errors, and gain deep insights into user engagement and streaming performance.

## Features

- 🎯 **Automatic Event Detection** - Captures Video.js player events automatically without manual instrumentation
- 📊 **Comprehensive Bitrate Tracking** - Four distinct bitrate metrics for complete quality analysis
- 🎬 **Ad Tracking Support** - Full support for IMA, Freewheel, and SSAI (Server-Side Ad Insertion)
- 🔧 **Multi-Tech Support** - Works with VHS, hls.js, and Shaka Player
- 📈 **QoE Metrics** - Quality of Experience aggregation for startup time, buffering, and playback quality
- 🎨 **Event Segregation** - Organized event types: `VideoAction`, `VideoAdAction`, `VideoErrorAction`, `VideoCustomAction`
- 🌐 **Rendition Change Tracking** - Monitor quality/rendition changes with automatic rendition change event reporting
- 🚀 **Easy Integration** - NPM package or direct script include

## Table of Contents

- [Installation](#installation)
  - [Option 1: NPM/Yarn](#option-1-install-via-npmyarn)
  - [Option 2: Direct Script Include](#option-2-direct-script-include-without-npm)
- [Prerequisites](#prerequisites)
- [Usage](#usage)
- [Best Practices](#best-practices)
- [Configuration Options](#configuration-options)
- [API Reference](#api-reference)
- [Bitrate Metrics](#bitrate-metrics)
- [Ad Tracking Support](#ad-tracking-support)
- [Quality/Rendition Tracking](#qualityrendition-tracking)
- [SSAI Guide](#ssai-guide)
- [Data Model](#data-model)
- [Support](#support)
- [Contribute](#contribute)
- [License](#license)

## Installation

### Option 1: Install via NPM/Yarn

Install the package using your preferred package manager:

**NPM:**

```bash
npm install @newrelic/video-videojs
```

**Yarn:**

```bash
yarn add @newrelic/video-videojs
```

`@newrelic/video-videojs` and `@newrelic/video-videojs/browser` both resolve to the same browser-only build — the `/browser` subpath exists for parity with `@newrelic/video-core`'s own export structure and is safe to use interchangeably with the default import.

### Option 2: Direct Script Include (Without NPM)

For quick integration without a build system, include the tracker directly in your HTML:

```html
<!DOCTYPE html>
<html>
  <head>
    <!-- Video.js Player -->
    <link href="https://vjs.zencdn.net/7.20.3/video-js.css" rel="stylesheet" />
    <script src="https://vjs.zencdn.net/7.20.3/video.js"></script>

    <!-- New Relic Video.js Tracker -->
    <script src="path/to/newrelic-video-videojs.min.js"></script>
  </head>
  <body>
    <video id="myVideo" class="video-js" controls width="640" height="480">
      <source src="https://your-video-source.mp4" type="video/mp4" />
    </video>

    <script>
      // Initialize Video.js player
      var player = videojs('myVideo');

      // Configure New Relic tracker with info from one.newrelic.com
      const options = {
        info: {
          licenseKey: 'YOUR_LICENSE_KEY',
          beacon: 'YOUR_BEACON_URL',
          applicationId: 'YOUR_APP_ID',
        },
      };

      // Initialize tracker
      const tracker = new VideojsTracker(player, options);
    </script>
  </body>
</html>
```

**Setup Steps:**

1. **Get Configuration** - Visit [one.newrelic.com](https://one.newrelic.com) and follow the Streaming Video & Ads onboarding flow to get your `licenseKey`, `beacon`, `applicationID`, and integration code snippet.
2. **Integrate** - Include the script in your HTML and initialize with your configuration

## Prerequisites

Before using the tracker, ensure you have:

- **New Relic Account** - Active New Relic account with valid application credentials (`beacon`, `applicationId`, `licenseKey`)
- **Video.js Player** - Video.js player integrated in your application

**Optional:**
- **Quality Tracking Plugin** - To track rendition/quality changes, optionally install `videojs-contrib-quality-levels` (see [Quality/Rendition Tracking](#qualityrendition-tracking) section for details). This is not required — the tracker works perfectly without it.

## Usage

### Getting Your Configuration

Before initializing the tracker, obtain your New Relic configuration:

1. Log in to [one.newrelic.com](https://one.newrelic.com)
2. Navigate to the video agent onboarding flow
3. Copy your credentials: `licenseKey`, `beacon`, and `applicationId`

### Basic Setup

```javascript
import VideojsTracker from '@newrelic/video-videojs';

// Initialize Video.js player
const player = videojs('myVideo');

// Set player version (required)
player.version = videojs.VERSION;

// Configure tracker with credentials from one.newrelic.com
const options = {
  info: {
    licenseKey: 'YOUR_LICENSE_KEY',
    beacon: 'YOUR_BEACON_URL',
    applicationId: 'YOUR_APP_ID',
  },
};

// Initialize tracker
const tracker = new VideojsTracker(player, options);
```

### Advanced Configuration

```javascript
const options = {
  info: {
    licenseKey: 'YOUR_LICENSE_KEY',
    beacon: 'YOUR_BEACON_URL',
    applicationId: 'YOUR_APP_ID',
  },
  config: {
    qoeAggregate: true, // Enable QoE event aggregation
    qoeIntervalFactor: 2, // Send QoE events every 2 harvest cycles
  },
  customData: {
    contentTitle: 'My Video Title',
    customPlayerName: 'MyCustomPlayer',
    customAttribute: 'customValue',
  },
};

const tracker = new VideojsTracker(player, options);
```

## Best Practices

### 1. Setting `contentTitle`

The `contentTitle` attribute will display a value if your video metadata contains title information. If the metadata does not include a title, `contentTitle` will not be populated. For best results, ensure you explicitly set this attribute during initialization:

```javascript
const tracker = new VideojsTracker(player, {
  info: {
    licenseKey: 'YOUR_LICENSE_KEY',
    beacon: 'YOUR_BEACON_URL',
    applicationId: 'YOUR_APP_ID',
  },
  customData: {
    contentTitle: 'My Video Title', // Explicitly set from your metadata
  },
});
```

If your title changes dynamically (e.g., playlist or queue):

```javascript
tracker.setOptions({
  customData: {
    contentTitle: 'New Video Title',
  },
});
```

### 2. Setting `userId`

Set a user identifier to track video analytics per user:

```javascript
// Set userId during initialization
const tracker = new VideojsTracker(player, {
  info: {
    licenseKey: 'YOUR_LICENSE_KEY',
    beacon: 'YOUR_BEACON_URL',
    applicationId: 'YOUR_APP_ID',
  },
  customData: {
    contentTitle: 'Video Title',
    userId: 'user-12345',
  },
});

// Or set userId separately using the API method
tracker.setUserId('user-12345');
```

### 3. Adding Custom Attributes for Your Deployment

Add custom attributes unique to your deployment to improve data aggregation and analysis:

```javascript
const tracker = new VideojsTracker(player, {
  info: {
    licenseKey: 'YOUR_LICENSE_KEY',
    beacon: 'YOUR_BEACON_URL',
    applicationId: 'YOUR_APP_ID',
  },
  customData: {
    // Required for identification
    contentTitle: videoMetadata.title,
    userId: currentUser.id,

    // Custom attributes for your deployment
    subscriptionTier: 'premium', // User subscription level
    contentProvider: 'studio-abc', // Content source
    region: 'us-west-2', // Geographic region
    cdnProvider: 'cloudflare', // CDN being used
    deviceType: 'desktop', // Device category
    appVersion: '2.1.0', // Your app version
    campaign: 'spring-promo', // Marketing campaign
  },
});
```

**Use these attributes in New Relic queries:**

```sql
-- Analyze by subscription tier
SELECT count(*) FROM VideoAction WHERE actionName = 'CONTENT_START'
FACET subscriptionTier SINCE 1 day ago

-- Monitor by region
SELECT average(contentNetworkDownloadBitrate) FROM VideoAction
FACET region SINCE 1 hour ago
```

### 4. Gradual Rollout with Feature Flags

When deploying to production, use feature flags to enable the tracker gradually. This helps you:

- Validate data collection without impacting all users
- Monitor performance impact at scale
- Catch issues before full deployment
- Control monitoring costs

```javascript
// Example using a feature flag
const rolloutPercentage = 5; // Start with 5% of users

function shouldEnableTracking(userId) {
  // Simple percentage-based rollout
  const hash = userId
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return hash % 100 < rolloutPercentage;
}

const player = videojs('myVideo');
player.version = videojs.VERSION;

// Only initialize tracker if user is in rollout
if (shouldEnableTracking(currentUser.id)) {
  const tracker = new VideojsTracker(player, {
    info: {
      licenseKey: 'YOUR_LICENSE_KEY',
      beacon: 'YOUR_BEACON_URL',
      applicationId: 'YOUR_APP_ID',
    },
    customData: {
      contentTitle: videoMetadata.title,
      userId: currentUser.id,
      rolloutGroup: `${rolloutPercentage}%`, // Track which rollout group
    },
  });
}
```

**Recommended Rollout Schedule:**

| Phase     | Percentage | Duration  | Validation                         |
| --------- | ---------- | --------- | ---------------------------------- |
| Initial   | 5%         | 2-3 days  | Verify data flowing to New Relic   |
| Early     | 15%        | 3-5 days  | Check data quality and performance |
| Expansion | 25%        | 5-7 days  | Validate across device types       |
| Majority  | 50%        | 1-2 weeks | Monitor at scale                   |
| Full      | 100%       | Ongoing   | Complete deployment                |

## Configuration Options

### Ad Tracking

`config.ad.type` declares which ad category the tracker should wire up. **If not set, no ad tracking runs** — this is the safe default. Omitting it while passing other options triggers a console warning.

#### CSAI — Client-Side Ad Insertion

All CSAI frameworks (IMA, Brightcove IMA, Freewheel) share the `adsready` event path. The tracker auto-detects which one is present — no sub-type needed. Just declare `CSAI`.

| Value    | Constant         | Behaviour                                                                  |
| -------- | ---------------- | -------------------------------------------------------------------------- |
| `'csai'` | `AD_TRACKING.CSAI` | Auto-detects: Brightcove IMA → IMA → Freewheel → generic fallback       |

#### SSAI — Server-Side Ad Insertion

Each SSAI platform has its own SDK and a completely different activation path — they cannot be auto-detected. **A sub-type is always required.**

| Value        | Constant               | Behaviour                                                               |
| ------------ | ---------------------- | ----------------------------------------------------------------------- |
| `'ssai:dai'` | `AD_TRACKING.SSAI.DAI` | Google DAI (`google.ima.dai.api`)                                       |
| `'ssai:mt'`  | `AD_TRACKING.SSAI.MT`  | AWS MediaTailor                                                         |

```javascript
import { AD_TRACKING } from '@newrelic/video-videojs';

// CSAI — one value covers all client-side frameworks
new VideojsTracker(player, { config: { ad: { type: AD_TRACKING.CSAI } } });

// SSAI — sub-type always required
new VideojsTracker(player, { config: { ad: { type: AD_TRACKING.SSAI.DAI } } });
new VideojsTracker(player, { config: { ad: { type: AD_TRACKING.SSAI.MT } } });

// SSAI.MT with custom CDN config
new VideojsTracker(player, {
  config: {
    ad: {
      type: AD_TRACKING.SSAI.MT,
      segmentPrefix: '/my-cdn-path/',
    },
  },
});

// Change at runtime before first loadstart / adsready
tracker.setAdTracking(AD_TRACKING.CSAI);
```

> **Extending later:** add a new key to `AD_TRACKING.SSAI` — validation derives from the object automatically. No other changes needed.

### QoE (Quality of Experience) Settings

| Option              | Type    | Default | Description                                                                                                                                                                              |
| ------------------- | ------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `qoeAggregate`      | boolean | `false` | Enable Quality of Experience event aggregation. Set to `true` to collect QoE metrics like startup time, buffering, and average bitrate.                                                  |
| `qoeIntervalFactor` | number  | `1`     | Controls QoE event frequency. A value of `N` sends QoE events once every N harvest cycles. Must be a positive integer. QoE events are always included on first and final harvest cycles. |

### Custom Data

Add custom attributes to all events:

```javascript
customData: {
  contentTitle: 'My Video Title',      // Override video title
  customPlayerName: 'MyPlayer',        // Custom player identifier
  customPlayerVersion: '1.0.0',        // Custom player version
  userId: '12345',                     // User identifier
  // Add any custom attributes you need
}
```

> **Limit:** The maximum total number of custom attributes per event is **150**. Any attributes beyond this limit will be dropped.

> **Note:** There are special reserved keywords used for default attributes (such as `actionName`, `contentBitrate`, `playerName`, `viewSession`, etc.). Please do not use these as custom attribute names, as they will be dropped. See [DATAMODEL.md](./DATAMODEL.md) for the complete list of reserved attribute names.

## API Reference

### Core Methods

#### `tracker.setUserId(userId)`

Set a unique identifier for the current user.

```javascript
tracker.setUserId('user-12345');
```

#### `tracker.setHarvestInterval(milliseconds)`

Configure how frequently data is sent to New Relic. Accepts values between 1000ms (1 second) and 300000ms (5 minutes).

```javascript
tracker.setHarvestInterval(30000); // Send data every 30 seconds
```

### Live Stream Configuration

**Recommendations for Live Content:**

For live streams, reduce the harvest interval to 5,000–10,000 ms for near-real-time data delivery:

```javascript
// Live content — flush every 5 seconds
tracker.setHarvestInterval(5000)

// VOD content — default 10s is sufficient or change it as required
```

#### `tracker.sendCustom(actionName, attributes)`

Send custom events with arbitrary attributes.

```javascript
tracker.sendCustom('VideoBookmarked', {
  timestamp: Date.now(),
  position: player.currentTime(),
  userId: 'user-12345',
  bookmarkId: 'bookmark-789',
});
```

#### `tracker.setOptions(options)`

Update tracker configuration after initialization.

```javascript
tracker.setOptions({
  customData: {
    contentTitle: 'New Video Title',
    season: '1',
    episode: '3',
  },
});
```

#### `tracker.setAdTracking(type)`

Change the ad tracking mode after the tracker is created. Must be called before the first `loadstart` or `adsready` event to take effect.

```javascript
import { AD_TRACKING } from '@newrelic/video-videojs';

// Valid values: 'csai' | 'ssai:dai' | 'ssai:mt'
tracker.setAdTracking(AD_TRACKING.CSAI);
tracker.setAdTracking(AD_TRACKING.SSAI.MT);
```

### Example: Complete Integration

```javascript
import VideojsTracker from '@newrelic/video-videojs';

// Initialize player and tracker
const player = videojs('myVideo');
player.version = videojs.VERSION;

const tracker = new VideojsTracker(player, {
  info: {
    licenseKey: 'YOUR_LICENSE_KEY',
    beacon: 'YOUR_BEACON_URL',
    applicationId: 'YOUR_APP_ID',
  },
  config: {
    qoeAggregate: true,
  },
});

// Set user context
tracker.setUserId('user-12345');

// Configure reporting interval
tracker.setHarvestInterval(30000);

// Send custom events
player.on('userEngagement', () => {
  tracker.sendCustom('UserEngaged', {
    action: 'like',
    timestamp: Date.now(),
  });
});
```

## Bitrate Metrics

The tracker captures four distinct bitrate metrics providing complete quality analysis:

| Attribute                       | Description                                                                                                                       | Use Case                                     |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `contentBitrate`                | Encoding bitrate (in bps) of the currently playing rendition from the manifest                                                    | Monitor actual video quality being delivered |
| `contentManifestBitrate`        | Maximum available bitrate (in bps) across all renditions in the manifest. Represents the highest quality capability of the stream | Understand maximum quality potential         |
| `contentSegmentDownloadBitrate` | ABR estimated bandwidth (in bps) from the player's stats object, used by the ABR algorithm for quality switching decisions        | Analyze ABR decision-making                  |
| `contentNetworkDownloadBitrate` | Instantaneous download throughput (in bps) from the most recent segment download. Represents raw network download speed           | Monitor real-time network performance        |

### Bitrate Monitoring Example

```javascript
// All bitrate metrics are automatically captured and sent with each event
// Access them in New Relic Insights queries:

// NRQL Query Examples:
// SELECT average(contentNetworkDownloadBitrate) FROM VideoAction WHERE actionName = 'CONTENT_HEARTBEAT'
// SELECT contentBitrate, contentSegmentDownloadBitrate FROM VideoAction WHERE actionName = 'CONTENT_RENDITION_CHANGE'
```

## Ad Tracking Support

### Supported Ad Technologies

| Category | Frameworks detected | Constant |
|---|---|---|
| CSAI | Google IMA, Brightcove IMA, Freewheel, generic | `AD_TRACKING.CSAI` |
| SSAI | Google DAI | `AD_TRACKING.SSAI.DAI` |
| SSAI | AWS MediaTailor | `AD_TRACKING.SSAI.MT` |

See [Configuration Options → Ad Tracking](#ad-tracking) for full usage and examples.

### Google DAI Integration

```javascript
import { AD_TRACKING } from '@newrelic/video-videojs';
const tracker = new VideojsTracker(player, { config: { ad: { type: AD_TRACKING.SSAI.DAI } } });
```

See [samples/dai/index.html](./samples/dai/index.html) for a complete example.

### AWS MediaTailor Integration

Supports HLS/DASH, VOD/LIVE, multiple ads per break, quartile tracking, and tracking metadata enrichment.

```javascript
import { AD_TRACKING } from '@newrelic/video-videojs';

player.src({
  src: 'https://your-mediatailor-endpoint.mediatailor.region.amazonaws.com/v1/master/...',
  type: 'application/x-mpegURL'
});

const tracker = new VideojsTracker(player, { config: { ad: { type: AD_TRACKING.SSAI.MT } } });

// With optional MediaTailor config
const tracker = new VideojsTracker(player, {
  config: {
    ad: {
      type: AD_TRACKING.SSAI.MT,
      segmentPrefix: '/my-cdn-path/', // custom CDN ad-segment path (non-`/tm/`)
      trackingUrl: 'https://.../v1/tracking/...', // explicit tracking endpoint override
      pollIntervalMs: 1000, // override the live poll cadence (100–5000 ms)
    },
  },
});
```

Works with default AWS hostnames and custom CDN domains. The tracking endpoint is
discovered from an HLS `#EXT-X-DATERANGE CLASS="tracking"` tag when present, then
from the manifest URL; an explicit `trackingUrl` always wins.

**Ad events & attributes.** The tracker emits the standard ad lifecycle
(`AD_BREAK_START` → `AD_START` → `AD_QUARTILE` → `AD_END` → `AD_BREAK_END`) plus
`AD_ERROR` with a semantic `errorCode` for failures (`NO_FILL`, `ADS_TIMEOUT`,
`TRACKING_FETCH_FAILED`, `TOKEN_EXPIRED`, `MISSING_AVAIL_START`,
`MANIFEST_TRACKING_MISMATCH`). Ad events carry `adPrimaryId` (stable creative
identity) alongside `adId` for accurate `count(DISTINCT ...)` in NRDB.

**Public methods.** `tracker.notifyAdSkipped()` reports a user-initiated skip;
`tracker.stopTracking()` stops polling and unregisters listeners without disposing.

See [docs/ssai.md](./docs/ssai.md) for custom CDN setup and advanced options.

## Quality/Rendition Tracking

The tracker can automatically detect and report rendition (quality) changes when adaptive bitrate (ABR) video is played. This is an **optional feature** — the tracker works perfectly fine without it.

### Optional: Enable Quality Tracking

To enable quality/rendition change tracking, install and include the **videojs-contrib-quality-levels** plugin:

**Step 1: Install the plugin**

```bash
npm install videojs-contrib-quality-levels
```

**Step 2: Include in your HTML** (before the tracker script):

```html
<!-- Video.js Player -->
<link href="https://vjs.zencdn.net/7.20.3/video-js.css" rel="stylesheet" />
<script src="https://vjs.zencdn.net/7.20.3/video.js"></script>

<!-- Quality Levels Plugin (Optional - only needed for rendition tracking) -->
<script src="https://cdn.jsdelivr.net/npm/videojs-contrib-quality-levels/dist/videojs-contrib-quality-levels.min.js"></script>

<!-- New Relic Video.js Tracker -->
<script src="path/to/newrelic-video-videojs.min.js"></script>
```

### How It Works

When the plugin is enabled:
- The tracker monitors the quality levels plugin for rendition change events
- When a rendition change occurs (automatic ABR or user-initiated), a `RENDITION_CHANGE` event is sent to New Relic
- The event includes quality metadata: bitrate, width, height, and label
- Quality changes are tracked for both content and ad playback

If the plugin is **not** loaded:
- The tracker continues to work normally
- All video events are tracked (play, pause, buffering, seeking, etc.)
- Quality/rendition change events are simply not captured
- A debug message logs to the console: `[QualityLevels] player.qualityLevels is not a function`

### Console Debugging

During development, if the plugin is enabled, the tracker logs quality change events to the console:

```
[QualityLevels] Plugin initialized successfully
[QualityLevels] Change event fired!
[QualityLevels] selectedIndex: 1
[QualityLevels] Selected level: {width: 1280, height: 720, bitrate: 2500000, …}
[QualityLevels] Sending rendition changed event
```

If you see this message instead:
```
[QualityLevels] player.qualityLevels is not a function
```

It means the plugin is not loaded or not available. This is fine — the tracker will continue tracking all other video metrics.

### NRQL Query Examples

When quality tracking is enabled:

```sql
-- Track rendition changes over time
SELECT count(*) FROM VideoAction 
WHERE actionName = 'CONTENT_RENDITION_CHANGE'
FACET contentBitrate SINCE 1 day ago

-- Monitor average bitrate during playback
SELECT average(contentBitrate) FROM VideoAction 
WHERE actionName = 'CONTENT_HEARTBEAT'
FACET contentRenditionWidth, contentRenditionHeight 
SINCE 1 hour ago

-- Analyze quality upgrades vs downgrades
SELECT contentBitrate FROM VideoAction 
WHERE actionName = 'CONTENT_RENDITION_CHANGE'
SINCE 24 hours ago
```

## SSAI Guide

For customer-facing SSAI integration details, supported MediaTailor behavior, troubleshooting guidance, and sample usage, see [docs/ssai.md](./docs/ssai.md).


## Testing

This project includes comprehensive unit tests for all tracker functionality.

```bash
# Install dependencies
npm install

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

For more details, see [test/README.md](./test/README.md).

## Data Model

The tracker captures comprehensive video analytics across four event types:

- **VideoAction** - Playback events (play, pause, buffer, seek, quality changes, heartbeats)
- **VideoAdAction** - Ad events (ad start, quartiles, completions, clicks)
- **VideoErrorAction** - Error events (playback failures, network errors, media errors)
- **VideoCustomAction** - Custom events defined by your application

**Full Documentation:** See [DATAMODEL.md](./DATAMODEL.md) for complete event and attribute reference.

## Support

Should you need assistance with New Relic products, you are in good hands with several support channels.

If the issue has been confirmed as a bug or is a feature request, please file a [GitHub issue](../../issues).

### Support Channels

- **[New Relic Documentation](https://docs.newrelic.com)**: Comprehensive guidance for using our platform
- **[New Relic Community](https://discuss.newrelic.com)**: The best place to engage in troubleshooting questions
- **[New Relic University](https://learn.newrelic.com)**: A range of online training for New Relic users of every level
- **[New Relic Technical Support](https://support.newrelic.com)**: 24/7/365 ticketed support. Read more about our [Technical Support Offerings](https://docs.newrelic.com/docs/licenses/license-information/general-usage-licenses/support-plan)

### Additional Resources

- **[DATAMODEL.md](./DATAMODEL.md)** - Complete event and attribute reference
- **[DEVELOPING.md](./DEVELOPING.md)** - Building and testing instructions
- **[REVIEW.md](./REVIEW.md)** - Code review guidelines

## Verifying release integrity

Every release attaches an `integrity-manifest.json` to its [GitHub Release](https://github.com/newrelic/video-videojs-js/releases) page containing SHA-384 and SHA-256 digests of the published CDN files.

### Browser SRI (Subresource Integrity)

Use the `sha384` value from the manifest as the `integrity` attribute when loading the script from the CDN:

```html
<script
  src="https://download.newrelic.com/media-agents/browser/videojs/newrelic-video-videojs.X.Y.Z.min.js"
  integrity="sha384-<value from integrity-manifest.json>"
  crossorigin="anonymous">
</script>
```

### Manual hash verification

```bash
VERSION="X.Y.Z"

# Download the file and manifest
curl -O https://download.newrelic.com/media-agents/browser/videojs/newrelic-video-videojs.${VERSION}.min.js
curl -L -O https://github.com/newrelic/video-videojs-js/releases/download/v${VERSION}/integrity-manifest.json

# Verify SHA-384 matches the manifest
EXPECTED=$(jq -r --arg v "newrelic-video-videojs.${VERSION}.min.js" '.files[$v].sha384' integrity-manifest.json | sed 's/^sha384-//')
ACTUAL=$(openssl dgst -sha384 -binary newrelic-video-videojs.${VERSION}.min.js | openssl base64 -A)
[ "$EXPECTED" = "$ACTUAL" ] && echo "✓ Integrity verified" || echo "✗ MISMATCH — file may be tampered"
```

### Sigstore attestation

For releases published via GitHub Actions, verify the build provenance using the [GitHub CLI](https://cli.github.com):

```bash
VERSION="X.Y.Z"

curl -O https://download.newrelic.com/media-agents/browser/videojs/newrelic-video-videojs.${VERSION}.min.js
gh attestation verify newrelic-video-videojs.${VERSION}.min.js \
  --repo newrelic/video-videojs-js \
  --signer-workflow newrelic/video-core-js/.github/workflows/npm-publish.yml
```

The `--signer-workflow` flag is required because the attestation is created by the shared `npm-publish.yml` workflow in `video-core-js`, not by a workflow in this repository. This confirms the file was built by the official release workflow and has not been tampered with after publishing.

## Contribute

We encourage your contributions to improve the Video.js Tracker! Keep in mind that when you submit your pull request, you'll need to sign the CLA via the click-through using CLA-Assistant. You only have to sign the CLA one time per project.

If you have any questions, or to execute our corporate CLA (which is required if your contribution is on behalf of a company), drop us an email at opensource@newrelic.com.

For more details on how best to contribute, see [CONTRIBUTING.md](./CONTRIBUTING.md).

### A note about vulnerabilities

As noted in our [security policy](../../security/policy), New Relic is committed to the privacy and security of our customers and their data. We believe that providing coordinated disclosure by security researchers and engaging with the security community are important means to achieve our security goals.

If you believe you have found a security vulnerability in this project or any of New Relic's products or websites, we welcome and greatly appreciate you reporting it to New Relic through our [bug bounty program](https://docs.newrelic.com/docs/security/security-privacy/information-security/report-security-vulnerabilities/).

If you would like to contribute to this project, review [these guidelines](./CONTRIBUTING.md).

To all contributors, we thank you! Without your contribution, this project would not be what it is today.

## License

The Video.js Tracker is licensed under the [Apache 2.0](http://apache.org/licenses/LICENSE-2.0.txt) License.

The Video.js Tracker also uses source code from third-party libraries. Full details on which libraries are used and the terms under which they are licensed can be found in the [third-party notices document](./THIRD_PARTY_NOTICES.md).
