# -*- coding: utf-8 -*-
"""Site content that is NOT edited from the admin page (blog posts, FAQ, districts).
Products live in _src/products.json and shop settings in _src/config.json —
edit them on the site's /admin.html page (or by hand), then the GitHub Action (or `python3 _src/build.py`) rebuilds every page."""
import json, os
_D = os.path.dirname(os.path.abspath(__file__))
CONFIG = json.load(open(os.path.join(_D, "config.json"), encoding="utf-8"))
PRODUCTS = json.load(open(os.path.join(_D, "products.json"), encoding="utf-8"))
for _p in PRODUCTS:
    _p["variants"] = [tuple(v) for v in _p.get("variants", [])]
    _p["specs"] = [tuple(v) for v in _p.get("specs", [])]
    _p["faq"] = [tuple(v) for v in _p.get("faq", [])]

DISTRICTS = ["Bagerhat","Bandarban","Barguna","Barishal","Bhola","Bogura","Brahmanbaria","Chandpur","Chapai Nawabganj","Chattogram","Chuadanga","Cox's Bazar","Cumilla","Dhaka","Dinajpur","Faridpur","Feni","Gaibandha","Gazipur","Gopalganj","Habiganj","Jamalpur","Jashore","Jhalokati","Jhenaidah","Joypurhat","Khagrachhari","Khulna","Kishoreganj","Kurigram","Kushtia","Lakshmipur","Lalmonirhat","Madaripur","Magura","Manikganj","Meherpur","Moulvibazar","Munshiganj","Mymensingh","Naogaon","Narail","Narayanganj","Narsingdi","Natore","Netrokona","Nilphamari","Noakhali","Pabna","Panchagarh","Patuakhali","Pirojpur","Rajbari","Rajshahi","Rangamati","Rangpur","Satkhira","Shariatpur","Sherpur","Sirajganj","Sunamganj","Sylhet","Tangail","Thakurgaon"]

COLORS = {"Pink": "#ff7aa8", "Yellow": "#ffd23f", "Mint": "#7fe0c3", "Black": "#26262a", "White": "#f4f4f2", "Lilac": "#b9a3ff", "Sky": "#7cc4ff"}

# stock: a number (in stock), 0 (sold out), "pre" (pre-order), "svc" (service / quote)

