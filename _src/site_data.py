# -*- coding: utf-8 -*-
"""EDIT THIS FILE to change prices, stock, phone numbers, delivery charges, products and blog posts.
Then run:  python3 _src/build.py   (re-generates every page, the sitemap and config.js)."""

CONFIG = {
    "name": "Xeno Minds × Chotto Surprise",
    "base_url": "https://imamhasanraihan.github.io/XENOMINDS-WEBSITE/",   # change if you add a custom domain
    "phone": "01612215356",
    "phoneDisplay": "01612-215356",
    "whatsapp": "8801612215356",          # country code + number, no "+"
    "email": "",                           # e.g. "hello@xenominds.com" — left blank = hidden
    "bkash": "01612215356",                # bKash Personal number for Send Money  (CHECK THIS)
    "nagad": "01612215356",                # Nagad Personal number                    (CHECK THIS)
    "facebook_xeno": "",                   # full URL of the Xeno Minds page
    "facebook_chotto": "",                 # full URL of the Chotto Surprise page
    "community_url": "",                   # Next Gen Robotics BD group invite link
    "youtube": "",
    "city": "Dhaka, Bangladesh",
    "delivery": {"inside": 70, "sub": 100, "outside": 130},   # ৳ — inside Dhaka city / Dhaka suburbs / outside Dhaka
    "freeShipOver": 3000,                  # ৳ subtotal for free delivery (0 = off)
    "coupons": {"WELCOME10": {"type": "pct", "v": 10, "min": 500, "label": "10% off your first order"}},
    "ga4": "",                             # Google Analytics 4 ID, e.g. "G-XXXXXXX"
    "pixel": "",                           # Meta Pixel ID
    "formspree": "",                       # optional: https://formspree.io/f/xxxx to also get orders by email
    "print": {"materials": {"PLA": {"density": 1.24, "perGram": 4}, "PETG": {"density": 1.27, "perGram": 5}, "TPU": {"density": 1.21, "perGram": 8}},
              "setup": 60, "minPrice": 150, "maxSize": 220},
}

DISTRICTS = ["Bagerhat","Bandarban","Barguna","Barishal","Bhola","Bogura","Brahmanbaria","Chandpur","Chapai Nawabganj","Chattogram","Chuadanga","Cox's Bazar","Cumilla","Dhaka","Dinajpur","Faridpur","Feni","Gaibandha","Gazipur","Gopalganj","Habiganj","Jamalpur","Jashore","Jhalokati","Jhenaidah","Joypurhat","Khagrachhari","Khulna","Kishoreganj","Kurigram","Kushtia","Lakshmipur","Lalmonirhat","Madaripur","Magura","Manikganj","Meherpur","Moulvibazar","Munshiganj","Mymensingh","Naogaon","Narail","Narayanganj","Narsingdi","Natore","Netrokona","Nilphamari","Noakhali","Pabna","Panchagarh","Patuakhali","Pirojpur","Rajbari","Rajshahi","Rangamati","Rangpur","Satkhira","Shariatpur","Sherpur","Sirajganj","Sunamganj","Sylhet","Tangail","Thakurgaon"]

COLORS = {"Pink": "#ff7aa8", "Yellow": "#ffd23f", "Mint": "#7fe0c3", "Black": "#26262a", "White": "#f4f4f2", "Lilac": "#b9a3ff", "Sky": "#7cc4ff"}

