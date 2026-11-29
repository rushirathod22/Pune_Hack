SafeRoute Sathi
----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------- | ------------------------------
Full Product Requirements Document (PRD) + Hackathon Build Plan
Version 1.0 \ | Hackathon MVP \ | AI Agentic Safety Companion
SafeRoute Sathi
Your journey companion. Your voice when you need help.
An intelligent, privacy-conscious journey companion that helps people navigate using contextual route information and activates an AI-assisted emergency coordination system when the user discreetly signals for help.
Route Intelligence
Journey context and route preferences
AI Agent Calling
Automated emergency communication
Discreet Activation
Gesture-based trigger
Assistance Coordination
Location and trusted contacts
1. Product vision
1.1 Problem statement
People travelling alone, particularly women and gender-diverse people, frequently have to make travel decisions with limited information about their surroundings, route conditions and available assistance.
Existing safety applications often focus on emergency buttons or location sharing. These can require a person to unlock a phone, type a message, contact someone manually or explain the situation while under stress.
SafeRoute Sathi aims to reduce that friction through:
- Context-aware route planning.
- Discreet emergency activation.
- Automated AI voice calls to trusted contacts.
- Emergency location sharing.
- Escalation workflows.
- Nearby assistance discovery.
- Optional, user-controlled video communication.
The product does not guarantee a safe route or replace emergency services. It provides information and coordination support.
1.2 Product goal
Build a functioning mobile-first system in which a user can start a journey, discreetly trigger an emergency workflow, and have an AI voice agent communicate factual emergency information to a trusted contact.
1.3 Target users
User | Need
Women travelling alone | Discreet access to assistance
Students | Campus and commute support
Night commuters | Route context and coordination
Parents and family | Reliable emergency updates
Trusted contacts | Understand and respond to alerts
Institutions | Potential future deployment for campus commuters
2. Product scope
2.1 What we will build
Core MVP features
ID | Feature | Priority
F01 | Registration and login | P0
F02 | Trusted contact setup | P0
F03 | Destination and route planning | P0
F04 | Contextual route preference system | P1
F05 | Active journey screen | P0
F06 | Gesture-based emergency trigger | P0
F07 | Emergency workflow backend | P0
F08 | Live location sharing | P0
F09 | AI voice agent calling | P0
F10 | Multi-contact escalation | P0
F11 | Nearby assistance / police station search | P1
F12 | Emergency web dashboard | P1
F13 | Optional camera/video communication | P2
F14 | Journey history and privacy controls | P1
F15 | Emergency cancellation and false-trigger handling | P0
P0 = essential to demo; P1 = valuable; P2 = optional / future development.
3. System overview
3.1 User-side application
The mobile application is the primary interface.
It allows the user to:
- Create an account.
- Add trusted contacts.
- Select a destination.
- View route information.
- Begin a journey.
- Trigger Sathi discreetly.
- Share location.
- Cancel an accidental trigger if appropriate.
- View emergency status.
3.2 AI emergency agent
The AI voice agent is the communication layer.
It will:
- Call the trusted contact.
- Identify itself as an AI.
- Explain that an emergency signal was activated.
- Provide factual information.
- Explain the last available location.
- Provide a map link.
- Offer next actions.
- Attempt escalation according to configured rules.
3.3 Backend
The backend controls the actual emergency process.
It will:
- Validate and process emergency events.
- Manage user and trusted-contact data.
- Store journey state.
- Retrieve location updates.
- Initiate voice calls.
- Track call status.
- Manage escalation.
- Maintain event logs.
- Prevent duplicate emergency actions.
3.4 Trusted-contact interface
A parent or trusted contact should not need to install the application.
They receive:
- A phone call.
- An SMS or messaging notification with an accessible location link, when supported.
- A mobile-friendly emergency page.
- Current location and timestamp.
- Journey details, if shared.
- Escalation status.
4. Technical architecture
4.1 Architecture we will use
Free-first architecture with real functionality, not a collection of mock buttons.
#chatgpt-mermaid-_r_1dm_{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;fill:rgb(237, 237, 237);}@keyframes edge-animation-frame{from{stroke-dashoffset:0;}}@keyframes dash{to{stroke-dashoffset:0;}}#chatgpt-mermaid-_r_1dm_ .edge-animation-slow{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 50s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-_r_1dm_ .edge-animation-fast{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 20s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-_r_1dm_ .error-icon{fill:rgb(48, 48, 48);}#chatgpt-mermaid-_r_1dm_ .error-text{fill:rgb(237, 237, 237);stroke:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1dm_ .edge-thickness-normal{stroke-width:1px;}#chatgpt-mermaid-_r_1dm_ .edge-thickness-thick{stroke-width:3.5px;}#chatgpt-mermaid-_r_1dm_ .edge-pattern-solid{stroke-dasharray:0;}#chatgpt-mermaid-_r_1dm_ .edge-thickness-invisible{stroke-width:0;fill:none;}#chatgpt-mermaid-_r_1dm_ .edge-pattern-dashed{stroke-dasharray:3;}#chatgpt-mermaid-_r_1dm_ .edge-pattern-dotted{stroke-dasharray:2;}#chatgpt-mermaid-_r_1dm_ .marker{fill:rgb(175, 175, 175);stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1dm_ .marker.cross{stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1dm_ svg{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;}#chatgpt-mermaid-_r_1dm_ p{margin:0;}#chatgpt-mermaid-_r_1dm_ .label{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1dm_ .cluster-label text{fill:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1dm_ .cluster-label span{color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1dm_ .cluster-label span p{background-color:transparent;}#chatgpt-mermaid-_r_1dm_ .label text,#chatgpt-mermaid-_r_1dm_ span{fill:rgb(237, 237, 237);color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1dm_ .node rect,#chatgpt-mermaid-_r_1dm_ .node circle,#chatgpt-mermaid-_r_1dm_ .node ellipse,#chatgpt-mermaid-_r_1dm_ .node polygon,#chatgpt-mermaid-_r_1dm_ .node path{fill:rgb(9, 23, 44);stroke:rgb(31, 78, 148);stroke-width:1px;}#chatgpt-mermaid-_r_1dm_ .rough-node .label text,#chatgpt-mermaid-_r_1dm_ .node .label text,#chatgpt-mermaid-_r_1dm_ .image-shape .label,#chatgpt-mermaid-_r_1dm_ .icon-shape .label{text-anchor:middle;}#chatgpt-mermaid-_r_1dm_ .node .katex path{fill:#000;stroke:#000;stroke-width:1px;}#chatgpt-mermaid-_r_1dm_ .rough-node .label,#chatgpt-mermaid-_r_1dm_ .node .label,#chatgpt-mermaid-_r_1dm_ .image-shape .label,#chatgpt-mermaid-_r_1dm_ .icon-shape .label{text-align:center;}#chatgpt-mermaid-_r_1dm_ .node.clickable{cursor:pointer;}#chatgpt-mermaid-_r_1dm_ .root .anchor path{fill:rgb(175, 175, 175)!important;stroke-width:0;stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1dm_ .arrowheadPath{fill:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1dm_ .edgePath .path{stroke:rgb(175, 175, 175);stroke-width:1px;}#chatgpt-mermaid-_r_1dm_ .flowchart-link{stroke:rgb(175, 175, 175);fill:none;}#chatgpt-mermaid-_r_1dm_ .edgeLabel{background-color:rgb(0, 0, 0);text-align:center;}#chatgpt-mermaid-_r_1dm_ .edgeLabel p{background-color:rgb(0, 0, 0);}#chatgpt-mermaid-_r_1dm_ .edgeLabel rect{opacity:0.5;background-color:rgb(0, 0, 0);fill:rgb(0, 0, 0);}#chatgpt-mermaid-_r_1dm_ .labelBkg{background-color:rgba(0, 0, 0, 0.5);}#chatgpt-mermaid-_r_1dm_ .cluster rect{fill:rgb(48, 48, 48);stroke:rgba(255, 255, 255, 0.15);stroke-width:1px;}#chatgpt-mermaid-_r_1dm_ .cluster text{fill:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1dm_ .cluster span{color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1dm_ div.mermaidTooltip{position:absolute;text-align:center;max-width:200px;padding:2px;font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:12px;background:rgb(48, 48, 48);border:1px solid rgba(255, 255, 255, 0.15);border-radius:2px;pointer-events:none;z-index:100;}#chatgpt-mermaid-_r_1dm_ .flowchartTitleText{text-anchor:middle;font-size:18px;fill:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1dm_ rect.text{fill:none;stroke-width:0;}#chatgpt-mermaid-_r_1dm_ .icon-shape,#chatgpt-mermaid-_r_1dm_ .image-shape{background-color:rgb(0, 0, 0);text-align:center;}#chatgpt-mermaid-_r_1dm_ .icon-shape p,#chatgpt-mermaid-_r_1dm_ .image-shape p{background-color:rgb(0, 0, 0);padding:2px;}#chatgpt-mermaid-_r_1dm_ .icon-shape .label rect,#chatgpt-mermaid-_r_1dm_ .image-shape .label rect{opacity:0.5;background-color:rgb(0, 0, 0);fill:rgb(0, 0, 0);}#chatgpt-mermaid-_r_1dm_ .label-icon{display:inline-block;height:1em;overflow:visible;vertical-align:-0.125em;}#chatgpt-mermaid-_r_1dm_ .node .label-icon path{fill:currentColor;stroke:revert;stroke-width:revert;}#chatgpt-mermaid-_r_1dm_ .node .neo-node{stroke:rgb(31, 78, 148);}#chatgpt-mermaid-_r_1dm_ [data-look="neo"].node rect,#chatgpt-mermaid-_r_1dm_ [data-look="neo"].cluster rect,#chatgpt-mermaid-_r_1dm_ [data-look="neo"].node polygon{stroke:url(#chatgpt-mermaid-_r_1dm_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1dm_ [data-look="neo"].swimlane.cluster rect{filter:none;}#chatgpt-mermaid-_r_1dm_ [data-look="neo"].node path{stroke:url(#chatgpt-mermaid-_r_1dm_-gradient);stroke-width:1px;}#chatgpt-mermaid-_r_1dm_ [data-look="neo"].node .outer-path{filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1dm_ [data-look="neo"].node .neo-line path{stroke:rgb(31, 78, 148);filter:none;}#chatgpt-mermaid-_r_1dm_ [data-look="neo"].node circle{stroke:url(#chatgpt-mermaid-_r_1dm_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1dm_ [data-look="neo"].node circle .state-start{fill:#000000;}#chatgpt-mermaid-_r_1dm_ [data-look="neo"].icon-shape .icon{fill:url(#chatgpt-mermaid-_r_1dm_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1dm_ [data-look="neo"].icon-shape .icon-neo path{stroke:url(#chatgpt-mermaid-_r_1dm_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1dm_ .node text{font-size:14px;font-weight:600;letter-spacing:normal;fill:rgb(153, 206, 255);}#chatgpt-mermaid-_r_1dm_ .edgeLabels text{font-size:13px;font-weight:600;letter-spacing:-0.08px;fill:rgb(153, 206, 255);}#chatgpt-mermaid-_r_1dm_ .node tspan[font-weight="normal"],#chatgpt-mermaid-_r_1dm_ .edgeLabels tspan[font-weight="normal"]{font-weight:600;}#chatgpt-mermaid-_r_1dm_ .edgeLabel .label rect{opacity:1;rx:13px;ry:13px;fill:rgb(0, 14, 26);stroke:rgb(26, 62, 95);stroke-width:1px;}#chatgpt-mermaid-_r_1dm_ .node rect,#chatgpt-mermaid-_r_1dm_ .node circle,#chatgpt-mermaid-_r_1dm_ .node ellipse,#chatgpt-mermaid-_r_1dm_ .node polygon,#chatgpt-mermaid-_r_1dm_ .node path{fill:rgb(0, 40, 77);stroke:rgba(255, 255, 255, 0.1);stroke-width:1px;}#chatgpt-mermaid-_r_1dm_ .node rect{rx:16px;ry:16px;}#chatgpt-mermaid-_r_1dm_ .mermaid-decision .label-container{fill:rgb(0, 14, 26);stroke:rgb(26, 62, 95);stroke-dasharray:2,2;}#chatgpt-mermaid-_r_1dm_ .edgePaths .flowchart-link{stroke:rgb(175, 175, 175);stroke-width:1px;stroke-linecap:round;stroke-linejoin:round;}#chatgpt-mermaid-_r_1dm_ .marker{fill:rgb(175, 175, 175);stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1dm_ :root{--mermaid-font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";}React Native Mobile AppFastAPI BackendMap and Route ServicesAccelerometer SensorSupabase AuthPostgreSQL DatabaseEmergency OrchestratorLocation ServiceAI Voice AgentNotification ServiceVoice Simulation or WebRTCTrusted Contact Web PageNearby Help Locations
Architecture principle
We will separate the application into six independent modules:
1. Mobile UI: journeys, contacts, trigger, settings.
2. Motion detection: accelerometer and trigger processing.
3. Backend: APIs, event orchestration, security.
4. Route intelligence: route options and contextual preferences.
5. AI communication: voice agent and emergency script.
6. Trusted contact experience: notification, location, call and response.
This modular approach prevents the app from becoming a single massive component.
5. Tools and services: free-only plan
Our target is ₹0 for development and the hackathon demo.
Free tiers and API limits can change. ₹0 is the development target, not a promise that all external services will remain free or that actual emergency calls can be made for free.
5.1 Development stack
Layer | Tool | Why we use it | Cost target
Mobile app | React Native + Expo | Android application | Free
UI | NativeWind / React Native Paper | UI components and styling | Free
Backend | FastAPI | Python APIs | Free
Database | Supabase | PostgreSQL, auth, storage | Free tier
Authentication | Supabase Auth | Email login | Free tier
Maps | OpenStreetMap | Map data | Free data
Map display | MapLibre | Map rendering | Free
Routing | OSRM | Route calculation | Free self-host / demo services
Places | OpenStreetMap Overpass API | Nearby police stations and places | Free public API
Geocoding | Nominatim | Search addresses | Free with usage policy
LLM | Gemini API or another currently available free-tier model | Conversational reasoning and summaries | Free tier, subject to limits
AI voice | Browser speech / device speech APIs | Voice interaction and demo | Free
Real voice call | WebRTC | In-app parent-user connection | Free software
Phone-call demo | Twilio trial, if available and compatible | Demonstrate calling integration | Restricted trial
Notifications | Expo Notifications / local notifications | In-app notifications | Free
Deployment | Render / Railway / other available free tier | API deployment | Free-tier availability varies
Frontend deployment | Vercel | Trusted-contact web dashboard | Free tier
Version control | GitHub | Repository and collaboration | Free
Design | Figma | UI planning | Free tier
AI coding | GitHub Copilot Free / IDE AI free plans | Coding assistance | Usage limits
Testing | Postman / Bruno | API testing | Free
Public OpenStreetMap services are not unlimited production infrastructure. We will respect their usage policies and avoid excessive requests.
5.2 Important calling limitation in India
Don't make the project dependent on free outbound phone calls.
Twilio's trial provides limited voice minutes and allows only verified recipients, but its outbound caller-ID restrictions in India are important. Twilio states that outbound calls originating from Indian (+91) numbers are blocked under its regulatory restrictions.
This means our primary demo should not rely on Twilio successfully calling an Indian parent number.
The free-first alternative:
- Build the AI agent as a real backend conversational workflow.
- Use an in-browser voice experience for the AI conversation.
- Build a working trusted-contact web page.
- Build a real WebRTC voice/video connection between the user and trusted contact, where supported.
- Implement the call state machine with a provider adapter, allowing a future telephony provider to be plugged in.
- Demonstrate the automated phone-call workflow using a simulated outgoing call screen, with a clear indication that it is a simulation.
Twilio's trial has verified-recipient restrictions, limited voice minutes and trial-specific restrictions.
Twilio+1
The actual AI conversation, emergency backend, location sharing and escalation workflow can still be functional without paid telephone infrastructure.
6. Feature requirements in detail
F01. Authentication and user profile
Goal
Provide a secure user identity and emergency profile.
User stories
- As a user, I want to create an account.
- As a user, I want to securely log in.
- As a user, I want to configure my emergency preferences.
- As a user, I want to delete my account and journey information.
Required fields
Field | Required
Name | Yes
Email | Yes
Password | Yes
Emergency preferences | Optional
Preferred language | Optional
Trusted contacts | At least one for emergency setup
Implementation
- Supabase Auth.
- Email/password authentication.
- JWT-based session.
- Backend authorization for user data.
- Row Level Security (RLS).
F02. Trusted contact management
Goal
Allow a user to configure trusted contacts.
User stories
- Add a parent or relative.
- Add a second emergency contact.
- Set priority.
- Edit or remove contacts.
- Test contact communication.
- Choose what information can be shared.
Contact fields
Field | Description
Contact name | Parent or trusted person
Phone number | Optional for phone integrations
Email | For notifications
Priority | 1, 2, 3
Preferred communication | Voice, web, notification
Enabled | Active or disabled
Rules
- The contact should be informed and consent to being a trusted contact.
- Contact data should be encrypted or protected appropriately.
- Contact details must not be exposed to other users.
- No public access to contact data.
F03. Journey planning
Goal
Allow users to enter their destination and see route options.
User interface
Current location
GPS location
Destination
Search location
Route preferences
Well-lit information
Public activity
Accessible
Transit
Start Journey
User inputs
- Origin.
- Destination.
- Travel mode.
- Preference selection.
- Optional trusted contact sharing.
Route options
The application should provide:
- Route distance.
- Estimated travel time.
- Route segments.
- Available contextual data.
- Known verified concerns, if available.
- Unknown data areas.
- Preference match explanation.
Route preference model
The user may choose preferences such as:
- Streets with available lighting information.
- Areas with known public activity.
- Accessible footpaths.
- Public transport availability.
- Fewer isolated segments, where the available data supports this.
We must never label a route definitively safe or unsafe. A route score should be presented as a preference-based estimate using available data, not as a prediction of personal safety.
F04. Context-aware route intelligence
Goal
Compare route options using contextual information, not just distance.
Inputs
- Route distance and travel time.
- Available lighting information.
- Nearby public places.
- Public transit locations.
- Footpath or accessibility data.
- User preference weights.
- Verified incident or concern data, if available.
How route ranking works
We do not need an LLM to calculate route scores. We will use an explainable algorithm for ranking and use AI only to explain the result.
Conceptually:
\[
S(R) = w_1L + w_2A + w_3T + w_4C
\]
Where:
- L: available lighting-related information.
- A: public activity or nearby public places.
- T: transit or accessible travel options.
- C: user-selected contextual preferences.
- w: preference weights.
This is a route preference score, not a safety score.
AI explanation
Example:
Route B is slightly longer but matches your selected preferences better. It has more mapped public places and better transit availability. Lighting information is incomplete in some sections.
The AI should explain the available information without inventing facts.
Data limitations
We will not pretend that OpenStreetMap contains complete real-time lighting, crowd activity, harassment reports or street-level danger information.
For the hackathon:
- Use real route data where available.
- Use available mapped public places.
- Show missing information clearly.
- Use a small, clearly labeled demonstration dataset for any extra contextual feature.
F05. Active journey monitoring
Goal
Provide an interface while a journey is underway.
Active journey screen
- Destination.
- Route map.
- ETA.
- Journey progress.
- Current location.
- Emergency trigger status.
- Sathi activation.
- Stop journey.
- Location sharing status.
Journey state
PLANNED
↓
ACTIVE
↓
COMPLETED
An active journey may also be interrupted by an emergency workflow.
Location updates
During an active journey:
- Location updates are controlled by the user.
- The app requests only the required location permissions.
- The application should distinguish foreground from background location availability.
- Location data should not be stored indefinitely.
- The app should communicate clearly when background tracking is unavailable.
Background location and motion detection are subject to Android permissions, OS restrictions, battery optimization and app lifecycle behaviour. Expo Go is not sufficient to validate every background capability. We will use an Expo development build for the final Android test.
F06. Discreet activation system
This is one of our primary engineering features.
Trigger options
Trigger | MVP
3 configured shakes | Primary
Emergency button | Primary
4-tap escalation | Secondary
Hardware volume sequence | Optional
Shake detection
We will use the phone's accelerometer.
The accelerometer provides motion measurements along three axes:
- X
- Y
- Z
A simplified motion magnitude can be calculated as:
\[
M = \sqrt{x^2+y^2+z^2}
\]
We then process the signal to detect a configured motion pattern rather than triggering on every movement.
Detection pipeline
#chatgpt-mermaid-_r_1eo_{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;fill:rgb(237, 237, 237);}@keyframes edge-animation-frame{from{stroke-dashoffset:0;}}@keyframes dash{to{stroke-dashoffset:0;}}#chatgpt-mermaid-_r_1eo_ .edge-animation-slow{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 50s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-_r_1eo_ .edge-animation-fast{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 20s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-_r_1eo_ .error-icon{fill:rgb(48, 48, 48);}#chatgpt-mermaid-_r_1eo_ .error-text{fill:rgb(237, 237, 237);stroke:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1eo_ .edge-thickness-normal{stroke-width:1px;}#chatgpt-mermaid-_r_1eo_ .edge-thickness-thick{stroke-width:3.5px;}#chatgpt-mermaid-_r_1eo_ .edge-pattern-solid{stroke-dasharray:0;}#chatgpt-mermaid-_r_1eo_ .edge-thickness-invisible{stroke-width:0;fill:none;}#chatgpt-mermaid-_r_1eo_ .edge-pattern-dashed{stroke-dasharray:3;}#chatgpt-mermaid-_r_1eo_ .edge-pattern-dotted{stroke-dasharray:2;}#chatgpt-mermaid-_r_1eo_ .marker{fill:rgb(175, 175, 175);stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1eo_ .marker.cross{stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1eo_ svg{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;}#chatgpt-mermaid-_r_1eo_ p{margin:0;}#chatgpt-mermaid-_r_1eo_ .label{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1eo_ .cluster-label text{fill:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1eo_ .cluster-label span{color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1eo_ .cluster-label span p{background-color:transparent;}#chatgpt-mermaid-_r_1eo_ .label text,#chatgpt-mermaid-_r_1eo_ span{fill:rgb(237, 237, 237);color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1eo_ .node rect,#chatgpt-mermaid-_r_1eo_ .node circle,#chatgpt-mermaid-_r_1eo_ .node ellipse,#chatgpt-mermaid-_r_1eo_ .node polygon,#chatgpt-mermaid-_r_1eo_ .node path{fill:rgb(9, 23, 44);stroke:rgb(31, 78, 148);stroke-width:1px;}#chatgpt-mermaid-_r_1eo_ .rough-node .label text,#chatgpt-mermaid-_r_1eo_ .node .label text,#chatgpt-mermaid-_r_1eo_ .image-shape .label,#chatgpt-mermaid-_r_1eo_ .icon-shape .label{text-anchor:middle;}#chatgpt-mermaid-_r_1eo_ .node .katex path{fill:#000;stroke:#000;stroke-width:1px;}#chatgpt-mermaid-_r_1eo_ .rough-node .label,#chatgpt-mermaid-_r_1eo_ .node .label,#chatgpt-mermaid-_r_1eo_ .image-shape .label,#chatgpt-mermaid-_r_1eo_ .icon-shape .label{text-align:center;}#chatgpt-mermaid-_r_1eo_ .node.clickable{cursor:pointer;}#chatgpt-mermaid-_r_1eo_ .root .anchor path{fill:rgb(175, 175, 175)!important;stroke-width:0;stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1eo_ .arrowheadPath{fill:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1eo_ .edgePath .path{stroke:rgb(175, 175, 175);stroke-width:1px;}#chatgpt-mermaid-_r_1eo_ .flowchart-link{stroke:rgb(175, 175, 175);fill:none;}#chatgpt-mermaid-_r_1eo_ .edgeLabel{background-color:rgb(0, 0, 0);text-align:center;}#chatgpt-mermaid-_r_1eo_ .edgeLabel p{background-color:rgb(0, 0, 0);}#chatgpt-mermaid-_r_1eo_ .edgeLabel rect{opacity:0.5;background-color:rgb(0, 0, 0);fill:rgb(0, 0, 0);}#chatgpt-mermaid-_r_1eo_ .labelBkg{background-color:rgba(0, 0, 0, 0.5);}#chatgpt-mermaid-_r_1eo_ .cluster rect{fill:rgb(48, 48, 48);stroke:rgba(255, 255, 255, 0.15);stroke-width:1px;}#chatgpt-mermaid-_r_1eo_ .cluster text{fill:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1eo_ .cluster span{color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1eo_ div.mermaidTooltip{position:absolute;text-align:center;max-width:200px;padding:2px;font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:12px;background:rgb(48, 48, 48);border:1px solid rgba(255, 255, 255, 0.15);border-radius:2px;pointer-events:none;z-index:100;}#chatgpt-mermaid-_r_1eo_ .flowchartTitleText{text-anchor:middle;font-size:18px;fill:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1eo_ rect.text{fill:none;stroke-width:0;}#chatgpt-mermaid-_r_1eo_ .icon-shape,#chatgpt-mermaid-_r_1eo_ .image-shape{background-color:rgb(0, 0, 0);text-align:center;}#chatgpt-mermaid-_r_1eo_ .icon-shape p,#chatgpt-mermaid-_r_1eo_ .image-shape p{background-color:rgb(0, 0, 0);padding:2px;}#chatgpt-mermaid-_r_1eo_ .icon-shape .label rect,#chatgpt-mermaid-_r_1eo_ .image-shape .label rect{opacity:0.5;background-color:rgb(0, 0, 0);fill:rgb(0, 0, 0);}#chatgpt-mermaid-_r_1eo_ .label-icon{display:inline-block;height:1em;overflow:visible;vertical-align:-0.125em;}#chatgpt-mermaid-_r_1eo_ .node .label-icon path{fill:currentColor;stroke:revert;stroke-width:revert;}#chatgpt-mermaid-_r_1eo_ .node .neo-node{stroke:rgb(31, 78, 148);}#chatgpt-mermaid-_r_1eo_ [data-look="neo"].node rect,#chatgpt-mermaid-_r_1eo_ [data-look="neo"].cluster rect,#chatgpt-mermaid-_r_1eo_ [data-look="neo"].node polygon{stroke:url(#chatgpt-mermaid-_r_1eo_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1eo_ [data-look="neo"].swimlane.cluster rect{filter:none;}#chatgpt-mermaid-_r_1eo_ [data-look="neo"].node path{stroke:url(#chatgpt-mermaid-_r_1eo_-gradient);stroke-width:1px;}#chatgpt-mermaid-_r_1eo_ [data-look="neo"].node .outer-path{filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1eo_ [data-look="neo"].node .neo-line path{stroke:rgb(31, 78, 148);filter:none;}#chatgpt-mermaid-_r_1eo_ [data-look="neo"].node circle{stroke:url(#chatgpt-mermaid-_r_1eo_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1eo_ [data-look="neo"].node circle .state-start{fill:#000000;}#chatgpt-mermaid-_r_1eo_ [data-look="neo"].icon-shape .icon{fill:url(#chatgpt-mermaid-_r_1eo_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1eo_ [data-look="neo"].icon-shape .icon-neo path{stroke:url(#chatgpt-mermaid-_r_1eo_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1eo_ .node text{font-size:14px;font-weight:600;letter-spacing:normal;fill:rgb(153, 206, 255);}#chatgpt-mermaid-_r_1eo_ .edgeLabels text{font-size:13px;font-weight:600;letter-spacing:-0.08px;fill:rgb(153, 206, 255);}#chatgpt-mermaid-_r_1eo_ .node tspan[font-weight="normal"],#chatgpt-mermaid-_r_1eo_ .edgeLabels tspan[font-weight="normal"]{font-weight:600;}#chatgpt-mermaid-_r_1eo_ .edgeLabel .label rect{opacity:1;rx:13px;ry:13px;fill:rgb(0, 14, 26);stroke:rgb(26, 62, 95);stroke-width:1px;}#chatgpt-mermaid-_r_1eo_ .node rect,#chatgpt-mermaid-_r_1eo_ .node circle,#chatgpt-mermaid-_r_1eo_ .node ellipse,#chatgpt-mermaid-_r_1eo_ .node polygon,#chatgpt-mermaid-_r_1eo_ .node path{fill:rgb(0, 40, 77);stroke:rgba(255, 255, 255, 0.1);stroke-width:1px;}#chatgpt-mermaid-_r_1eo_ .node rect{rx:16px;ry:16px;}#chatgpt-mermaid-_r_1eo_ .mermaid-decision .label-container{fill:rgb(0, 14, 26);stroke:rgb(26, 62, 95);stroke-dasharray:2,2;}#chatgpt-mermaid-_r_1eo_ .edgePaths .flowchart-link{stroke:rgb(175, 175, 175);stroke-width:1px;stroke-linecap:round;stroke-linejoin:round;}#chatgpt-mermaid-_r_1eo_ .marker{fill:rgb(175, 175, 175);stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1eo_ :root{--mermaid-font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";}Accelerometer streamFilter motion signalIdentify shake eventsCheck pattern and intervalConfigured gesture matched?Continue monitoringTrigger eventEmergency workflowNoYes
Technical design
The detection system will contain:
1. Sensor subscription.
2. Motion filtering.
3. Shake event detection.
4. Configurable thresholds.
5. Event counter.
6. Trigger cooldown.
7. Duplicate event prevention.
8. Trigger state handling.
9. Cancellation and false-positive handling.
Engineering challenge
We cannot rely on a fixed shake threshold that works on every phone.
We need:
- Testing on different phones.
- Threshold tuning.
- Detection timing.
- Cooldown.
- Avoiding accidental triggers.
- Avoiding unnecessary battery drain.
Hackathon demo approach
First, build gesture detection while the app is foregrounded.
Then, test background capability using the development build and Android native configuration.
If reliable background detection is not achievable in the hackathon, the emergency button remains the dependable fallback.
F07. Emergency workflow engine
The backend emergency orchestrator is the heart of the system.
Activation
The backend receives:
- User ID.
- Journey ID.
- Trigger type.
- Location.
- Timestamp.
- Trigger event ID.
Emergency workflow
#chatgpt-mermaid-_r_1ev_{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;fill:rgb(237, 237, 237);}@keyframes edge-animation-frame{from{stroke-dashoffset:0;}}@keyframes dash{to{stroke-dashoffset:0;}}#chatgpt-mermaid-_r_1ev_ .edge-animation-slow{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 50s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-_r_1ev_ .edge-animation-fast{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 20s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-_r_1ev_ .error-icon{fill:rgb(48, 48, 48);}#chatgpt-mermaid-_r_1ev_ .error-text{fill:rgb(237, 237, 237);stroke:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1ev_ .edge-thickness-normal{stroke-width:1px;}#chatgpt-mermaid-_r_1ev_ .edge-thickness-thick{stroke-width:3.5px;}#chatgpt-mermaid-_r_1ev_ .edge-pattern-solid{stroke-dasharray:0;}#chatgpt-mermaid-_r_1ev_ .edge-thickness-invisible{stroke-width:0;fill:none;}#chatgpt-mermaid-_r_1ev_ .edge-pattern-dashed{stroke-dasharray:3;}#chatgpt-mermaid-_r_1ev_ .edge-pattern-dotted{stroke-dasharray:2;}#chatgpt-mermaid-_r_1ev_ .marker{fill:rgb(175, 175, 175);stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1ev_ .marker.cross{stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1ev_ svg{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;}#chatgpt-mermaid-_r_1ev_ p{margin:0;}#chatgpt-mermaid-_r_1ev_ .label{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1ev_ .cluster-label text{fill:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1ev_ .cluster-label span{color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1ev_ .cluster-label span p{background-color:transparent;}#chatgpt-mermaid-_r_1ev_ .label text,#chatgpt-mermaid-_r_1ev_ span{fill:rgb(237, 237, 237);color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1ev_ .node rect,#chatgpt-mermaid-_r_1ev_ .node circle,#chatgpt-mermaid-_r_1ev_ .node ellipse,#chatgpt-mermaid-_r_1ev_ .node polygon,#chatgpt-mermaid-_r_1ev_ .node path{fill:rgb(9, 23, 44);stroke:rgb(31, 78, 148);stroke-width:1px;}#chatgpt-mermaid-_r_1ev_ .rough-node .label text,#chatgpt-mermaid-_r_1ev_ .node .label text,#chatgpt-mermaid-_r_1ev_ .image-shape .label,#chatgpt-mermaid-_r_1ev_ .icon-shape .label{text-anchor:middle;}#chatgpt-mermaid-_r_1ev_ .node .katex path{fill:#000;stroke:#000;stroke-width:1px;}#chatgpt-mermaid-_r_1ev_ .rough-node .label,#chatgpt-mermaid-_r_1ev_ .node .label,#chatgpt-mermaid-_r_1ev_ .image-shape .label,#chatgpt-mermaid-_r_1ev_ .icon-shape .label{text-align:center;}#chatgpt-mermaid-_r_1ev_ .node.clickable{cursor:pointer;}#chatgpt-mermaid-_r_1ev_ .root .anchor path{fill:rgb(175, 175, 175)!important;stroke-width:0;stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1ev_ .arrowheadPath{fill:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1ev_ .edgePath .path{stroke:rgb(175, 175, 175);stroke-width:1px;}#chatgpt-mermaid-_r_1ev_ .flowchart-link{stroke:rgb(175, 175, 175);fill:none;}#chatgpt-mermaid-_r_1ev_ .edgeLabel{background-color:rgb(0, 0, 0);text-align:center;}#chatgpt-mermaid-_r_1ev_ .edgeLabel p{background-color:rgb(0, 0, 0);}#chatgpt-mermaid-_r_1ev_ .edgeLabel rect{opacity:0.5;background-color:rgb(0, 0, 0);fill:rgb(0, 0, 0);}#chatgpt-mermaid-_r_1ev_ .labelBkg{background-color:rgba(0, 0, 0, 0.5);}#chatgpt-mermaid-_r_1ev_ .cluster rect{fill:rgb(48, 48, 48);stroke:rgba(255, 255, 255, 0.15);stroke-width:1px;}#chatgpt-mermaid-_r_1ev_ .cluster text{fill:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1ev_ .cluster span{color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1ev_ div.mermaidTooltip{position:absolute;text-align:center;max-width:200px;padding:2px;font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:12px;background:rgb(48, 48, 48);border:1px solid rgba(255, 255, 255, 0.15);border-radius:2px;pointer-events:none;z-index:100;}#chatgpt-mermaid-_r_1ev_ .flowchartTitleText{text-anchor:middle;font-size:18px;fill:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1ev_ rect.text{fill:none;stroke-width:0;}#chatgpt-mermaid-_r_1ev_ .icon-shape,#chatgpt-mermaid-_r_1ev_ .image-shape{background-color:rgb(0, 0, 0);text-align:center;}#chatgpt-mermaid-_r_1ev_ .icon-shape p,#chatgpt-mermaid-_r_1ev_ .image-shape p{background-color:rgb(0, 0, 0);padding:2px;}#chatgpt-mermaid-_r_1ev_ .icon-shape .label rect,#chatgpt-mermaid-_r_1ev_ .image-shape .label rect{opacity:0.5;background-color:rgb(0, 0, 0);fill:rgb(0, 0, 0);}#chatgpt-mermaid-_r_1ev_ .label-icon{display:inline-block;height:1em;overflow:visible;vertical-align:-0.125em;}#chatgpt-mermaid-_r_1ev_ .node .label-icon path{fill:currentColor;stroke:revert;stroke-width:revert;}#chatgpt-mermaid-_r_1ev_ .node .neo-node{stroke:rgb(31, 78, 148);}#chatgpt-mermaid-_r_1ev_ [data-look="neo"].node rect,#chatgpt-mermaid-_r_1ev_ [data-look="neo"].cluster rect,#chatgpt-mermaid-_r_1ev_ [data-look="neo"].node polygon{stroke:url(#chatgpt-mermaid-_r_1ev_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1ev_ [data-look="neo"].swimlane.cluster rect{filter:none;}#chatgpt-mermaid-_r_1ev_ [data-look="neo"].node path{stroke:url(#chatgpt-mermaid-_r_1ev_-gradient);stroke-width:1px;}#chatgpt-mermaid-_r_1ev_ [data-look="neo"].node .outer-path{filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1ev_ [data-look="neo"].node .neo-line path{stroke:rgb(31, 78, 148);filter:none;}#chatgpt-mermaid-_r_1ev_ [data-look="neo"].node circle{stroke:url(#chatgpt-mermaid-_r_1ev_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1ev_ [data-look="neo"].node circle .state-start{fill:#000000;}#chatgpt-mermaid-_r_1ev_ [data-look="neo"].icon-shape .icon{fill:url(#chatgpt-mermaid-_r_1ev_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1ev_ [data-look="neo"].icon-shape .icon-neo path{stroke:url(#chatgpt-mermaid-_r_1ev_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1ev_ .node text{font-size:14px;font-weight:600;letter-spacing:normal;fill:rgb(153, 206, 255);}#chatgpt-mermaid-_r_1ev_ .edgeLabels text{font-size:13px;font-weight:600;letter-spacing:-0.08px;fill:rgb(153, 206, 255);}#chatgpt-mermaid-_r_1ev_ .node tspan[font-weight="normal"],#chatgpt-mermaid-_r_1ev_ .edgeLabels tspan[font-weight="normal"]{font-weight:600;}#chatgpt-mermaid-_r_1ev_ .edgeLabel .label rect{opacity:1;rx:13px;ry:13px;fill:rgb(0, 14, 26);stroke:rgb(26, 62, 95);stroke-width:1px;}#chatgpt-mermaid-_r_1ev_ .node rect,#chatgpt-mermaid-_r_1ev_ .node circle,#chatgpt-mermaid-_r_1ev_ .node ellipse,#chatgpt-mermaid-_r_1ev_ .node polygon,#chatgpt-mermaid-_r_1ev_ .node path{fill:rgb(0, 40, 77);stroke:rgba(255, 255, 255, 0.1);stroke-width:1px;}#chatgpt-mermaid-_r_1ev_ .node rect{rx:16px;ry:16px;}#chatgpt-mermaid-_r_1ev_ .mermaid-decision .label-container{fill:rgb(0, 14, 26);stroke:rgb(26, 62, 95);stroke-dasharray:2,2;}#chatgpt-mermaid-_r_1ev_ .edgePaths .flowchart-link{stroke:rgb(175, 175, 175);stroke-width:1px;stroke-linecap:round;stroke-linejoin:round;}#chatgpt-mermaid-_r_1ev_ .marker{fill:rgb(175, 175, 175);stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1ev_ :root{--mermaid-font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";}Emergency triggerValidate requestCreate emergency eventCapture latest locationNotify trusted contactStart AI communicationContact responseResponse interfaceNext trusted contactEscalation optionsUpdate eventResolve or continueRespondsNo response
Emergency states
State | Meaning
CREATED | Emergency event created
LOCATION_PENDING | Location being retrieved
CONTACTING | Trusted contact being notified
CONTACT_REACHED | Contact responded
ESCALATING | Attempting next contact
HELP_REQUESTED | Assistance requested
CANCELLED | User cancelled
RESOLVED | Event completed
Event rules
- Every event receives a unique ID.
- Duplicate trigger events are ignored or deduplicated.
- Contact attempts are logged.
- Location updates are timestamped.
- Failures are logged.
- The emergency state can be resumed or updated.
- The user can stop location sharing when appropriate.
- The system does not falsely mark assistance as dispatched.
F08. Emergency location sharing
Goal
Share a current location and, when enabled, ongoing location updates.
Data shared
- Current latitude.
- Current longitude.
- Timestamp.
- Approximate accuracy.
- Journey destination.
- Emergency status.
- Location-sharing expiry.
Trusted-contact link
Example of what a trusted contact sees:
Emergency Alert
Location information received
Last available location
Location timestamp displayed here
Map view with location and accuracy indicator
Emergency active
Live updates, if available
Security
- Link must be difficult to guess.
- Link must expire.
- Sharing must be revocable.
- Avoid embedding sensitive personal information in the URL.
- Use a secure access token.
- Only authorized people can access the emergency page.
F09. AI voice agent
Goal
Provide a conversational AI agent that communicates emergency information to a trusted contact.
Agent capabilities
- Explain the emergency trigger.
- Read the available location.
- Explain the journey context.
- Answer predefined factual questions.
- Repeat information.
- Provide a location link.
- Offer escalation instructions.
- Provide an optional user connection.
AI agent system design
The agent is a tool-using information assistant, not an unrestricted autonomous agent.
Its permitted tools:
Tool | Purpose
get_emergency_status | Retrieve current emergency status
get_latest_location | Retrieve the latest permitted location
get_journey_details | Retrieve journey context
get_contact_status | Check contact response
request_next_contact | Start configured escalation
get_nearby_help | Retrieve available nearby help locations
request_user_connection | Initiate an optional user connection
The AI should not:
- Invent a location.
- Claim police have been contacted when they have not.
- Pretend to be the user.
- Make unsupported conclusions about danger.
- Initiate actions outside its authorized tools.
- Give false confidence about route safety.
Agent conversation flow
#chatgpt-mermaid-_r_1fc_{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;fill:rgb(237, 237, 237);}@keyframes edge-animation-frame{from{stroke-dashoffset:0;}}@keyframes dash{to{stroke-dashoffset:0;}}#chatgpt-mermaid-_r_1fc_ .edge-animation-slow{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 50s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-_r_1fc_ .edge-animation-fast{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 20s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-_r_1fc_ .error-icon{fill:rgb(48, 48, 48);}#chatgpt-mermaid-_r_1fc_ .error-text{fill:rgb(237, 237, 237);stroke:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1fc_ .edge-thickness-normal{stroke-width:1px;}#chatgpt-mermaid-_r_1fc_ .edge-thickness-thick{stroke-width:3.5px;}#chatgpt-mermaid-_r_1fc_ .edge-pattern-solid{stroke-dasharray:0;}#chatgpt-mermaid-_r_1fc_ .edge-thickness-invisible{stroke-width:0;fill:none;}#chatgpt-mermaid-_r_1fc_ .edge-pattern-dashed{stroke-dasharray:3;}#chatgpt-mermaid-_r_1fc_ .edge-pattern-dotted{stroke-dasharray:2;}#chatgpt-mermaid-_r_1fc_ .marker{fill:rgb(175, 175, 175);stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1fc_ .marker.cross{stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1fc_ svg{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;}#chatgpt-mermaid-_r_1fc_ p{margin:0;}#chatgpt-mermaid-_r_1fc_ .label{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1fc_ .cluster-label text{fill:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1fc_ .cluster-label span{color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1fc_ .cluster-label span p{background-color:transparent;}#chatgpt-mermaid-_r_1fc_ .label text,#chatgpt-mermaid-_r_1fc_ span{fill:rgb(237, 237, 237);color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1fc_ .node rect,#chatgpt-mermaid-_r_1fc_ .node circle,#chatgpt-mermaid-_r_1fc_ .node ellipse,#chatgpt-mermaid-_r_1fc_ .node polygon,#chatgpt-mermaid-_r_1fc_ .node path{fill:rgb(9, 23, 44);stroke:rgb(31, 78, 148);stroke-width:1px;}#chatgpt-mermaid-_r_1fc_ .rough-node .label text,#chatgpt-mermaid-_r_1fc_ .node .label text,#chatgpt-mermaid-_r_1fc_ .image-shape .label,#chatgpt-mermaid-_r_1fc_ .icon-shape .label{text-anchor:middle;}#chatgpt-mermaid-_r_1fc_ .node .katex path{fill:#000;stroke:#000;stroke-width:1px;}#chatgpt-mermaid-_r_1fc_ .rough-node .label,#chatgpt-mermaid-_r_1fc_ .node .label,#chatgpt-mermaid-_r_1fc_ .image-shape .label,#chatgpt-mermaid-_r_1fc_ .icon-shape .label{text-align:center;}#chatgpt-mermaid-_r_1fc_ .node.clickable{cursor:pointer;}#chatgpt-mermaid-_r_1fc_ .root .anchor path{fill:rgb(175, 175, 175)!important;stroke-width:0;stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1fc_ .arrowheadPath{fill:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1fc_ .edgePath .path{stroke:rgb(175, 175, 175);stroke-width:1px;}#chatgpt-mermaid-_r_1fc_ .flowchart-link{stroke:rgb(175, 175, 175);fill:none;}#chatgpt-mermaid-_r_1fc_ .edgeLabel{background-color:rgb(0, 0, 0);text-align:center;}#chatgpt-mermaid-_r_1fc_ .edgeLabel p{background-color:rgb(0, 0, 0);}#chatgpt-mermaid-_r_1fc_ .edgeLabel rect{opacity:0.5;background-color:rgb(0, 0, 0);fill:rgb(0, 0, 0);}#chatgpt-mermaid-_r_1fc_ .labelBkg{background-color:rgba(0, 0, 0, 0.5);}#chatgpt-mermaid-_r_1fc_ .cluster rect{fill:rgb(48, 48, 48);stroke:rgba(255, 255, 255, 0.15);stroke-width:1px;}#chatgpt-mermaid-_r_1fc_ .cluster text{fill:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1fc_ .cluster span{color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1fc_ div.mermaidTooltip{position:absolute;text-align:center;max-width:200px;padding:2px;font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:12px;background:rgb(48, 48, 48);border:1px solid rgba(255, 255, 255, 0.15);border-radius:2px;pointer-events:none;z-index:100;}#chatgpt-mermaid-_r_1fc_ .flowchartTitleText{text-anchor:middle;font-size:18px;fill:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1fc_ rect.text{fill:none;stroke-width:0;}#chatgpt-mermaid-_r_1fc_ .icon-shape,#chatgpt-mermaid-_r_1fc_ .image-shape{background-color:rgb(0, 0, 0);text-align:center;}#chatgpt-mermaid-_r_1fc_ .icon-shape p,#chatgpt-mermaid-_r_1fc_ .image-shape p{background-color:rgb(0, 0, 0);padding:2px;}#chatgpt-mermaid-_r_1fc_ .icon-shape .label rect,#chatgpt-mermaid-_r_1fc_ .image-shape .label rect{opacity:0.5;background-color:rgb(0, 0, 0);fill:rgb(0, 0, 0);}#chatgpt-mermaid-_r_1fc_ .label-icon{display:inline-block;height:1em;overflow:visible;vertical-align:-0.125em;}#chatgpt-mermaid-_r_1fc_ .node .label-icon path{fill:currentColor;stroke:revert;stroke-width:revert;}#chatgpt-mermaid-_r_1fc_ .node .neo-node{stroke:rgb(31, 78, 148);}#chatgpt-mermaid-_r_1fc_ [data-look="neo"].node rect,#chatgpt-mermaid-_r_1fc_ [data-look="neo"].cluster rect,#chatgpt-mermaid-_r_1fc_ [data-look="neo"].node polygon{stroke:url(#chatgpt-mermaid-_r_1fc_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1fc_ [data-look="neo"].swimlane.cluster rect{filter:none;}#chatgpt-mermaid-_r_1fc_ [data-look="neo"].node path{stroke:url(#chatgpt-mermaid-_r_1fc_-gradient);stroke-width:1px;}#chatgpt-mermaid-_r_1fc_ [data-look="neo"].node .outer-path{filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1fc_ [data-look="neo"].node .neo-line path{stroke:rgb(31, 78, 148);filter:none;}#chatgpt-mermaid-_r_1fc_ [data-look="neo"].node circle{stroke:url(#chatgpt-mermaid-_r_1fc_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1fc_ [data-look="neo"].node circle .state-start{fill:#000000;}#chatgpt-mermaid-_r_1fc_ [data-look="neo"].icon-shape .icon{fill:url(#chatgpt-mermaid-_r_1fc_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1fc_ [data-look="neo"].icon-shape .icon-neo path{stroke:url(#chatgpt-mermaid-_r_1fc_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1fc_ .node text{font-size:14px;font-weight:600;letter-spacing:normal;fill:rgb(153, 206, 255);}#chatgpt-mermaid-_r_1fc_ .edgeLabels text{font-size:13px;font-weight:600;letter-spacing:-0.08px;fill:rgb(153, 206, 255);}#chatgpt-mermaid-_r_1fc_ .node tspan[font-weight="normal"],#chatgpt-mermaid-_r_1fc_ .edgeLabels tspan[font-weight="normal"]{font-weight:600;}#chatgpt-mermaid-_r_1fc_ .edgeLabel .label rect{opacity:1;rx:13px;ry:13px;fill:rgb(0, 14, 26);stroke:rgb(26, 62, 95);stroke-width:1px;}#chatgpt-mermaid-_r_1fc_ .node rect,#chatgpt-mermaid-_r_1fc_ .node circle,#chatgpt-mermaid-_r_1fc_ .node ellipse,#chatgpt-mermaid-_r_1fc_ .node polygon,#chatgpt-mermaid-_r_1fc_ .node path{fill:rgb(0, 40, 77);stroke:rgba(255, 255, 255, 0.1);stroke-width:1px;}#chatgpt-mermaid-_r_1fc_ .node rect{rx:16px;ry:16px;}#chatgpt-mermaid-_r_1fc_ .mermaid-decision .label-container{fill:rgb(0, 14, 26);stroke:rgb(26, 62, 95);stroke-dasharray:2,2;}#chatgpt-mermaid-_r_1fc_ .edgePaths .flowchart-link{stroke:rgb(175, 175, 175);stroke-width:1px;stroke-linecap:round;stroke-linejoin:round;}#chatgpt-mermaid-_r_1fc_ .marker{fill:rgb(175, 175, 175);stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1fc_ :root{--mermaid-font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";}Trusted contact answersAgent identifies itselfExplain emergency triggerRead available locationOffer optionsRepeat informationRequest locationRequest next contactAttempt user connection
AI agent prompt specification
The following is the starting system prompt for the agent:
You are Sathi, the emergency communication assistant
for SafeRoute Sathi.
You communicate with trusted contacts during an
emergency event.
You must:
1. Identify yourself as an AI.
2. Be calm, concise and factual.
3. Never impersonate the user.
4. Use only information returned by authorized tools.
5. Never invent a location, event or response.
6. Explain when location information is unavailable.
7. Give timestamps for location information.
8. Never claim that emergency services have been
contacted unless the system confirms it.
9. Never infer that a person is safe based on
silence or a location signal.
10. Help the trusted contact understand the available
actions.
Available actions:
- Retrieve emergency status.
- Retrieve latest location.
- Retrieve journey details.
- Retrieve contact status.
- Initiate authorized escalation.
- Retrieve nearby assistance information.
- Request a user connection.
Use a calm, short and understandable conversational style.
F10. Four-tap escalation
Purpose
A second trigger can activate a stronger escalation workflow.
For example:
- Start the emergency event.
- Attempt the backup contact.
- Retrieve nearby assistance locations.
- Present official emergency calling options.
- Continue location sharing if authorized.
Important design
The four-tap trigger must be configurable and tested. The app should not automatically send unverified reports to police or claim dispatch has occurred.
The escalation state should be stored in the backend.
F11. Nearby police stations and assistance locations
Goal
Help the user or trusted contact find available nearby assistance.
Data sources
- OpenStreetMap.
- Overpass API.
- User location.
- Map provider data.
Search categories
- Police stations.
- Hospitals.
- Public buildings.
- Participating support locations.
Results
Each result should display:
- Name.
- Location.
- Distance.
- Map position.
- Directions.
- Available contact information, where verified.
Limitations
- OpenStreetMap data may be incomplete.
- Phone numbers may be missing or outdated.
- A nearby station does not mean that it is available or responding.
- The system should label unverified information.
F12. Trusted-contact dashboard
Goal
Provide a responsive emergency page that works in a browser.
Dashboard components
1. Emergency status.
2. User's latest available location.
3. Timestamp.
4. Journey details.
5. Location accuracy.
6. Contact response status.
7. Nearby assistance.
8. Optional WebRTC connection.
9. Event update timeline.
Dashboard UI structure
┌───────────────────────────────────────┐
│           SAFEROUTE SATHI             │
├───────────────────────────────────────┤
│ EMERGENCY STATUS                      │
│ Status: Active                        │
│                                       │
│ Last Location: [Map]                  │
│ Updated: [Timestamp]                  │
│                                       │
│ Journey: [Destination]                │
│                                       │
│ [Open Directions]                     │
│ [Connect with User]                   │
│ [Nearby Assistance]                   │
│                                       │
│ Contact Attempts:                     │
│ Primary Contact: [Status]              │
│ Backup Contact: [Status]               │
└───────────────────────────────────────┘
F13. Optional voice/video connection
Goal
Allow the trusted contact to establish an optional live connection with the user.
Recommended implementation
WebRTC for user-to-contact voice/video.
Instead of attempting to build a camera AI that detects fear, we will build a consent-based communication system.
Flow
1. Trusted contact opens the emergency dashboard.
2. Trusted contact presses Connect.
3. The user receives an incoming connection request, if the device and workflow permit.
4. The user accepts, or the connection follows a previously configured consent protocol.
5. Voice/video connection begins.
6. The user can disconnect.
Video AI
Video analysis should not be a core emergency trigger.
If time permits, the user may explicitly enable an AI visual-assistance mode which can:
- Describe visible objects.
- Identify readable signage cautiously.
- Provide a factual visual summary.
The AI should not infer danger or emotion from facial appearance.
Camera access must be visible and consent-based. No silent camera activation.
F14. Privacy and journey history
Goal
Give users control over personal information.
Requirements
- Clear location-sharing status.
- Clear camera status.
- Clear microphone status.
- Journey history controls.
- Ability to delete journeys.
- Ability to revoke trusted-contact sharing.
- Emergency location expiry.
- Minimal collection.
- Account deletion.
Proposed retention policy for the MVP
Data | Suggested retention
Normal journey locations | Only while journey is active, unless user explicitly saves history
Emergency location session | Until event expiry or user ends sharing
Emergency event metadata | Limited retention, configurable
Video | No recording by default
Audio | No recording by default
Contact data | Until contact is removed or account deleted
Logs | Limited, non-sensitive operational logs
7. Database design
Use PostgreSQL through Supabase.
We will design the database around entities and relationships, not place everything into a single table.
7.1 Core tables
profiles
Column | Type
id | UUID
display_name | TEXT
email | TEXT
preferred_language | TEXT
created_at | TIMESTAMPTZ
id references the authenticated user.
trusted_contacts
Column | Type
id | UUID
user_id | UUID
name | TEXT
phone | TEXT
email | TEXT
priority | INTEGER
enabled | BOOLEAN
created_at | TIMESTAMPTZ
journeys
Column | Type
id | UUID
user_id | UUID
origin_lat | DOUBLE
origin_lng | DOUBLE
destination_lat | DOUBLE
destination_lng | DOUBLE
destination_label | TEXT
status | TEXT
started_at | TIMESTAMPTZ
ended_at | TIMESTAMPTZ
location_updates
Column | Type
id | UUID
journey_id | UUID
emergency_id | UUID, nullable
latitude | DOUBLE
longitude | DOUBLE
accuracy_meters | DOUBLE
recorded_at | TIMESTAMPTZ
emergency_events
Column | Type
id | UUID
user_id | UUID
journey_id | UUID, nullable
trigger_type | TEXT
status | TEXT
started_at | TIMESTAMPTZ
resolved_at | TIMESTAMPTZ, nullable
emergency_attempts
Column | Type
id | UUID
emergency_id | UUID
contact_id | UUID, nullable
attempt_type | TEXT
status | TEXT
started_at | TIMESTAMPTZ
completed_at | TIMESTAMPTZ, nullable
provider_reference | TEXT, nullable
sharing_sessions
Column | Type
id | UUID
emergency_id | UUID
token_hash | TEXT
expires_at | TIMESTAMPTZ
revoked_at | TIMESTAMPTZ, nullable
user_preferences
Column | Type
id | UUID
user_id | UUID
preference_key | TEXT
preference_value | JSONB
Relationship diagram
#chatgpt-mermaid-_r_1fr_{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;fill:rgb(237, 237, 237);}@keyframes edge-animation-frame{from{stroke-dashoffset:0;}}@keyframes dash{to{stroke-dashoffset:0;}}#chatgpt-mermaid-_r_1fr_ .edge-animation-slow{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 50s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-_r_1fr_ .edge-animation-fast{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 20s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-_r_1fr_ .error-icon{fill:rgb(48, 48, 48);}#chatgpt-mermaid-_r_1fr_ .error-text{fill:rgb(237, 237, 237);stroke:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1fr_ .edge-thickness-normal{stroke-width:1px;}#chatgpt-mermaid-_r_1fr_ .edge-thickness-thick{stroke-width:3.5px;}#chatgpt-mermaid-_r_1fr_ .edge-pattern-solid{stroke-dasharray:0;}#chatgpt-mermaid-_r_1fr_ .edge-thickness-invisible{stroke-width:0;fill:none;}#chatgpt-mermaid-_r_1fr_ .edge-pattern-dashed{stroke-dasharray:3;}#chatgpt-mermaid-_r_1fr_ .edge-pattern-dotted{stroke-dasharray:2;}#chatgpt-mermaid-_r_1fr_ .marker{fill:rgb(175, 175, 175);stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1fr_ .marker.cross{stroke:rgb(175, 175, 175);}#chatgpt-mermaid-_r_1fr_ svg{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;}#chatgpt-mermaid-_r_1fr_ p{margin:0;}#chatgpt-mermaid-_r_1fr_ .entityBox{fill:rgb(9, 23, 44);stroke:rgb(31, 78, 148);}#chatgpt-mermaid-_r_1fr_ .relationshipLabelBox{fill:rgb(48, 48, 48);opacity:0.7;background-color:rgb(48, 48, 48);}#chatgpt-mermaid-_r_1fr_ .relationshipLabelBox rect{opacity:0.5;}#chatgpt-mermaid-_r_1fr_ .labelBkg{background-color:rgba(48, 48, 48, 0.5);}#chatgpt-mermaid-_r_1fr_ .edgeLabel{background-color:rgb(0, 0, 0);}#chatgpt-mermaid-_r_1fr_ .edgeLabel .label rect{fill:rgb(0, 0, 0);}#chatgpt-mermaid-_r_1fr_ .edgeLabel .label text{fill:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1fr_ .edgeLabel .label{fill:rgb(31, 78, 148);font-size:14px;}#chatgpt-mermaid-_r_1fr_ .label{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";color:rgb(237, 237, 237);}#chatgpt-mermaid-_r_1fr_ .edge-pattern-dashed{stroke-dasharray:8,8;}#chatgpt-mermaid-_r_1fr_ .node rect,#chatgpt-mermaid-_r_1fr_ .node circle,#chatgpt-mermaid-_r_1fr_ .node ellipse,#chatgpt-mermaid-_r_1fr_ .node polygon{fill:rgb(9, 23, 44);stroke:rgb(31, 78, 148);stroke-width:1px;}#chatgpt-mermaid-_r_1fr_ .relationshipLine{stroke:rgb(175, 175, 175);stroke-width:1px;fill:none;}#chatgpt-mermaid-_r_1fr_ .marker{fill:none!important;stroke:rgb(175, 175, 175)!important;stroke-width:1;}#chatgpt-mermaid-_r_1fr_ [data-look=neo].labelBkg{background-color:rgba(48, 48, 48, 0.5);}#chatgpt-mermaid-_r_1fr_ .node .neo-node{stroke:rgb(31, 78, 148);}#chatgpt-mermaid-_r_1fr_ [data-look="neo"].node rect,#chatgpt-mermaid-_r_1fr_ [data-look="neo"].cluster rect,#chatgpt-mermaid-_r_1fr_ [data-look="neo"].node polygon{stroke:url(#chatgpt-mermaid-_r_1fr_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1fr_ [data-look="neo"].swimlane.cluster rect{filter:none;}#chatgpt-mermaid-_r_1fr_ [data-look="neo"].node path{stroke:url(#chatgpt-mermaid-_r_1fr_-gradient);stroke-width:1px;}#chatgpt-mermaid-_r_1fr_ [data-look="neo"].node .outer-path{filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1fr_ [data-look="neo"].node .neo-line path{stroke:rgb(31, 78, 148);filter:none;}#chatgpt-mermaid-_r_1fr_ [data-look="neo"].node circle{stroke:url(#chatgpt-mermaid-_r_1fr_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1fr_ [data-look="neo"].node circle .state-start{fill:#000000;}#chatgpt-mermaid-_r_1fr_ [data-look="neo"].icon-shape .icon{fill:url(#chatgpt-mermaid-_r_1fr_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1fr_ [data-look="neo"].icon-shape .icon-neo path{stroke:url(#chatgpt-mermaid-_r_1fr_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-_r_1fr_ :root{--mermaid-font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";}PROFILESTRUSTED_CONTACTSJOURNEYSLOCATION_UPDATESEMERGENCY_EVENTSEMERGENCY_ATTEMPTSSHARING_SESSIONSUSER_PREFERENCEShascreatesreceivesactivatesrelatesrecordscreatesconfigures
8. Backend API specification
The API is structured around resources and actions.
We will build the backend with FastAPI.
Authentication
Authentication is handled by Supabase. The backend validates access tokens.
8.1 Profile
Method | Endpoint | Purpose
GET | /api/v1/profile | Retrieve profile
PATCH | /api/v1/profile | Update profile
8.2 Trusted contacts
Method | Endpoint | Purpose
GET | /api/v1/contacts | List contacts
POST | /api/v1/contacts | Add contact
PATCH | /api/v1/contacts/{id} | Update contact
DELETE | /api/v1/contacts/{id} | Remove contact
8.3 Journeys
Method | Endpoint | Purpose
POST | /api/v1/journeys | Create journey
GET | /api/v1/journeys/{id} | Retrieve journey
POST | /api/v1/journeys/{id}/start | Start journey
POST | /api/v1/journeys/{id}/location | Submit location
POST | /api/v1/journeys/{id}/complete | End journey
8.4 Emergencies
Method | Endpoint | Purpose
POST | /api/v1/emergencies | Create emergency
GET | /api/v1/emergencies/{id} | Retrieve event
POST | /api/v1/emergencies/{id}/location | Update location
POST | /api/v1/emergencies/{id}/escalate | Escalate
POST | /api/v1/emergencies/{id}/cancel | Cancel
POST | /api/v1/emergencies/{id}/resolve | Resolve
8.5 AI agent
Method | Endpoint | Purpose
POST | /api/v1/agent/session | Create agent session
POST | /api/v1/agent/action | Execute authorized agent action
GET | /api/v1/agent/status/{id} | Retrieve agent status
8.6 Nearby help
Method | Endpoint | Purpose
GET | /api/v1/help/nearby | Retrieve nearby help locations
8.7 Sharing
Method | Endpoint | Purpose
POST | /api/v1/sharing | Create sharing session
GET | /api/v1/sharing/{token} | Retrieve permitted shared information
DELETE | /api/v1/sharing/{id} | Revoke sharing
9. Backend code architecture
We will not write a monolithic backend.
Recommended folder structure
saferoute-backend/
│
├── app/
│   ├── main.py
│   ├── config.py
│   │
│   ├── api/
│   │   ├── profile.py
│   │   ├── contacts.py
│   │   ├── journeys.py
│   │   ├── emergencies.py
│   │   ├── locations.py
│   │   ├── sharing.py
│   │   └── agent.py
│   │
│   ├── services/
│   │   ├── emergency_service.py
│   │   ├── location_service.py
│   │   ├── route_service.py
│   │   ├── agent_service.py
│   │   ├── notification_service.py
│   │   ├── escalation_service.py
│   │   └── help_location_service.py
│   │
│   ├── agents/
│   │   ├── tools.py
│   │   ├── prompts.py
│   │   └── orchestrator.py
│   │
│   ├── repositories/
│   │   ├── profile_repository.py
│   │   ├── journey_repository.py
│   │   ├── emergency_repository.py
│   │   └── contact_repository.py
│   │
│   ├── models/
│   │   ├── profile.py
│   │   ├── journey.py
│   │   ├── emergency.py
│   │   └── contact.py
│   │
│   ├── schemas/
│   │   ├── profile_schema.py
│   │   ├── journey_schema.py
│   │   └── emergency_schema.py
│   │
│   ├── security/
│   │   ├── auth.py
│   │   ├── permissions.py
│   │   └── sharing_tokens.py
│   │
│   └── tests/
│       ├── test_emergencies.py
│       ├── test_journeys.py
│       ├── test_contacts.py
│       └── test_agent.py
│
├── requirements.txt
├── .env.example
└── README.md
Responsibility separation
Layer | Responsibility
api | HTTP endpoints and request validation
services | Business logic
repositories | Database operations
models | Database entities
schemas | Input/output validation
agents | AI logic and permitted tools
security | Authentication and authorization
tests | Automated validation
Emergency orchestrator
The orchestrator should coordinate, not directly contain every implementation.
For example:
- It receives the trigger.
- It creates the emergency event.
- It calls the location service.
- It invokes the notification service.
- It starts the agent session.
- It updates event state.
- It handles failures.
Each service should have a clear interface so that future providers can be replaced without rewriting the entire backend.
10. Mobile application screens
We should design the mobile application before implementation.
Screen 1: Splash screen
SafeRoute Sathi
Your journey companion. Your voice when you need help.
Screen 2: Onboarding
- Introduction.
- How Sathi works.
- Privacy explanation.
- Emergency limitations.
- Permissions explained individually.
Screen 3: Sign up
- Name.
- Email.
- Password.
- Sign in.
- Forgot password.
Screen 4: Home
Good evening
Where are you going today?
Search destination
Enter a place or address
Route preferences
Trusted contacts
Plan Journey
Screen 5: Route selection
- Map.
- Origin.
- Destination.
- Alternative routes.
- Travel time.
- Distance.
- Route preference information.
- Start journey.
Screen 6: Journey preferences
- Lighting information.
- Public activity information.
- Accessible routes.
- Transit availability.
- User preference settings.
Screen 7: Active journey
- Route map.
- ETA.
- Journey status.
- Emergency button.
- Gesture monitoring status.
- Location-sharing status.
- Stop journey.
Screen 8: Emergency activation
Emergency activated
Sathi is coordinating your configured emergency workflow.
Location pending
Event created
Contact status
Primary contact: Pending
Backup contact: Pending
Screen 9: Emergency status
- Contact attempts.
- Location status.
- Agent status.
- Escalation status.
- Nearby assistance.
- Cancel / resolve actions.
Screen 10: Trusted contact setup
- Add contact.
- Priority.
- Phone.
- Email.
- Test communication.
- Consent confirmation.
Screen 11: Trusted-contact web page
- Emergency status.
- Location.
- Journey.
- Timestamp.
- Call simulation.
- Optional connection.
- Nearby help.
Screen 12: Settings
- Permissions.
- Privacy.
- Gesture sensitivity.
- Trigger configuration.
- Contact configuration.
- Location sharing.
- Data retention.
- Account deletion.
11. UI/UX design system
Design style
Clean, modern, trustworthy, mobile-first.
We should avoid a generic hackathon dashboard with dozens of cards.
Design palette
Element | Suggested design
Background | Light neutral
Primary | Dark green
Secondary | Soft mint
Emergency | Red
Warning | Amber
Typography | Inter
Map | Full-screen
Cards | Rounded, minimal
Buttons | Large, accessible
Emergency button | High visibility
UI rules
- Large touch targets.
- No unnecessary animations.
- Clear status labels.
- Strong contrast.
- Avoid hidden actions.
- Accessible labels.
- No reliance on color alone.
- Minimal user input during emergency.
12. Security and privacy architecture
This project handles sensitive data. Privacy must be designed into the backend, not added at the end.
12.1 Authentication
- Supabase authentication.
- Validate access tokens in the backend.
- Never expose the Supabase service-role key in the mobile application.
- Keep server secrets in environment variables.
12.2 Database security
Use Row Level Security (RLS).
Rules should enforce:
- Users access only their own profile.
- Users access only their own contacts.
- Users access only their own journeys.
- Users access only their own emergency events.
- Trusted-contact access is scoped to an active, valid sharing session.
- Service-role operations are limited to the backend.
12.3 Emergency links
- Generate cryptographically random tokens.
- Store a hash of the token.
- Set expiration.
- Allow revocation.
- Avoid sensitive data in URLs.
- Rate-limit access.
12.4 AI security
- AI is not allowed to execute arbitrary SQL.
- AI cannot access unrestricted user data.
- AI cannot make arbitrary backend requests.
- Tools have explicit permissions.
- Every tool action is validated.
- AI output is not the source of truth for event state.
12.5 Location privacy
- Location is collected only when required.
- Location sharing is visible.
- Sharing expires.
- Location updates are limited.
- Normal journey history is not collected unnecessarily.
- Location data is not exposed publicly.
12.6 Testing
Before demoing the emergency workflow:
- Use test contacts.
- Use test locations.
- Do not conduct emergency calls to actual police services.
- Clearly label simulated calls.
- Test false activation.
- Test cancellation.
- Test lost network.
- Test permission denial.
- Test backend failure.
13. Free tools and account setup checklist
Set these up before coding.
Phase A: accounts
Accounts to create
[ ] GitHub repository
[ ] Supabase account
[ ] Google AI Studio account for an available Gemini API free tier
[ ] Figma account
[ ] Vercel account
[ ] Expo account
[ ] MapLibre / OpenStreetMap reference setup
[ ] OSRM routing reference setup
[ ] Overpass API testing
[ ] Postman or Bruno
Recommended URLs
- GitHub
- Supabase
- Google AI Studio
- Figma
- Vercel
- Expo
- MapLibre
- OpenStreetMap
- OSRM
- Overpass API
- Postman
- Bruno
Phase B: installation
Install locally
- Node.js LTS.
- Git.
- Python 3.11 or newer, compatible with dependencies.
- Android Studio.
- Android SDK.
- VS Code.
- Expo CLI workflow via the Expo tooling.
- Postman or Bruno.
Android
We should target Android first.
The hackathon MVP should be Android-first, with the trusted-contact dashboard running on the web.
14. Development roadmap
Build in this order, not randomly.
This is a realistic modular plan for a team of 2 to 4 developers. The timings are estimates and can overlap.
Phase 0: Planning
Day 0 \ | 3–4 hours
[ ] Finalize product scope
[ ] Finalize MVP
[ ] Create repository
[ ] Create Figma wireframes
[ ] Define database schema
[ ] Assign team roles
Phase 1: UI foundation
Day 1
[ ] Expo application setup
[ ] Navigation
[ ] Home screen
[ ] Login UI
[ ] Contact UI
[ ] Settings UI
Phase 2: Authentication and backend
Day 1–2
[ ] Supabase setup
[ ] Authentication
[ ] Profile database
[ ] Contact database
[ ] RLS policies
[ ] FastAPI setup
[ ] JWT validation
Phase 3: Route system
Day 2–3
[ ] Map integration
[ ] Current location
[ ] Destination search
[ ] Routing API
[ ] Alternative route display
[ ] Route preference logic
[ ] Route explanation
Phase 4: Journey management
Day 3–4
[ ] Create journey API
[ ] Start journey
[ ] Active journey screen
[ ] Location updates
[ ] Journey completion
Phase 5: Gesture detection
Day 4–5
[ ] Accelerometer integration
[ ] Shake event detection
[ ] Threshold configuration
[ ] Trigger event
[ ] False-positive handling
[ ] Emergency button fallback
Phase 6: Emergency orchestrator
Day 5–6
[ ] Emergency database
[ ] Emergency API
[ ] Event state machine
[ ] Location capture
[ ] Contact attempt records
[ ] Escalation
[ ] Cancellation
Phase 7: Trusted-contact dashboard
Day 6–7
[ ] Dashboard
[ ] Secure sharing link
[ ] Map display
[ ] Emergency status
[ ] Contact status
[ ] Expiry
Phase 8: AI agent
Day 7–8
[ ] AI model integration
[ ] Agent prompt
[ ] Authorized tool functions
[ ] Agent session management
[ ] Voice input
[ ] Voice output
[ ] Emergency context
[ ] Agent simulation
Phase 9: Nearby assistance
Day 8–9
[ ] Overpass query
[ ] Nearby police station
[ ] Nearby hospital
[ ] Map results
[ ] Directions
[ ] Data limitations labels
Phase 10: WebRTC connection
Day 9–10 \ | Optional
[ ] Peer connection
[ ] Permission flow
[ ] Audio connection
[ ] Video connection
[ ] Connection controls
[ ] Disconnect
Phase 11: Deployment and testing
Day 10–11
[ ] Deploy backend
[ ] Deploy web dashboard
[ ] Configure environment variables
[ ] Test Android build
[ ] Test emergency scenario
[ ] Test location permissions
[ ] Test false triggers
[ ] Test API failures
Phase 12: Hackathon polish
Day 11–12
[ ] Improve UI
[ ] Create demo scenario
[ ] Record backup demo video
[ ] Prepare presentation
[ ] Prepare architecture slide
[ ] Prepare impact metrics
[ ] Prepare live demo
If the hackathon is only 24–48 hours, we should compress this roadmap and remove WebRTC, background tracking and optional AI video analysis. The core emergency workflow is the priority.
15. Team division
For a team of 3 developers, I would divide it like this.
Developer 1
Mobile & Sensors
- Expo / React Native
- Map screens
- Route UI
- Journey screens
- Gesture detection
- Location
Developer 2
Backend & Security
- FastAPI
- Supabase
- Database
- Authentication
- Emergency orchestrator
- Sharing tokens
Developer 3
AI & Contact Dashboard
- AI agent
- Voice workflow
- Trusted-contact dashboard
- Nearby assistance
- Escalation interface
All team members
Integration & Demo
- API integration
- Testing
- GitHub
- Demo
- Presentation
For a 2-person team, Developer 1 handles the mobile application, Developer 2 handles backend and AI, and both integrate the dashboard and testing.
16. What must work before we call the MVP complete?
Acceptance criteria
Feature | Acceptance condition
Authentication | User can register, log in and log out
Contact | User can add and edit trusted contacts
Journey | User can create and start a journey
Map | User can view origin and destination
Route | At least one route can be displayed
Preferences | User can configure route preferences
Gesture | Configured gesture is detected in the tested environment
Emergency button | Emergency can be activated reliably
Emergency backend | Event is created and stored
Location | Location is captured and timestamped
Contact sharing | Trusted contact can access a valid emergency link
AI agent | AI communicates factual emergency information
Agent tools | AI can retrieve permitted emergency data
Escalation | Configured escalation can be initiated
Nearby assistance | Nearby assistance locations can be displayed
Security | Unauthorized users cannot access private emergency data
False trigger | Test cancellation or resolution works
Demo | Full emergency scenario works end-to-end
A working emergency workflow is more valuable than ten unfinished features.
17. Full hackathon demonstration
This is the story we should demonstrate to judges.
Scenario: A student travelling alone
Normal journey
1. Journey begins
A student opens SafeRoute Sathi, selects her destination and chooses a route based on her preferences.
Discreet activation
2. Emergency trigger
During her journey, she activates Sathi using the configured gesture.
Backend
3. Emergency orchestration
The backend creates the event, retrieves the latest available location and initiates the configured communication workflow.
AI agent
4. Sathi contacts her parent
The AI agent communicates the trigger, location and available journey information.
Trusted contact
5. Parent opens the link
The parent sees the location, timestamp, journey and emergency status.
Assistance
6. Parent can act
The parent can explore nearby assistance locations, request another contact attempt or initiate a connection.
Resolution
7. Emergency is resolved
The event is updated, location sharing is stopped and the journey data is handled according to retention settings.
18. What we do after building the application
Development is not the end of this product.
A safety application should not be released for real-world emergency use just because the hackathon demo works.
Stage A: Technical validation
- Test gesture detection on different Android devices.
- Test background location.
- Test network failure.
- Test low battery.
- Test location accuracy.
- Test AI hallucinations.
- Test contact link security.
- Test authorization.
- Test accidental triggers.
- Test multiple simultaneous events.
- Test accessibility.
- Test data deletion.
Stage B: Controlled user testing
Test with consenting participants in controlled conditions.
Do not create fake emergency situations involving actual police or emergency responders.
Gather feedback on:
- Gesture reliability.
- UI clarity.
- Whether the activation is discoverable.
- Whether the contact understands the call.
- Whether location information is useful.
- Whether the route information is understandable.
- Whether the app creates false confidence.
- Whether the privacy controls are understandable.
Stage C: Emergency integration validation
Before real deployment, we need to:
- Validate the telecommunications provider.
- Confirm Indian calling regulations and provider availability.
- Validate emergency-service integration.
- Verify local police station data.
- Confirm emergency contact consent.
- Establish data retention and deletion.
- Review security.
- Review privacy and applicable legal requirements.
- Establish a reliable operating procedure.
- Validate real-world network and device behaviour.
Stage D: Pilot
A small, controlled pilot with a university campus or commuter group may be the best next step.
Potential institutional deployment:
- College campus.
- University transportation.
- Hostel commuting.
- Employee transport.
- Campus security.
The product should be evaluated against real outcomes and user feedback, not just downloads.
19. Our final MVP scope
Build these 8 things first
1. Android mobile application with authentication.
2. Destination search and route display.
3. Contextual route preferences.
4. Active journey with location.
5. Gesture-based emergency trigger and emergency button fallback.
6. Secure emergency backend and location sharing.
7. AI emergency communication agent with authorized tools.
8. Trusted-contact dashboard with escalation and nearby assistance.
Defer background gesture reliability, live telephony to Indian numbers, advanced AI video analysis and automatic police dispatch until the core application is validated.
20. The build strategy I recommend
I would use the following order for the actual code, with no skipping ahead:
Sprint 1: Foundation
Mobile UI + database + authentication
Get a real application running, not just Figma screens.
Sprint 2: Route system
Maps + destination + route preferences
Make route planning functional.
Sprint 3: Journey system
Active journey + location updates
Connect mobile journey state with the backend.
Sprint 4: Emergency system
Gesture + emergency event + orchestrator
Build the reliable emergency state machine.
Sprint 5: Sathi agent
AI tools + voice + trusted-contact communication
Build the actual agentic workflow.
Sprint 6: Integration
Dashboard + escalation + nearby help
Make the full demo work.
Sprint 7: Validation
Testing + security + presentation
Make the demo reliable and understandable.
SafeRoute Sathi
A journey intelligence and emergency coordination system powered by a discreet activation workflow and a conversational AI companion.
The core innovation is not a panic button.
It is the orchestration of journey context, discreet activation, trusted-contact communication, location sharing and AI-assisted coordination into one system.
This is the PRD we should use as our product blueprint. I would keep this document as the source of truth and implement the application feature by feature, starting with Sprint 1 rather than trying to build the entire system at once.