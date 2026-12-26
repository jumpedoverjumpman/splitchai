# SPLITCHAI // SETTLEMENT ENGINE

A zero-login, client-side group expense ledger and minimum-transaction INR settlement engine built with pure HTML5, CSS3, and vanilla JavaScript. Designed with a frosted macOS Studio aesthetic, interactive 3D ASCII kulhad visuals, and zero external dependencies.

## Features

- **Minimum-Transaction Debt Simplifier:**
  - Uses a greedy creditor/debtor matching algorithm to compute the fewest possible UPI transfers needed to settle any group tab (`Payer -> Payee : INR XXX.00`).
- **Serverless `#data=` URL State Sharing:**
  - Encodes the entire crew roster and expense ledger directly into a base64 URL hash fragment so friends can view and edit shared tabs without accounts or backend databases.
- **Studio Thermal Receipt PNG Exporter:**
  - Renders an itemized breakdown, total group spend, timestamp, and final settlement transfers onto an offscreen HTML5 Canvas and downloads a crisp `.png` receipt ready for group chats.
- **Interactive 3D ASCII Visuals & CHAI-DAEMON:**
  - Features a 24-FPS hover-to-stir 3D rotating ASCII chai mug with kinetic gyro rings and an animated ASCII observer providing real-time typewriter feedback.

## Quick Start

1. Clone or download this repository.
2. Open `index.html` directly in any modern browser.

## License

MIT License