# stock: a number (in stock), 0 (sold out), "pre" (pre-order), "svc" (service / quote)
PRODUCTS = [
  # ---------------- XENO MINDS (robotics) ----------------
  dict(id="lfr-16ch-ir-array", brand="xeno", cat="Sensors", art="array", price=1650, compare=0, stock="pre", new=1,
       name="XenoMinds 16-Channel IR Sensor Array v8",
       short="Our own wing-shaped array of 16 TCRT5000L sensors with an on-board 16-channel mux: 16 readings over 5 signal wires, plus a built-in ball-caster mount.",
       tags="line follower lfr sensor bar array tcrt5000 tcrt5000l 16 channel ir mux hw-178 cd74hc4067 robot v8 wing",
       bn="আমাদের নিজস্ব ডিজাইনের ১৬ চ্যানেল IR সেন্সর অ্যারে (v8) — ডানার মতো V-আকৃতি, লাইন ফলোয়ার রোবটের জন্য নিখুঁত ও দ্রুত লাইন ডিটেকশন। মাত্র ৫টি সিগন্যাল তারে ১৬টি সেন্সরের রিডিং।",
       desc=["The XenoMinds 16-CH IR Array v8 is the sensor board we designed for our own line followers. Its 16 TCRT5000L sensors sweep back in a wing (V) shape across 201.6 mm: the centre sensors see the line first, and the outer ones catch sharp turns and junctions early, for smoother PID and tighter corners.",
             "Instead of using 16 analog pins, every sensor goes through an on-board HW-178 (CD74HC4067) 16-channel multiplexer. Your microcontroller sets 4 select pins (S0–S3) and reads one analog pin (SIG). The 8-pin J1 header carries SIG, S3, S2, S1, S0, EN, VCC and GND. Works with Arduino Uno/Nano/Mega, ESP32 and STM32.",
             "Each sensor has its own 330 Ω LED resistor, and the 16 × 10 kΩ pull-ups sit neatly under the mux module. There's a power LED, a ball-caster mount at the nose, four M3 holes that match our printed LFR body, and a QR code to our Facebook page. Made by us in Bangladesh, all through-hole, so it's easy to repair."],
       feats=["16 × TCRT5000L IR sensors in a wing (V) layout, 201.6 mm wide","On-board HW-178 / CD74HC4067 16-ch analog multiplexer","8-pin J1: SIG, S3, S2, S1, S0, EN, VCC, GND","16 × 330 Ω LED resistors + 16 × 10 kΩ pull-ups (under the module)","Power LED and a ball-caster mount (2 × 3 mm, 14 mm apart)","4 × M3 holes that fit the XenoMinds printed LFR body and cover"],
       specs=[("Channels","16"),("Sensor","TCRT5000L reflective IR (emitter + phototransistor)"),("Layout","Wing / V shape, 201.6 mm wide"),("Multiplexer","HW-178 module (CD74HC4067)"),("Output","1 analog line (SIG) + 4 select lines (S0–S3)"),("Connector","J1, 8-pin 2.54 mm: SIG S3 S2 S1 S0 EN VCC GND"),("Resistors","16 × 330 Ω (IR LEDs), 16 × 10 kΩ (pull-ups)"),("Mounting","4 × M3 (body + cover), 2 × 3 mm ball-caster holes"),("Height on our body","PCB underside 15 mm above the floor"),("Made in","Bangladesh, by Xeno Minds")],
       faq=[("Can I use it with an ESP32 (3.3 V)?","Yes. Because the pull-ups go to VCC, SIG can swing up to the supply voltage. With a 3.3 V board, power the array from 3.3 V or put a small divider on SIG. Ask us and we'll help you wire it."),
            ("How high does it sit above the track?","On our printed LFR body the PCB underside is 15 mm above the floor and the sensor lenses are about 4 mm off the track, held level by the ball caster at the nose."),
            ("What do I do with the EN pin?","EN enables the multiplexer when it is LOW. Tie it to GND, or drive it from a pin if you want to switch the mux off."),
            ("When will pre-orders ship?","We build in batches. We confirm your delivery date on WhatsApp when you order."),
            ("Do you share example code?","Yes — see our blog post on reading a 16-channel array with Arduino; we also help buyers on WhatsApp.")],
       fbt=["lfr-array-back-cover","25ga-370-motor"], has3d=True),
  dict(id="lfr-array-back-cover", brand="xeno", cat="Kits & Parts", art="cover", price=350, compare=0, stock="pre", new=1,
       name="XENOMINDS Cover for the 16-CH Array v8",
       short="A two-colour printed cover (black + yellow) that follows the v8 wing outline and protects the solder side.",
       tags="back cover case lfr array 16 channel xenominds printed v8",
       bn="১৬ চ্যানেল অ্যারে v8-এর জন্য XENOMINDS কভার — সোল্ডার সাইড সুরক্ষিত রাখে, দেখতেও দারুণ।",
       desc=["A protective cover shaped exactly like the XenoMinds 16-CH array v8. It shields the solder side from shorts and knocks, and on our LFR robot the printed body sits right on top of it.",
             "Four M3 × 16 screws go through the body, the cover and the PCB (2 ear holes + 2 stem holes), with nuts under the PCB. We print every cover ourselves: black body with yellow XENOMINDS lettering."],
       feats=["Follows the v8 wing outline","Fits under the XenoMinds printed LFR body","4 × M3 mounting","Two-colour print: black + yellow"],
       specs=[("Fits","XenoMinds 16-CH IR array v8"),("Colours","Black body, yellow lettering"),("Mounting","4 × M3 × 16 through body, cover and PCB"),("Made in","Bangladesh, by Xeno Minds")],
       faq=[("Are screws included?","Ask us when ordering — we'll confirm the hardware in your pre-order.")], fbt=["lfr-16ch-ir-array"]),
  dict(id="lfr-robot-kit", brand="xeno", cat="Kits & Parts", art="robot", price=5900, compare=0, stock="pre", new=1,
       name="XenoMinds LFR Robot Kit (16-CH v8, 25GA-370)",
       short="Our complete line follower: the v8 array, a one-piece printed body, 25GA-370 500 RPM motors and 75 mm wheels with TPU tyres.",
       tags="line follower robot kit lfr competition 25ga-370 16 channel chassis body wheels tpu",
       bn="আমাদের সম্পূর্ণ লাইন ফলোয়ার রোবট কিট — ১৬ চ্যানেল v8 অ্যারে, এক-পিস প্রিন্টেড বডি, 25GA-370 মোটর ও ৭৫ মিমি চাকা।",
       desc=["The full XenoMinds line follower. The 16-channel v8 array sits at the front under its black + yellow cover; the one-piece printed body bolts on top with four M3 screws, and a ball caster under the nose keeps the sensors level, 15 mm above the floor.",
             "Two 25GA-370 12 V 500 RPM motors mount on the body's side walls and drive 75 mm printed wheels with 3 mm TPU tyres, 201.6 mm across, the same width as the array. A top deck holds the battery with velcro straps, a 0.96-inch OLED, a 12 mm buzzer and a power switch. Underneath, four posts take a 70 × 50 mm extension board for an Arduino Nano and a TB6612FNG driver.",
             "We build kits in small batches. When you pre-order, we confirm the exact contents (controller, driver and battery options) and the delivery date on WhatsApp. Explore every part in the 3D exploded view on the array page."],
       feats=["16-CH IR array v8 + printed cover","One-piece printed body (black + yellow XENOMINDS)","2 × 25GA-370, 12 V, 500 RPM","75 mm wheels with 3 mm TPU tyres","Top deck: battery straps, 0.96-inch OLED, buzzer, switch","Posts for a 70 × 50 mm Nano + TB6612FNG board","Ball caster at the nose"],
       specs=[("Sensor","XenoMinds 16-CH v8, TCRT5000L × 16"),("Motors","2 × 25GA-370, 12 V, 500 RPM"),("Wheels","75 mm printed rim + 3 mm TPU tyre"),("Width","201.6 mm over the tyres"),("Ground clearance","22 mm under the body"),("Body","One piece, prints without supports on a 220 × 220 bed"),("Status","Pre-order")],
       faq=[("Is it beginner friendly?","Yes, if you're comfortable with Arduino basics. We help every kit buyer get it running."),("Can I print the parts myself?","Yes — ask us about the print files. They print at 0.2 mm layers with 3–4 walls and 25–30% infill.")],
       fbt=["lfr-16ch-ir-array","tb6612fng-driver"]),
  dict(id="25ga-370-motor", brand="xeno", cat="Motors", art="motor", price=650, compare=0, stock=12,
       name="25GA-370 12V 500 RPM Gear Motor",
       short="Metal-gear DC motor with a good balance of speed and torque for line followers and small rovers.",
       tags="motor gear motor 25ga 370 12v 500rpm dc robot",
       bn="25GA-370 ১২ ভোল্ট ৫০০ RPM গিয়ার মোটর — লাইন ফলোয়ার ও ছোট রোভারের জন্য উপযুক্ত।",
       desc=["A 25 mm metal gearbox DC motor rated 500 RPM at 12 V. It's the motor we use in our own line-follower — fast enough for competitions with enough torque to accelerate cleanly out of corners."],
       feats=["12 V DC, 500 RPM (rated)","25 mm metal gearbox","D-shaft output"],
       specs=[("Voltage","12 V DC"),("Speed","500 RPM (rated, no load)"),("Gearbox","25 mm, metal gears"),("Shaft","D-type")],
       faq=[("Which driver should I use?","A TB6612FNG works well for two of these at moderate current; for heavy loads use a higher-current driver.")], fbt=["tb6612fng-driver"]),
  dict(id="tcrt5000l-sensor", brand="xeno", cat="Sensors", art="tcrt", price=120, compare=0, stock=40,
       name="TCRT5000L IR Reflective Sensor (pack of 5)",
       short="The same long-lead reflective sensor we use in our arrays — for line followers, encoders and edge detection.",
       tags="tcrt5000 tcrt5000l ir sensor reflective optical line",
       bn="TCRT5000L IR রিফ্লেক্টিভ সেন্সর (৫টি) — লাইন ফলোয়ার, এনকোডার ও এজ ডিটেকশনের জন্য।",
       desc=["TCRT5000L is a reflective optical sensor: an infrared LED and a phototransistor side by side in one housing, with a daylight-blocking filter. The \"L\" version has long leads, handy for mounting at the right height."],
       feats=["IR emitter + phototransistor in one package","Daylight-blocking filter","Long leads (L version)"],
       specs=[("Type","Reflective optical sensor"),("Emitter","IR LED, 950 nm"),("Pack","5 pieces")],
       faq=[("What resistors do I need?","Typically ~220–330 Ω for the LED at 5 V and ~10 kΩ pull-up on the phototransistor.")], fbt=["hw-178-mux"]),
  dict(id="hw-178-mux", brand="xeno", cat="Modules", art="mux", price=180, compare=0, stock=15,
       name="HW-178 CD74HC4067 16-Channel Analog Mux Module",
       short="Read 16 analog sensors with one ADC pin and 4 digital pins.",
       tags="mux multiplexer cd74hc4067 hw-178 16 channel analog module",
       bn="HW-178 (CD74HC4067) ১৬ চ্যানেল অ্যানালগ মাক্স — একটি ADC পিনে ১৬টি সেন্সর পড়ুন।",
       desc=["A breakout for the CD74HC4067 16-channel analog multiplexer. Select a channel with S0–S3 and read it on SIG — perfect for sensor arrays, keypads and many potentiometers."],
       feats=["16 channels → 1 signal pin","4 select pins (S0–S3) + EN","Bidirectional analog/digital"],
       specs=[("IC","CD74HC4067"),("Channels","16"),("Control","S0–S3, EN (active low)"),("Supply","2–6 V")],
       faq=[("Do I need to tie EN?","Yes — pull EN low (GND) to enable the outputs.")], fbt=["tcrt5000l-sensor"]),
  dict(id="esp32-devkit", brand="xeno", cat="Boards", art="esp32", price=520, compare=0, stock=20,
       name="ESP32 DevKit V1 (30-pin)",
       short="Wi-Fi + Bluetooth dual-core board — great for robot dashboards and IoT projects.",
       tags="esp32 devkit wifi bluetooth board 30 pin microcontroller iot",
       bn="ESP32 DevKit V1 (৩০ পিন) — Wi-Fi ও ব্লুটুথ সহ, রোবট ড্যাশবোর্ড ও IoT প্রজেক্টের জন্য।",
       desc=["The 30-pin ESP32 DevKit V1: dual-core, Wi-Fi and Bluetooth, programmable from the Arduino IDE. We use it for web-dashboard rovers and IoT controllers."],
       feats=["Dual-core, Wi-Fi + Bluetooth","30-pin layout, breadboard friendly","Arduino IDE / ESP-IDF / MicroPython"],
       specs=[("Pins","30"),("Wireless","Wi-Fi 2.4 GHz + Bluetooth"),("Logic level","3.3 V"),("USB","Micro-USB")],
       faq=[("Is it 5 V tolerant?","No — ESP32 GPIOs are 3.3 V. Use dividers or level shifters for 5 V signals.")], fbt=["jumper-wire-set"]),
  dict(id="arduino-nano", brand="xeno", cat="Boards", art="nano", price=380, compare=0, stock=25,
       name="Arduino Nano Compatible Board (CH340)",
       short="Small ATmega328P board — the classic brain for line followers and beginner robots.",
       tags="arduino nano atmega328p ch340 board microcontroller",
       bn="Arduino Nano কম্প্যাটিবল বোর্ড — লাইন ফলোয়ার ও নতুনদের রোবটের জন্য জনপ্রিয়।",
       desc=["An ATmega328P Nano-compatible board with a CH340 USB chip. Small enough for compact robots, with 8 analog inputs."],
       feats=["ATmega328P, 16 MHz, 5 V","8 analog inputs","CH340 USB-serial"],
       specs=[("MCU","ATmega328P"),("Logic level","5 V"),("Analog inputs","8"),("USB chip","CH340")],
       faq=[("Do I need a driver?","Some computers need the CH340 driver installed once.")], fbt=["tb6612fng-driver","lfr-16ch-ir-array"]),
  dict(id="tb6612fng-driver", brand="xeno", cat="Modules", art="driver", price=260, compare=0, stock=10,
       name="TB6612FNG Dual Motor Driver",
       short="Efficient MOSFET dual H-bridge — runs cooler than an L298N for small robots.",
       tags="motor driver tb6612fng h-bridge dual",
       bn="TB6612FNG ডুয়াল মোটর ড্রাইভার — ছোট রোবটের জন্য L298N-এর চেয়ে দক্ষ।",
       desc=["A compact dual H-bridge for two DC motors with PWM speed control. MOSFET outputs waste far less power than the old L298N."],
       feats=["2 DC motors, PWM speed control","MOSFET H-bridges","Standby pin"],
       specs=[("Channels","2"),("Motor voltage","up to 15 V"),("Logic","2.7–5.5 V")],
       faq=[("Can it drive 25GA-370 motors?","Yes for typical line-follower loads; avoid long stalls.")], fbt=["25ga-370-motor"]),
  dict(id="hc-sr04", brand="xeno", cat="Sensors", art="ultra", price=110, compare=0, stock=30,
       name="HC-SR04 Ultrasonic Distance Sensor",
       short="Measure distance from about 2 cm to 4 m — classic obstacle-avoidance sensor.",
       tags="ultrasonic hc-sr04 distance sensor obstacle",
       bn="HC-SR04 আল্ট্রাসনিক সেন্সর — বাধা শনাক্ত ও দূরত্ব মাপার জন্য।",
       desc=["The classic ultrasonic ranger for obstacle avoidance and distance measurement."],
       feats=["About 2 cm – 4 m range","Trigger/Echo interface","5 V"],
       specs=[("Supply","5 V"),("Range","~2 cm – 4 m"),("Interface","Trig / Echo")],
       faq=[("Works with ESP32?","Yes, but divide the 5 V Echo signal down to 3.3 V.")], fbt=["esp32-devkit"]),
  dict(id="jumper-wire-set", brand="xeno", cat="Accessories", art="wires", price=150, compare=0, stock=50,
       name="Jumper Wires 40-pin Ribbon (20 cm)",
       short="Peel-apart Dupont jumpers in your choice of ends.",
       tags="jumper wire dupont cable breadboard male female",
       variants=[("M-M",""),("M-F",""),("F-F","")],
       bn="৪০ পিন জাম্পার ওয়্যার (২০ সেমি) — M-M, M-F অথবা F-F।",
       desc=["40 colour-coded Dupont jumpers on a peel-apart ribbon. Pick male-male, male-female or female-female."],
       feats=["40 wires, 20 cm","Peel-apart ribbon","2.54 mm Dupont ends"],
       specs=[("Count","40"),("Length","20 cm"),("Ends","M-M / M-F / F-F")], faq=[], fbt=[]),
  dict(id="custom-3d-printing", brand="xeno", cat="Services", art="printer", price=150, compare=0, stock="svc",
       name="Custom 3D Printing Service (PLA / PETG / TPU)",
       short="Upload your STL for an instant estimate — robot parts, enclosures, brackets and more.",
       tags="3d printing service print stl pla petg tpu custom parts enclosure",
       bn="কাস্টম ৩ডি প্রিন্টিং সার্ভিস — STL আপলোড করে সাথে সাথে খরচের ধারণা নিন।",
       desc=["We print robot chassis, enclosures, brackets and prototypes. Use our online estimator for an instant ballpark, then send the file on WhatsApp for a confirmed price."],
       feats=["PLA, PETG and TPU","Instant online estimate","Help with fixing STL files"],
       specs=[("Materials","PLA, PETG, TPU"),("Starting price","৳150")], faq=[], fbt=[], quote=True),
  # ---------------- CHOTTO SURPRISE (gifts) ----------------
  dict(id="custom-name-keychain", brand="chotto", cat="Keychains", art="keychain", price=180, compare=0, stock=50,
       name="Custom Name Keychain",
       short="Any name or short word on a smooth, lightweight keychain — in your favourite colour.",
       tags="keychain name custom personalised gift chabi",
       variants=[("Pink","#ff7aa8"),("Yellow","#ffd23f"),("Mint","#7fe0c3"),("Lilac","#b9a3ff"),("Black","#26262a"),("White","#f4f4f2")],
       bn="আপনার পছন্দের নাম দিয়ে কাস্টম কিচেইন — প্রিয়জনকে দেওয়ার জন্য ছোট্ট কিন্তু দারুণ সারপ্রাইজ।",
       desc=["Your name, your crush's name, your best friend's nickname — we make it into a neat little keychain with a metal ring. Light, durable and made to order.",
             "Write the name in the order note at checkout (up to 10 letters works best)."],
       feats=["Any name up to ~10 letters","Six colours","Metal split ring included","Made to order"],
       specs=[("Text","Up to ~10 letters"),("Colours","Pink, Yellow, Mint, Lilac, Black, White"),("Ring","Metal split ring")],
       faq=[("Where do I write the name?","In the order note at checkout, or send it on WhatsApp after ordering."),("How long does it take?","Usually 1–3 days to make, plus delivery.")],
       fbt=["mini-figurine"]),
  dict(id="couple-keychain-set", brand="chotto", cat="Keychains", art="couple", price=350, compare=420, stock=30,
       name="Couple Keychain Set (2 pcs)",
       short="Two matching keychains that fit together — one for you, one for them.",
       tags="couple keychain set matching pair love heart gift valentine",
       variants=[("Pink + Lilac","#ff7aa8"),("Yellow + Mint","#ffd23f"),("Black + White","#26262a")],
       bn="কাপল কিচেইন সেট (২টি) — দুটো মিলে একটা হার্ট, একটা আপনার, একটা প্রিয় মানুষের।",
       desc=["Two halves of a heart that click together, each with its own ring. Add both names in the order note for a personalised pair."],
       feats=["2 matching keychains","Optional names on both","Three colour pairs"],
       specs=[("Pieces","2"),("Personalisation","Optional names")], faq=[], fbt=["custom-name-keychain"]),
  dict(id="desk-name-plate", brand="chotto", cat="Desk & Decor", art="plate", price=450, compare=0, stock=20,
       name="Personalised Desk Name Plate",
       short="A clean name plate for a study table, office desk or teacher's table.",
       tags="desk name plate nameplate personalised office table decor",
       variants=[("White","#f4f4f2"),("Black","#26262a"),("Pink","#ff7aa8"),("Sky","#7cc4ff")],
       bn="পার্সোনালাইজড ডেস্ক নেম প্লেট — পড়ার টেবিল, অফিস বা শিক্ষকের জন্য চমৎকার উপহার।",
       desc=["A personalised desk name plate with raised lettering. Great as a gift for teachers, new jobs and graduations."],
       feats=["Name + optional title","Raised two-tone lettering","Four colours"],
       specs=[("Text","Name + one line"),("Colours","White, Black, Pink, Sky")], faq=[], fbt=["mini-figurine"]),
  dict(id="mini-figurine", brand="chotto", cat="Desk & Decor", art="buddy", price=250, compare=0, stock=25,
       name="Cute Mini Desk Buddy",
       short="A tiny friend for your desk, shelf or car dashboard.",
       tags="mini figurine cute desk buddy cat bunny bear dino toy decor",
       variants=[("Cat","#ffd23f"),("Bunny","#ff7aa8"),("Bear","#c89a6b"),("Dino","#7fe0c3")],
       bn="কিউট মিনি ডেস্ক বাডি — বিড়াল, খরগোশ, ভালুক বা ডাইনো।",
       desc=["Pocket-size desk buddies with big personalities. Pick a cat, bunny, bear or dino."],
       feats=["About palm-size","Four characters"],
       specs=[("Characters","Cat, Bunny, Bear, Dino")], faq=[], fbt=["custom-name-keychain"]),
  dict(id="bike-key-tag", brand="chotto", cat="Keychains", art="keytag", price=220, compare=0, stock=40,
       name="Bike / Car Key Tag with Name or Number",
       short="A sturdy tag for your bike or car keys — add a name or number plate.",
       tags="bike car key tag keychain number plate name",
       variants=[("Black","#26262a"),("Yellow","#ffd23f"),("White","#f4f4f2")],
       bn="বাইক / গাড়ির চাবির ট্যাগ — নাম বা নম্বর প্লেট সহ।",
       desc=["A tougher, larger tag for bike and car keys. Add a name, a short message or your number plate."],
       feats=["Sturdy, larger tag","Name / number / short text"],
       specs=[("Text","Up to ~12 characters")], faq=[], fbt=["custom-name-keychain"]),
  dict(id="birthday-surprise-box", brand="chotto", cat="Gift Boxes", art="giftbox", price=990, compare=1150, stock=15,
       name="Birthday Surprise Box",
       short="A name keychain, a desk buddy and a handwritten card — wrapped and ready.",
       tags="birthday gift box surprise combo present",
       bn="বার্থডে সারপ্রাইজ বক্স — নাম কিচেইন, ডেস্ক বাডি ও হাতে লেখা কার্ড, সুন্দর করে প্যাক করা।",
       desc=["Our ready-to-give birthday box: a custom name keychain, a mini desk buddy and a handwritten card with your message, packed in a gift box."],
       feats=["Custom name keychain","Mini desk buddy","Handwritten card with your message","Gift-wrapped"],
       specs=[("Includes","Keychain, desk buddy, card, box")], faq=[("Can you deliver directly to the birthday person?","Yes — put their address at checkout and your message in the note.")], fbt=[]),
  dict(id="eid-gift-pack", brand="chotto", cat="Gift Boxes", art="eid", price=690, compare=0, stock=15,
       name="Eid Mini Gift Pack",
       short="A cheerful Eid pack with a name keychain and a greeting card — perfect Salami add-on.",
       tags="eid gift pack salami greeting card festival",
       bn="ঈদ মিনি গিফট প্যাক — নাম কিচেইন ও শুভেচ্ছা কার্ড, সালামির সাথে দারুণ।",
       desc=["A small Eid pack with a custom name keychain and an Eid greeting card, packed in a festive box."],
       feats=["Custom name keychain","Eid greeting card","Festive box"],
       specs=[("Includes","Keychain, card, box")], faq=[], fbt=[]),
  dict(id="bulk-custom-keychains", brand="chotto", cat="Bulk Orders", art="bulk", price=90, compare=0, stock="svc",
       name="Bulk Custom Keychains (logo / event / school)",
       short="Your logo or event name on keychains — for clubs, schools, weddings and companies.",
       tags="bulk keychain logo event school club wedding corporate custom order",
       bn="বাল্ক কাস্টম কিচেইন — ক্লাব, স্কুল, বিয়ে বা কোম্পানির লোগো দিয়ে।",
       desc=["We make custom keychains in bulk for events, clubs, schools and businesses. Prices start from ৳90 per piece depending on size, colours and quantity."],
       feats=["Your logo or text","Multiple colours","Volume pricing"],
       specs=[("Pricing","From ৳90 per piece"),("Lead time","Confirmed with your quote")], faq=[], fbt=[], custom=True),
]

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
