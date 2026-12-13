POSTLE ENGINE — PRODUCT & UI DESIGN BRIEF

1. Product vision

Postle Engine is a personal golf performance platform designed to help a left-handed amateur golfer progress from approximately 12.7 handicap to scratch.

It should combine:

* Golf performance analytics.
* TrackMan shot analysis.
* Round-by-round statistics.
* Structured practice planning.
* Course management.
* AI coaching.

The product should feel like a premium golf performance laboratory, not a generic golf scoring application.

The user has an engineering mindset and values accurate, detailed data, meaningful trends and actionable analysis. Data density is important, but the interface must remain polished, intuitive and easy to use.

2. Platform requirements

* Single-file HTML/CSS/JavaScript application.
* No frameworks.
* Primarily used on an iPhone, approximately 390px screen width.
* Fully responsive desktop experience.
* Premium dark interface.
* Mobile-first navigation.
* No manufacturer logos or product photographs.
* Use inline SVG for diagrams and charts where appropriate.

3. Design system

Visual direction: premium sports analytics meets modern golf technology.

Colours:

* Background: #101511
* Surface: #1A211C
* Elevated surface: #232C25
* Borders: #344137
* Primary text: #F3F5F0
* Secondary text: #A4AEA4
* Muted text: #849087
* Primary accent: #C5F36B
* Negative: #F07878
* Warning: #E8B86A

Typography:

* Headings: Space Grotesk
* Body: Inter
* Numbers/data: IBM Plex Mono
* Use tabular numerals for measurements.

Design tokens:

* Mobile horizontal padding: 16px
* Base spacing: 4px
* Standard card padding: 16px
* Card radius: 14px
* Control radius: 9px
* Large panel radius: 20px
* Subtle shadows and borders.
* WCAG AA contrast requirements.

Lime green should be used selectively for positive performance, target achievement, selected controls and important actions.

4. Application pages

HOME

The primary performance dashboard.

Display:

* Current handicap index.
* Handicap trend towards scratch.
* Recent scoring performance.
* Recent round history.
* Fairways hit.
* Greens in regulation.
* Putts per round.
* Up-and-down percentage.
* Current performance weaknesses.
* Recommended next practice focus.
* Training session progress.

The home page should answer three questions:

1. Where is my game currently?
2. What is costing me strokes?
3. What should I work on next?

ROUNDS

Round history and round entry.

Round entry must support individual hole data:

* Score.
* Putts.
* Fairway result (left/right/hit/short/long).
* GIR.
* Penalties.
* First putt distance.
* Approach distance and result.
* Short-game lie.
* Short-game distance.
* Notes.

Make hole entry quick and efficient on mobile.

PRACTICE

Practice session tracking:

* Session history.
* Practice duration.
* Drills completed.
* Performance against targets.
* Wedge carry matrix.
* Distance-control practice.
* Putting practice.
* Practice consistency.

STATS

The analytical performance centre.

Include:

* Strokes gained by category.
* Handicap trend.
* Scoring trends.
* Fairways and GIR trends.
* Putting statistics.
* Short-game statistics.
* Performance by hole type.
* Trends across rounds.

SHOTS

This is the flagship page and should receive the most design attention.

Each club has its own analytical profile.

Club selection:

* Driver, fairway woods, hybrids, irons and wedges.
* Club selection chips.
* Shot counts.
* Session filters.
* Carry/total toggle.

Key measurements:

* Carry.
* Total distance.
* Side dispersion.
* Ball speed.
* Smash factor.
* Launch angle.
* Peak height.
* Attack angle.
* Spin rate.

Each measurement should have:

* Current average.
* Target range.
* Status against target.
* Trend versus previous sessions.

Visual analysis:

1. Top-down shot dispersion chart.
2. Side-on ball-flight trajectory.
3. Start-line versus curve 3x3 matrix.
4. Club delivery drawings (side and top views).
5. Impact-on-face heat map.
6. Low-point measurement.
7. Delivery-over-time sparklines with target bands.
8. Session-versus-session comparison table.
9. Club gapping ladder.

Club delivery:

* Side view: dynamic loft, attack angle and spin loft.
* Top view: face angle, club path and face-to-path.

CRITICAL: The golfer is LEFT-HANDED. All visual conventions, shot interpretations, face/path relationships and directional descriptions must consistently reflect a left-handed golfer.

The page should be data-rich but organised into logical sections, with the most important performance metrics visible first and advanced analysis accessible further down.

COURSE

Pacific Golf Club course management.

Include:

* Satellite hole view.
* Tee, fairway, hazards and green.
* Distance markers.
* Recommended shot line.
* Landing zones.
* Glass-style information cards.
* Recommended tee club.
* Preferred landing position.
* Approach distance.
* Safe-side strategy.
* Personal hole history.
* Scoring averages.
* Common misses.
* Conditions and wind.

The game plan should be personalised using actual club carry distances and historical performance.

COACH

AI golf coach.

Include:

* Conversational coaching interface.
* Access to round statistics.
* Access to TrackMan data.
* Practice recommendations.
* Performance weaknesses.
* Training plans.
* Progress tracking.

Coaching should be data-driven rather than generic golf advice.

5. Design decisions already established

Four static HTML mockups have been created:

1. Home dashboard.
2. Round entry — individual hole.
3. Shots — 7 iron.
4. Course — Hole 7.

They establish the initial dark graphite/lime visual language.

The Shots page is the most important reference for the overall design direction.

The course hole drawing and all sample measurements are illustrative placeholders, not verified Pacific Golf Club measurements or actual player data.

6. Important golfer context

The application is designed around:

* Left-handed golfer.
* Approximately 12.7 handicap.
* Target handicap: scratch.
* Engineer mindset.
* Strong interest in real performance data.
* Particular focus on improving performance inside 100 metres.
* Wants to understand club delivery, dispersion, strike quality and distance consistency.

The app should make it easy to identify the biggest opportunities to save strokes, rather than simply presenting statistics.

7. What I want built next

Develop the complete UI and interaction architecture for Postle Engine.

Priorities:

1. Establish reusable design components across all pages.
2. Make the Shots page the master analytical dashboard.
3. Ensure excellent mobile usability at 390px.
4. Expand desktop layouts intelligently rather than simply stretching mobile cards.
5. Use consistent chart styling, measurement cards and target indicators.
6. Build functional navigation between all seven pages.
7. Make round entry efficient and intuitive.
8. Make all shot visualisations left-handed aware.
9. Keep the implementation suitable for a single HTML file with embedded CSS and JavaScript.

Do not sacrifice analytical depth to achieve simplicity. The objective is a genuinely sophisticated personal golf performance system with an exceptional user experience.