POSTS = [
  dict(id="16-channel-ir-sensor-array-arduino", title="How a 16-Channel IR Sensor Array Works (with Arduino Code)",
       desc="How TCRT5000L sensors and a CD74HC4067 multiplexer let one Arduino read 16 line sensors — with wiring, code and line-position maths.",
       kicker="Xeno Minds · Tutorial", date="2026-12-07", art="array", brand="xeno", related=["lfr-16ch-ir-array","hw-178-mux","arduino-nano"],
       body="""
<p>A line-follower robot is only as good as its eyes. Most beginner robots use 5 or 8 sensors; our <a href="../products/lfr-16ch-ir-array.html">XenoMinds 16-CH array v8</a> uses <b>16</b>, swept back in a wing shape. Here is how it works and how to read it.</p>
<h2>1. One sensor: the TCRT5000L</h2>
<p>Each TCRT5000L has an infrared LED and a phototransistor looking at the floor. White surfaces reflect a lot of IR, black tape reflects very little. With a 10 kΩ pull-up resistor on the phototransistor, the output voltage is <b>low over white</b> and <b>high over black</b>.</p>
<h2>2. Sixteen sensors, one analog pin</h2>
<p>An Arduino Uno has only 6 analog inputs, so the array uses a <b>CD74HC4067</b> 16-channel multiplexer (on the HW-178 module). Four digital pins (S0–S3) choose a channel in binary; the chosen sensor appears on the <code>SIG</code> pin.</p>
<h2>3. Wiring</h2>
<ul><li>VCC → 5V, GND → GND, EN → GND</li><li>SIG → A0</li><li>S0 → D4, S1 → D5, S2 → D6, S3 → D7</li></ul>
<p>Using an ESP32? Its ADC is 3.3 V, so power the array from 3.3 V or divide SIG down.</p>
<h2>4. Reading all 16 channels</h2>
<pre><code>const int SEL[4] = {4, 5, 6, 7};
const int SIG = A0;
int raw[16];

int readChannel(int ch) {
  for (int b = 0; b &lt; 4; b++) digitalWrite(SEL[b], (ch &gt;&gt; b) &amp; 1);
  delayMicroseconds(5);            // let the mux settle
  return analogRead(SIG);
}

void setup() {
  for (int b = 0; b &lt; 4; b++) pinMode(SEL[b], OUTPUT);
  Serial.begin(115200);
}

void loop() {
  long sum = 0, weighted = 0;
  for (int i = 0; i &lt; 16; i++) {
    raw[i] = readChannel(i);          // high = black line
    sum += raw[i];
    weighted += (long)raw[i] * i * 1000;
  }
  long position = sum ? weighted / sum : 7500;  // 0 … 15000, centre = 7500
  int error = position - 7500;                  // feed this into your PID
  Serial.println(error);
}</code></pre>
<h2>5. Why 16 sensors help</h2>
<p>On the v8 board the sensors sit in a wing shape, so use each sensor's real x-position (in mm) instead of 0…15 for the most accurate line position. The weighted average turns 16 readings into one smooth position number. More sensors means finer steps between positions, so your PID controller reacts to small drifts before they become big swings — and the wide bar still sees the line on sharp turns.</p>
<h2>6. Calibrate first</h2>
<p>Lighting and surfaces change. Before a run, sweep the bar over the line, store each sensor's minimum and maximum, and map raw readings to 0–1000. Your robot will behave the same on every track.</p>
<p>Want the board? <a href="../products/lfr-16ch-ir-array.html">Pre-order the XenoMinds 16-CH array v8</a> — and take our whole robot apart in the interactive 3D exploded view.</p>"""),
  dict(id="esp32-vs-arduino-nano", title="ESP32 vs Arduino Nano: Which Should a Beginner Buy?",
       desc="An honest comparison of ESP32 and Arduino Nano for robotics beginners in Bangladesh — speed, pins, voltage, Wi-Fi and price.",
       kicker="Xeno Minds · Guide", date="2026-12-07", art="esp32", brand="xeno", related=["esp32-devkit","arduino-nano"],
       body="""
<p>Both boards are cheap, popular and well supported. The right one depends on your project.</p>
<h2>Choose an Arduino Nano if…</h2>
<ul><li>you're building your first line follower or obstacle robot;</li><li>your sensors and modules are 5 V;</li><li>you want the simplest possible setup with tons of beginner tutorials.</li></ul>
<h2>Choose an ESP32 if…</h2>
<ul><li>you want Wi-Fi or Bluetooth — phone control, web dashboards, IoT;</li><li>you need more speed and memory (camera streaming, many sensors, fast control loops);</li><li>you're comfortable handling 3.3 V logic.</li></ul>
<h2>The 3.3 V gotcha</h2>
<p>ESP32 pins are 3.3 V and are not 5 V tolerant. Sensors like the HC-SR04 output 5 V, so use a voltage divider or level shifter.</p>
<h2>Our take</h2>
<p>Start with a Nano for a classic line follower. Move to an ESP32 when you want your robot online — like a rover with a live web dashboard.</p>"""),
  dict(id="gift-ideas-under-500-taka", title="10 Cute Gift Ideas Under 500 Taka",
       desc="Budget-friendly gift ideas in Bangladesh under ৳500 — personalised keychains, desk buddies and more from Chotto Surprise.",
       kicker="Chotto Surprise · Gift guide", date="2026-12-07", art="giftbox", brand="chotto", related=["custom-name-keychain","couple-keychain-set","mini-figurine"],
       body="""
<p>A small gift with someone's name on it often means more than an expensive one. Here are our favourite ideas under ৳500.</p>
<ol>
<li><b>A name keychain</b> in their favourite colour — personal and useful every day.</li>
<li><b>A couple keychain set</b> — two halves of a heart, one each.</li>
<li><b>A mini desk buddy</b> — a cat, bunny, bear or dino to keep them company while studying.</li>
<li><b>A desk name plate</b> for a teacher, a new job or a new study table.</li>
<li><b>A bike key tag</b> with their name or number plate.</li>
<li><b>Best-friend keychains</b> — two names, matching colours.</li>
<li><b>A keychain with an inside joke</b> — a nickname only you two understand.</li>
<li><b>A handwritten note plus a small keychain</b> — simple and sweet.</li>
<li><b>Eid Salami add-on</b> — a tiny pack with the money envelope.</li>
<li><b>Class or club keychains</b> — order in bulk for the whole group.</li>
</ol>
<p>Need something special? <a href="../chotto-surprise.html#custom">Send us a custom request</a> — we make one-of-a-kind gifts.</p>"""),
]

HOME_FAQ = [
    ("How do I pay?", "Cash on Delivery, bKash or Nagad. For bKash/Nagad you Send Money and enter the Transaction ID at checkout."),
    ("How long does delivery take?", "Usually 1–2 days inside Dhaka and 2–4 days outside Dhaka. Pre-order and custom items take longer; we confirm the date on WhatsApp."),
    ("How much is delivery?", "৳70 inside Dhaka city, ৳100 for Dhaka suburbs and ৳130 outside Dhaka. Free over ৳3,000."),
    ("Can I return an item?", "Yes — if an item arrives damaged or faulty, tell us within 3 days of delivery and we'll replace or refund it. Personalised items can't be returned unless they arrive damaged or wrong."),
    ("Do you take custom and bulk orders?", "Yes, for both robotics parts and gifts. Send your request on WhatsApp or use the custom order form."),
]
