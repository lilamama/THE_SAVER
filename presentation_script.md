# SAVER: Presentation Script (5 Minutes)

**Important Timing Note:** This script is designed for exactly 5 minutes (300 seconds). Each speaker has roughly 130-140 words, which translates to exactly 1 minute of speaking at a normal, clear pace (about 130 words per minute). Practice with a stopwatch to ensure you don't exceed the limit!

---

## Speaker 1: Introduction & Problem Statement (1 Minute)
**(Slide 1: Title Screen)**
"Good [morning/afternoon] everyone. Welcome to our FutureTech 2026 presentation. We are proud to introduce SAVER: The Smart Ambulance and Vehicle Emergency Response System. 

**(Slide 2: Problem Statement)**
Every second counts in an emergency. The universal standard for survival is the critical eight-minute Golden Hour rule. However, we're currently facing a massive bottleneck. Ambulances frequently remain structurally trapped at signalized intersections and in congested urban gridlocks.

**(Slide 3: Inefficient Dispatch System)**
Our current dispatch systems are highly reactive, relying heavily on manual and verbal communication chains. This creates a severe operational bottleneck. Emergency vehicles are left stranded behind uncoordinated traffic lights, and these delays are quite literally costing critical lives. We realized that static traffic barriers are the enemy of emergency response, and we set out to solve this."

---

## Speaker 2: Objectives & Existing Solutions (1 Minute)
**(Slide 4: Objectives)**
"To tackle this, we established three core objectives. First, to drastically reduce delays and secure that 8-minute golden hour. Second, to align with SDG 11 for Smart Cities by building software-driven emergency corridors—meaning zero expensive physical hardware. And third, to foster partnerships by connecting MERS 999, hospitals, and traffic data via cloud integration.

**(Slide 5: Existing Solutions)**
You might ask, why do current solutions fail? Well, hardware triggers like RFID sensors are simply too expensive to install at every junction. Consumer GPS apps are designed for civilian cars and cannot control city traffic lights. Existing voice transcription doesn't sync with vehicle navigation. And physical emergency lanes are often misused or blocked by heavy vehicles. Our system bypasses all these physical limitations through a purely software-driven approach."

---

## Speaker 3: Our Solution & Technical Stack (1 Minute)
**(Slide 6: Our Solution)**
"So, how does SAVER work? Our solution is built on three pillars. First, AI Call Ingestion. We use real-time automatic speech recognition to convert 999 calls to text, while NLP automatically extracts patient conditions and locations. Second, Route Optimization. We fetch paths via OSRM and overlay Google traffic data to dynamically select the optimal route. Finally, Traffic Sync. Our system tracks ambulance GPS to flush traffic lights green *before* the ambulance arrives.

**(Slide 7: Technical Stack)**
Technically, this is built natively in HTML, CSS, and JavaScript using an Event-Driven Single Page Application architecture. We apply shortest-path algorithms alongside Floating Car Data for accurate ETAs. Meanwhile, our Geographic Intersection Algorithm tracks GPS progress to trigger a precise 'Pre-Green' window at upcoming traffic lights."

---

## Speaker 4: Architecture & Benefits (1 Minute)
**(Slide 8: System Architecture)**
"Looking at our System Architecture, you can see the three phases in action. Phase 1 handles voice recognition and information analysis, which a dispatcher reviews before assigning a hospital. Phase 2 takes over with the central server calculating the fastest dynamic route and monitoring live GPS tracking. Phase 3 executes the traffic control, sending network signals based on ambulance proximity to smart traffic lights, pre-clearing the intersections.

**(Slide 9: Project Benefits)**
The project benefits are immense. We maximize survival rates by drastically reducing mortality through hitting that 8-minute standard. We offer zero hardware CAPEX—our cloud-native approach eliminates the need for expensive physical RFID traffic sensors. Finally, we improve civilian road safety. Standardized early warnings allow public drivers to yield smoothly, shifting emergency dispatch to a proactive Smart City ecosystem."

---

## Speaker 5: Challenges, Future & Conclusion (1 Minute)
**(Slide 10: Challenges We Faced)**
"Of course, we faced significant challenges. For ASR accuracy, we had to train our system to handle Manglish and mispronounced local road names. We engineered robust fallback logic for API limits when commercial maps fail, and tackled GPS latency to synchronize simulated vehicle movement with real-time traffic light logic.

**(Slide 11: Future Improvements)**
Looking ahead, we plan to integrate an IoT 'Smart Blue Light' to connect physical sirens directly to the cloud. We're exploring V2X Vehicle Alerts to broadcast proximity warnings straight to civilian car dashboards, and we aim to implement Predictive ML algorithms using historical big-data to bypass gridlocks pre-emptively.

**(Slide 12: Thank You)**
In conclusion, SAVER isn't just an app; it's a lifeline. Let’s build something that benefits society. Thank you."
