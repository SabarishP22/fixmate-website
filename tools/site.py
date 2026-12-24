import os, re, datetime
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EMAIL="support@fixmateworks.com"
UPDATED="24 December 2026"
LEGAL=[("privacy","Privacy policy"),("terms","Terms of service"),("refunds","Refunds & cancellations"),("delete-account","Delete your account"),("contact","Contact")]
def page(fname, title, desc, body, home=False):
    slug='' if fname=='index.html' else fname.replace('.html','')
    head=f"""<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#0a3d62">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/bricolage.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css?v=3">
<link rel="canonical" href="https://fixmateworks.com/{slug}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="https://fixmateworks.com/{slug}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="FixMate">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site"><div class="wrap">
  <a class="brand" href="/" aria-label="FixMate home"><img src="/assets/icon.svg" alt="" width="30" height="30">FixMate</a>
  <nav class="top" aria-label="Main">
    <a href="/#how">How it works</a><a href="/#pros">For pros</a><a href="/#safety">Safety</a><a href="/#faq">FAQ</a>
    <a class="btn primary sm" href="/#early-access">Get early access</a>
  </nav>
</div></header>
<main id="main">
"""
    foot=f"""</main>
<footer class="site"><div class="wrap">
  <div class="cols">
    <div><a class="brand" href="/"><img src="/assets/icon.svg" alt="" width="30" height="30">FixMate</a>
      <p style="margin:16px 0 0;max-width:22em">Local plumbers, electricians, cleaners and carpenters, booked and paid inside one app.</p></div>
    <div><h4>Product</h4><ul><li><a href="/services">Services</a></li><li><a href="/#how">How it works</a></li><li><a href="/#pros">For pros</a></li><li><a href="/#safety">Safety</a></li><li><a href="/#faq">FAQ</a></li></ul></div>
    <div><h4>Legal</h4><ul><li><a href="/privacy">Privacy</a></li><li><a href="/terms">Terms</a></li><li><a href="/refunds">Refunds</a></li><li><a href="/delete-account">Delete account</a></li></ul></div>
    <div><h4>Contact</h4><ul><li><a href="mailto:{EMAIL}">{EMAIL}</a></li><li><a href="/contact">Grievance officer</a></li></ul></div>
  </div>
  <div class="legal"><span>© 2026 FixMate</span><span>Made in India</span></div>
</div></footer>
<script>(()=>{{const h=document.querySelector('header.site');const f=()=>h.classList.toggle('scrolled',scrollY>8);f();addEventListener('scroll',f,{{passive:true}})}})()</script>
</body>
</html>
"""
    body=re.sub(r'(<table>.*?</table>)',r'<div class="tbl">\1</div>',body,flags=re.S)
    open(os.path.join(D,fname),'w').write(head+body+foot)

def doc(fname,title,desc,h1,inner):
    slug=fname.replace('.html','')
    nav=''.join(f'<a href="/{k}"'+(' aria-current="page"' if k==slug else '')+f'>{v}</a>' for k,v in LEGAL)
    page(fname,f"{title} · FixMate",desc,f'<div class="docwrap"><nav class="docnav" aria-label="Policies"><h4>Policies</h4>{nav}</nav>\n<article class="doc">\n<h1>{h1}</h1>\n<p class="updated">Last updated {UPDATED}</p>\n{inner}\n</article></div>\n')

# ---------------- Home ----------------
page("index.html","FixMate · Trusted home services near you",
"Tell FixMate what’s wrong at home and get a trusted plumber, electrician, cleaner or carpenter nearby. Real prices, reviews from real jobs, and the pro is paid only after you confirm it’s fixed.",
f"""<section class="hero"><div class="wrap">
  <div>
    <span class="kicker"><i></i>Early access on Android</span>
    <h1>Trusted help, <em>right next door.</em></h1>
    <p class="lead">Just say what’s wrong at home, in your own words. FixMate finds a plumber, electrician or cleaner who works near you, shows what they charge, and the pro is paid only after you confirm it’s fixed. No phone numbers changing hands.</p>
    <div class="actions">
      <a class="btn primary" href="#early-access">Get early access <span class="arr">→</span></a>
      <a class="btn line" href="#pros">I'm a professional</a>
    </div>
    <p class="fine">Free during launch. No booking fees, no commission.</p>
  </div>
  <div class="device" aria-hidden="true"><div class="scr">
    <div class="top">
      <div class="sb" style="padding:2px 0 10px"><span>9:41</span><span>5G</span></div>
      <small>Your location</small><b>Edachira, Kochi</b>
      <div class="q">Search “tap leak”, “fan repair”</div>
    </div>
    <div class="ask"><b>What’s wrong at home?</b><small>Say it in your own words. We’ll find who fixes it.</small>
      <div class="f">Kitchen tap leaking</div>
      <div class="qp"><span>Fan not working</span><span>AC not cooling</span><span>No power in a room</span></div></div>
    <div class="help"><i>⚡</i>Need help today? 3 pros free near you</div>
    <div class="h">Available near you</div>
    <div class="pro"><div class="av" style="background:#0a3d62">RK</div><div><b>Rajesh K.</b><span class="m">Electrician · 4.9 (86) · 0.6 km</span></div><div class="p">₹299<small>Today</small></div></div>
            <div class="nav"><span class="on">Home</span><span>Bookings</span><span>Messages</span><span>Account</span></div>
  </div></div>
</div></section>

<div class="trades"><div class="wrap"><span class="lbl">Services</span>
  <span>Plumbing</span><span>Electrical</span><span>Home cleaning</span><span>Carpentry</span><span>Painting</span><span>AC service</span><span>Pest control</span><span>Gardening</span><span>Appliance repair</span>
</div></div>

<section class="block" id="how"><div class="wrap">
  <span class="label">How it works</span>
  <h2>From “something’s broken” to booked, in about a minute.</h2>
  <ol class="steps line">
    <li><span class="n">01</span><h3>Say what’s wrong</h3><p>Type it or record a voice note, in English or Malayalam: “kitchen tap leaking”, “no power in one room”. Not sure who fixes it? FixMate works out the trade for you.</p></li>
    <li><span class="n">02</span><h3>Book a pro or get quotes</h3><p>Book a nearby pro’s free slot, or post the job with photos and get itemised quotes from pros close by. Invite the ones you like, and ask them questions first.</p></li>
    <li><span class="n">03</span><h3>Confirm it’s fixed</h3><p>The pro finishes with photos of the work. You check it and tap “It’s fixed”, and only then is the pro paid. Not fixed? You get a free return visit.</p></li>
  </ol>
</div></section>

<section class="block tint" id="pros"><div class="wrap split">
  <div class="sticky">
    <span class="label">For professionals</span>
    <h2>Your trade, your prices, your hours.</h2>
    <p class="intro">FixMate sends you work from people nearby. You decide which jobs to take. The same account works for booking help yourself, so you can switch between the two any time.</p>
    <p style="margin-top:28px"><a class="btn primary" href="#early-access">Join as a pro <span class="arr">→</span></a></p>
  </div>
  <dl class="spec">
    <div><dt>Services</dt><dd>List up to five trades, each with your own starting price. Customers see it before they book, so nobody is surprised on the day.</dd></div>
    <div><dt>Working hours</dt><dd>Set the days and hours you work, add days off, and choose how far you’re willing to travel.</dd></div>
    <div><dt>Every request</dt><dd>You see the job, the area and the time before you accept. Decline anything that doesn’t suit you.</dd></div>
    <div><dt>Your profile</dt><dd>Show your experience, the languages you speak and photos of past work. Ratings come only from completed bookings.</dd></div>
    <div><dt>Jobs near you</dt><dd>Customers post jobs that don’t fit a fixed price. Send an itemised quote (labour, materials, visit fee) and win the work.</dd></div>
    <div><dt>Your day at a glance</dt><dd>One Today screen shows new requests, upcoming jobs, this month’s earnings and what to do next, with one switch to start or pause new work.</dd></div>
    <div><dt>Getting paid</dt><dd>Customers pay in the app or by scanning your QR code. Once they confirm the job is fixed (or after 48 hours), the money goes to your FixMate wallet and you withdraw to your UPI ID.</dd></div>
  </dl>
</div></section>

<section class="block" id="safety"><div class="wrap split">
  <div class="sticky">
    <span class="label">Safety &amp; privacy</span>
    <h2>You shouldn’t have to hand out your number to get a tap fixed.</h2>
    <p class="intro">Letting a stranger into your home, or walking into one, takes trust. These are the rules FixMate is built around.</p>
  </div>
  <div>
    <ol class="promises">
      <li><div><h3>Your number stays yours</h3><p>Customers and pros talk through in-app chat. Phone numbers and UPI IDs are never shown to the other side.</p></div></li>
      <li><div><h3>A start code at the door</h3><p>When a pro confirms, you get a 4-digit code. They can’t start the job without it — so you know it’s really them. You can follow them live while they’re on the way.</p></div></li>
      <li><div><h3>Verified with Aadhaar</h3><p>Pros can verify their identity with UIDAI’s offline e-KYC. We check UIDAI’s digital signature and our team reviews every one before the Verified badge appears.</p></div></li>
      <li><div><h3>Reviews from real jobs only</h3><p>You can only review a pro after a completed booking, so a rating means someone actually did the work.</p></div></li>
      <li><div><h3>No exact locations</h3><p>Distances are rounded and photos have their GPS data removed, so nobody can pin down where a pro lives.</p></div></li>
      <li><div><h3>Paid only when it’s fixed</h3><p>Pay in the app and FixMate holds the money until you confirm the job is fixed (or 48 hours pass without a problem) — full refund if it’s cancelled. Extra charges need your approval. Payments run through Razorpay; we never see your card number, UPI PIN or bank login.</p></div></li>
      <li><div><h3>SOS during every visit</h3><p>One tap alerts the FixMate team with the booking and your location, and offers to call 112.</p></div></li>
    </ol>
    <div class="notice"><strong>We can only help with jobs done through FixMate</strong><p>Support, refunds and dispute help cover jobs that were booked, discussed and paid in the app. If you swap numbers or pay outside FixMate, we can’t step in. Keep your details private and the whole job in the app.</p></div>
  </div>
</div></section>

<section class="block tint" id="faq"><div class="wrap split">
  <div class="sticky">
    <span class="label">FAQ</span>
    <h2>Questions people ask us.</h2>
    <p class="intro">Something else? Write to <a href="mailto:{EMAIL}">{EMAIL}</a>.</p>
  </div>
  <div class="faq">
    <details open><summary>Does FixMate cost anything?</summary><p>No. The app is free, and during launch there are no booking fees or commission. If that ever changes, the app will show the fee clearly before you confirm, and we’ll announce it at least 14 days ahead.</p></details>
    <details><summary>What if it isn’t fixed?</summary><p>Tap “Not fixed” on the booking within 48 hours. The pro comes back once for free, and the payment stays on hold. If it still isn’t right, our team steps in.</p></details>
    <details><summary>Which languages does the app use?</summary><p>The app follows your phone’s language: English, or Malayalam if your phone is set to it. You can describe problems in either.</p></details>
    <details><summary>Where can I use it?</summary><p>Anywhere pros have signed up near you. New areas open as more pros join.</p></details>
    <details><summary>How do I pay the pro?</summary><p>When the job starts, the pro shows a QR code in their app. Scan it and pay inside FixMate, so neither of you shares a number or UPI ID. Cash is fine too, but only in-app payments are covered by our refund and dispute help.</p></details>
    <details><summary>Can I cancel a booking?</summary><p>Yes, from the booking screen. The <a href="/refunds">refund and cancellation policy</a> has the details.</p></details>
    <details><summary>How do I delete my account?</summary><p>In the app, go to Account → Settings → Delete account. You can also email us. See <a href="/delete-account">deleting your account</a> for what’s removed and what’s kept.</p></details>
  </div>
</div></section>

<section class="closing" id="early-access"><div class="wrap">
  <div><h2>FixMate is coming to Google Play.</h2><p>We’re testing with a small group first. Customer or pro, tell us where you are and we’ll send an invite.</p></div>
  <a class="btn primary" href="mailto:{EMAIL}?subject=FixMate%20early%20access&body=I%27d%20like%20an%20invite.%0A%0AI%27m%20a%20customer%20%2F%20pro%3A%20%0AMy%20area%3A%20">Request an invite <span class="arr">→</span></a>
</div></section>
""")

# ---------------- Privacy ----------------
doc("privacy.html","Privacy Policy","How FixMate collects, uses, shares and protects your personal data, and how to delete it.","Privacy Policy",f'''
<p>This policy explains what personal data the FixMate app and website (“FixMate”, “we”, “us”) collect, why, who we share it with, how long we keep it, and the choices you have. FixMate is based in Tamil Nadu, India, and is the data fiduciary under India’s Digital Personal Data Protection Act, 2023.</p>
<div class="toc"><a href="#collect">What we collect</a><a href="#use">How we use it</a><a href="#see">Who sees what</a><a href="#share">Sharing</a><a href="#keep">Retention</a><a href="#delete">Deletion</a><a href="#rights">Your rights</a><a href="#security">Security</a><a href="#contact">Contact</a></div>

<h2 id="collect">1. Data we collect</h2>
<table>
<tr><th>Data</th><th>Examples</th><th>Why</th><th>Required?</th></tr>
<tr><td>Account</td><td>Name, email address, optional phone number (we can text a code to confirm it), profile photo. With Google sign-in: your name, email and Google account ID.</td><td>Create and secure your account; show your name on bookings and chats.</td><td>Name and email yes; phone and photo optional</td></tr>
<tr><td>Location</td><td>Precise or approximate location when you tap “Use my current location”, or the area you search for; a pro’s base area; addresses you save, with floor and landmark. For pros: live location while they tap “On my way” to a confirmed visit.</td><td>Show pros near you; show pros the jobs in their area; let a customer follow the pro who is coming to their home.</td><td>Optional — you can type an area instead. Live location stops as soon as the job starts.</td></tr>
<tr><td>Wallet and custom requests</td><td>Money you add to or spend from your FixMate wallet, and the jobs you describe in a custom request (title, details, answers to short questions, budget, preferred day, address and area).</td><td>Keep your balance and invoices; show pros nearby the request so they can quote.</td><td>Optional — only if you use them. Pros see only the area of a request until you book them.</td></tr>
<tr><td>Identity check</td><td>One of two: a photo of a government ID (such as a passport, driving licence or voter ID) and the name on it; or the Aadhaar Paperless Offline e-KYC file, from which we keep the name, birth year, gender, last 4 digits and photo — never the full Aadhaar number, address or the file itself. Plus a live selfie: the app takes a few pictures while you look at the camera, turn your head and blink.</td><td>Confirm you are who you say you are. We compare the face in the selfie with the face on the ID, which gives a match score, and check that a real person is there.</td><td>Pros: yes, before taking jobs. Customers: optional.</td></tr>
<tr><td>Photos, videos and voice notes</td><td>Photos and short videos of the problem, voice notes of up to a minute, photos in chat, and photos a pro takes of the work.</td><td>Show the pro what needs doing; keep a record of the job.</td><td>Optional. The camera and microphone are used only while you take a photo, record or talk.</td></tr>
<tr><td>In-app calls</td><td>Who called whom, for which booking, when, and whether it was answered. We do <strong>not</strong> record calls or listen to them.</td><td>Let customers and pros talk without sharing numbers.</td><td>Optional</td></tr>
<tr><td>Someone you book for</td><td>If you book for a family member or friend: the name and phone number of the person at that address.</td><td>So the pro can reach the person at the door.</td><td>Optional. Please ask them first.</td></tr>
<tr><td>Your home</td><td>Appliances and other items you add (name, brand, model, dates, warranty, notes) and the FixMate jobs done on them.</td><td>Remind you about services and warranties; keep your home’s repair history.</td><td>Optional</td></tr>
<tr><td>Safety</td><td>SOS alerts (who raised it, the booking and the location at that moment); “share the visit” links a customer sends to family.</td><td>Help in an emergency; let family follow a visit.</td><td>Only when you use them</td></tr>
<tr><td>Bookings</td><td>Service, date and time, the visit address you enter, notes, status history.</td><td>Make and manage bookings.</td><td>Yes, to book</td></tr>
<tr><td>Messages & reviews</td><td>In-app chat messages, star ratings, review text, photos pros upload to their profile, and what you write to FixMate support.</td><td>Let customers and pros talk without sharing numbers; help others choose.</td><td>Optional</td></tr>
<tr><td>Payments</td><td>Amount, status, Razorpay reference IDs; a pro’s UPI ID for withdrawals.</td><td>Process payments, refunds and payouts; keep legally required records.</td><td>Only when you pay or withdraw</td></tr>
<tr><td>Device & diagnostics</td><td>Push-notification token, app version, device model, crash reports, anonymous usage events (screens opened, buttons tapped).</td><td>Send notifications you expect, fix crashes, improve the app.</td><td>Notifications optional; diagnostics automatic</td></tr>
</table>
<p>We do <strong>not</strong> read your contacts, SMS, phone call log or other files, and never use the camera or microphone in the background. We never see your card number, UPI PIN or bank password. Photos you upload have their location metadata (EXIF/GPS) removed before they are stored. Videos are stored as your phone recorded them, so a video can still contain the place it was recorded if your camera app saves that.</p>

<h2 id="use">2. How we use your data</h2>
<ul>
<li>To run FixMate: find pros, make and manage bookings, chat, payments, refunds and payouts.</li>
<li>To send notifications you expect (booking requests, confirmations, messages, payments).</li>
<li>To keep FixMate safe: prevent fraud and abuse, enforce our <a href="/terms">Terms</a>.</li>
<li>To fix crashes and improve the app, using diagnostics that never include your name, email, phone or messages.</li>
<li>To meet legal obligations, such as keeping payment records.</li>
</ul>
<p>We do not sell your personal data, do not use it for advertising, and do not show third-party ads.</p>

<h2 id="see">3. What other people can see</h2>
<ul>
<li><strong>Everyone</strong> can see a pro’s name, photo, services, prices, working hours, rating, reviews, work photos and an approximate distance (deliberately rounded so a pro’s exact location can’t be worked out).</li>
<li><strong>Photos a pro takes of a finished job</strong> also show on the pro’s public profile, marked “From a FixMate job”, without your name or address. If a photo shows something in your home you want private, ask the pro to delete it or <a href="/contact">write to us</a>.</li>
<li><strong>A pro</strong> sees the customer’s name, the booking details, the visit address, and any photos, videos or voice note added to the booking, once a booking is made with them. Photos, videos and voice notes on a custom request can be seen by the pros nearby who can quote for it, so don’t show or say your address in them.</li>
<li><strong>Phone numbers and UPI IDs are never shown</strong> between customers and pros. You talk and pay inside FixMate. One exception: if you book for someone else, the pro sees the name and phone number you gave for that person, only while the job is open.</li>
<li><strong>Earlier FixMate work at your home</strong> (what was done and when, without prices or other pros’ names) is shown to a pro you book. You can switch this off in the app.</li>
<li><strong>While a pro is on the way</strong>, the customer of that visit sees the pro’s live location and distance. It stops when the job starts. A “share the visit” link shows family the pro’s name, the service, the status and (only while on the way) the location — never phone numbers, the address or prices.</li>
<li><strong>Identity check details</strong> are seen only by FixMate staff reviewing them. Some checks are decided automatically; if you think a result is wrong, <a href="/contact">contact us</a>. Other people see just the Verified badge.</li>
</ul>

<h2 id="share">4. Who we share data with</h2>
<p>We share data only with service providers that run parts of FixMate for us, under their terms for handling data. OpenStreetMap is a public service, so it gets only a map point:</p>
<table>
<tr><th>Provider</th><th>What for</th><th>Data</th></tr>
<tr><td>Google Firebase (Authentication, Cloud Messaging, Crashlytics, Analytics)</td><td>Sign-in, push notifications, crash reports, anonymous usage statistics</td><td>Email, Google account ID, device token, crash and usage data</td></tr>
<tr><td>Google Cloud Vision</td><td>Reading the printed text on an ID photo, when automatic checks are on</td><td>The ID photo. The face comparison runs on our own server; your selfie is not sent.</td></tr>
<tr><td>Google (call connection)</td><td>Helping two phones find each other for an in-app call</td><td>Your internet (IP) address. The call itself normally goes straight between the two phones, so each phone also learns the other’s IP address.</td></tr>
<tr><td>Razorpay</td><td>Processing payments and refunds</td><td>Amount, name, email, phone number if you added one; your payment details go directly to Razorpay</td></tr>
<tr><td>Render (servers) and Neon (database)</td><td>Hosting the FixMate service and storing its data</td><td>All service data, stored encrypted at rest</td></tr>
<tr><td>Brevo</td><td>Sending emails, such as codes, reminders and account notices</td><td>Name, email address and the text of the email</td></tr>
<tr><td>MSG91</td><td>Texting the code that confirms a phone number</td><td>Phone number and the code</td></tr>
<tr><td>OpenStreetMap services (Nominatim, Overpass)</td><td>Turning a map point into a street or building name</td><td>The map point only — not your name or account</td></tr>
<tr><td>Google Play</td><td>Distributing the app</td><td>As described in Google’s own privacy policy</td></tr>
</table>
<p>Some providers process data outside India (for example in Singapore or the United States) with appropriate safeguards. We may also disclose data when required by law or to protect people’s safety.</p>

<h2 id="keep">5. How long we keep data</h2>
<ul>
<li>Account, profile and location: while your account is active. A pro’s live location is kept only while they are on the way and is cleared when the job starts.</li>
<li>ID photos, Aadhaar photos and selfies: only until the check is approved or rejected, then deleted. The result (name, type of ID, birth year, gender, last 4 digits, match scores) stays while your account is active and is deleted with it.</li>
<li>Photos, videos and voice notes the customer adds to a booking or request: 60 days after it ends, or longer while a problem with that job is still open.</li>
<li>Photos on a pro’s profile, including photos of finished jobs: until the pro deletes them or their account.</li>
<li>Records of calls: with the booking they belong to. The technical data that connects a call is deleted about an hour after it ends.</li>
<li>Bookings, chat messages and reviews: while your account is active; after deletion they are anonymised (see below).</li>
<li>Payment and payout records: as long as Indian tax and accounting laws require (generally up to 8 years).</li>
<li>Crash reports and analytics: up to 90 days (Crashlytics) and 14 months (Analytics).</li>
</ul>

<h2 id="delete">6. Deleting your account</h2>
<p>You can delete your account any time in the app: <strong>Account → Settings → Delete account</strong>. You can also ask us by email — see the <a href="/delete-account">account deletion page</a>. If a job, a payment, a withdrawal or a help case is still open, we accept your request and finish it as soon as that is settled. When your account is deleted we sign you out on every device and remove your name, email, phone number, photo, saved addresses, the names and numbers of people you booked for, voice notes, home items, sign-in methods, push tokens, saved pros, pro profile, services, work photos and identity check. Bookings (with the visit address), messages, photos sent in chat and reviews stay for the other person, shown as from “Deleted user”, and payment records are kept only as long as the law requires.</p>

<h2 id="rights">7. Your rights and choices</h2>
<ul>
<li>See and edit your profile in the app at any time.</li>
<li>Ask us for a summary of your data, to correct it, or to delete it.</li>
<li>Withdraw consent for location or notifications any time in your phone’s settings.</li>
<li>Nominate someone to exercise your rights if you can’t, and complain to our Grievance Officer (below) or to the Data Protection Board of India.</li>
</ul>

<h2>8. Children</h2>
<p>FixMate is only for people aged 18 and over. We don’t knowingly collect data from children; if you think a child has an account, contact us and we will delete it.</p>

<h2 id="security">9. Security</h2>
<p>All traffic is encrypted with HTTPS. Passwords are handled by Google Firebase Authentication and are never stored by us in readable form. Access to our systems is limited to what is needed to run the service, and we regularly review our code for security issues. No system is perfectly secure; if we learn of a breach affecting you we will tell you and the authorities as the law requires.</p>

<h2>10. Changes</h2>
<p>If we change this policy we’ll update the date above, and tell you in the app for important changes.</p>

<h2 id="contact">11. Contact and Grievance Officer</h2>
<p>FixMate Support, Tamil Nadu, India · <a href="mailto:{EMAIL}">{EMAIL}</a><br>We reply within 7 days and resolve grievances within 30 days.</p>
''')

# ---------------- Delete account ----------------
doc("delete-account.html","Delete your account","How to delete your FixMate account and data, what is deleted, and what is kept.","Delete your FixMate account",f'''
<p>You can delete your FixMate account and its personal data at any time, from the app or by email. Deleting is permanent.</p>

<h2>Option 1 · In the app</h2>
<ol class="howto">
<li>Open FixMate and sign in.</li>
<li>Tap <strong>Account</strong> in the bottom bar, then <strong>Settings</strong>.</li>
<li>Tap <strong>Delete account</strong> and confirm.</li>
</ol>
<p>If nothing is open, your account is deleted straight away and you are signed out on all your devices.</p>
<p>If you still have a job in progress, a recurring plan, a payment to make, money in your pro wallet, a withdrawal on its way or an open help case, the app shows you what it is. We keep your request, stop new work, and delete the account by itself as soon as everything is settled. You can take the request back until then.</p>

<h2>Option 2 · By email (if you no longer have the app)</h2>
<p>Email <a href="mailto:{EMAIL}?subject=Delete%20my%20FixMate%20account&body=Please%20delete%20my%20FixMate%20account.%0A%0AEmail%20address%20on%20the%20account%3A%20">{EMAIL}</a> from the email address on your account, with the subject “Delete my FixMate account”. We confirm it’s you and delete the account within 7 days, or once anything still open is settled, then reply to confirm.</p>

<h2>What is deleted</h2>
<ul>
<li>Your name, email address, phone number and profile photo</li>
<li>Your saved addresses, home items and saved pros</li>
<li>The names and phone numbers of people you booked for</li>
<li>Your voice notes, and your identity check</li>
<li>Your sign-in (email/password or Google) and all active sessions</li>
<li>Your push-notification tokens</li>
<li>If you were a pro: your pro profile, services, prices, working hours and work photos — you stop appearing in search immediately</li>
</ul>

<h2>What is kept, and for how long</h2>
<ul>
<li><strong>Bookings, chat messages, photos sent in chat and reviews</strong> you shared with other people stay for them, but your name and photo are replaced with “Deleted user”. A past booking keeps its visit address.</li>
<li><strong>Photos and videos of a problem</strong> are deleted 60 days after that booking ends.</li>
<li><strong>Payment and payout records</strong> are kept only as long as Indian tax and accounting laws require (generally up to 8 years), and then deleted.</li>
<li><strong>Crash reports and anonymous analytics</strong> never contain your name or contact details and expire on their own (up to 90 days and 14 months).</li>
</ul>
<div class="note">If you have money in your FixMate wallet, withdraw it before deleting your account, or <a href="/contact">contact us</a> about money you added yourself.</div>
''')

# ---------------- Terms ----------------
doc("terms.html","Terms of Service","The rules for using FixMate as a customer or a pro.","Terms of Service",f'''
<p>These terms are an agreement between you and FixMate (“FixMate”, “we”), which runs the FixMate app and website. By creating an account you agree to them. If you don’t agree, please don’t use FixMate.</p>
<h2>1. What FixMate is</h2>
<p>FixMate is a marketplace that connects people who need home services (“customers”) with independent professionals (“pros”). Pros are independent and are not our employees or agents. The service contract for a job is between the customer and the pro. We are not responsible for the quality, safety or legality of services, but we will help resolve problems reported through the app.</p>
<h2>2. Your account</h2>
<ul><li>You must be at least 18 and give accurate information.</li><li>Keep your sign-in secure; you are responsible for activity on your account.</li><li>One person, one account. You can use it both as a customer and as a pro.</li></ul>
<h2>3. Customers</h2>
<ul><li>Give a correct address and an honest description of the job.</li><li>Be present (or arrange access) at the booked time and treat pros with respect.</li><li>Pay the agreed price for completed work.</li></ul>
<h2>4. Pros</h2>
<ul><li>Only offer services you are qualified and legally allowed to do; you are responsible for any licences, insurance and taxes.</li><li>Show your real prices and availability, and honour bookings you accept.</li><li>Photos you add to a job also show on your public profile. Don’t photograph people, papers or anything private in a customer’s home.</li><li>Do your work safely and professionally, and respect customers’ homes and privacy.</li><li>Payments you receive through FixMate are added to your wallet and can be withdrawn to your UPI ID. Withdrawals are usually sent within 2 working days. If you change your UPI ID, withdrawals to the new one start after 24 hours, to protect you from fraud.</li><li>You must pass our identity check before you can take jobs.</li></ul>
<h2>5. Fees</h2>
<p>FixMate is free during our launch. If we introduce a booking fee for customers or a commission for pros, we will show it clearly in the app before you book or accept a job, and announce it at least 14 days before it starts.</p>
<h2>6. Payments</h2>
<p>Online payments are processed by Razorpay. By paying through FixMate you also agree to Razorpay’s terms. See our <a href="/refunds">refund and cancellation policy</a>.</p>
<h2>7. Things you must not do</h2>
<ul><li>Break the law, harass, threaten or discriminate against anyone.</li><li>Post false reviews, fake bookings or misleading profiles.</li><li>Ask for or share phone numbers or payment details to take jobs off FixMate in order to avoid fees.</li><li>Try to access other people’s data, disrupt the service, or reverse engineer or scrape it.</li></ul>
<p>We may remove content, suspend or close accounts that break these terms.</p>
<h2>6a. Visits, extra charges and payment</h2>
<ul>
<li><strong>Start code.</strong> When a pro confirms, the customer gets a 4-digit start code. The pro must enter it to start the job, so the customer knows it’s really them. Customers: never share the code before the pro is at your door.</li>
<li><strong>Extra charges.</strong> If a job needs parts or more work, the pro adds an extra charge in the app. It only counts once the customer approves it.</li>
<li><strong>Protected Payment.</strong> When online payments are on, customers can pay through FixMate from the moment the visit is confirmed. FixMate holds the money and releases it to the pro when the customer confirms the job is fixed, or automatically 48 hours after the pro finishes if the customer doesn’t report a problem. A cancelled or declined job is refunded in full.</li>
<li><strong>Not fixed.</strong> If the customer reports within 48 hours that the job isn’t fixed, the pro makes one free return visit and the payment stays on hold. If it still isn’t resolved, FixMate support reviews the job and decides.</li>
<li><strong>Stopping a job halfway.</strong> If a pro has started but can’t finish, they can ask in the app for part of the price for the work and parts already done. The customer sees the amount and what was done, and can agree or not. If the customer agrees, the job closes at that amount, which replaces the price, extra charges, urgent charge and tip. If the customer doesn’t agree, or doesn’t answer within 24 hours, FixMate looks at it and decides. Until then nothing more has to be paid, and money already paid in the app stays on hold. The pro can also go on and finish at the full price.</li>
<li><strong>Cash.</strong> If you pay the pro in cash, the pro records it and the customer confirms it in the app (it confirms itself after 48 hours). Cash jobs are not covered by FixMate refunds or payment protection.</li>
<li><strong>FixMate wallet.</strong> Customers can add money to a FixMate wallet by UPI or card and pay for jobs from it. Wallet payments follow Protected Payment: the money is held and released to the pro when the job is completed, and refunds for cancelled jobs go back to the wallet. Pros can also add money to their wallet. Each booking has an invoice showing the job price, approved extras, tips, FixMate’s commission and how it was paid.</li>
<li><strong>Custom requests.</strong> If the service you need isn’t listed, you can describe the job and pros nearby can send a price and a time. Pros see only your area until you choose one. Choosing a quote creates a normal booking at that price, and these terms apply to it.</li>
<li><strong>Tips</strong> are optional and go to the pro in full.</li>
<li><strong>Need it now.</strong> Pros who switch on “Available now” can be asked to come over as soon as possible. Arrival times shown in the app are estimates.</li>
<li><strong>SOS.</strong> During a visit either side can alert FixMate from the booking screen. In an emergency always call 112 first.</li>
<li><strong>Verified badge.</strong> Pros must confirm their identity, and customers can, with a photo of a government ID or Aadhaar offline e-KYC, plus a live selfie. The check is decided automatically or by FixMate staff. It confirms identity only; it is not a guarantee of the quality of the work.</li>
<li><strong>Recurring plans.</strong> You can book the same pro for regular visits. Each visit follows these terms, and the plan’s price, days and billing are shown before you agree. Either side can end a plan in the app.</li>
<li><strong>Booking for someone else.</strong> You can book for a family member or friend and give their name and phone number so the pro can reach them. Ask them first. You stay responsible for the booking and the payment.</li>
</ul>
<h2>6b. Unpaid jobs</h2>
<p>When online payments are on and a finished job or plan bill isn’t paid, we remind you first. After 7 days you can’t make new bookings or take new jobs, and recurring plans pause. After 14 days we send a final notice. After 30 days the account is suspended, and the same email or phone number can’t be used for a new one. Paying what is due lifts all of this straight away. If you think a bill is wrong, tell us in the app.</p>
<h2>6c. FixMate Promise</h2>
<ul>
<li><strong>Something's not right.</strong> Within 7 days of a completed job booked through FixMate, the customer can report a problem from the booking. The pro is asked to fix it free of charge. If it isn't sorted out, FixMate may refund what the customer paid in the app and take that amount back from the pro's FixMate wallet.</li>
<li><strong>Pro didn't come.</strong> If the job hasn't started 30 minutes after the booked time, the customer can report a no-show. The booking is cancelled and everything paid in the app (including any booking fee) is refunded. Repeated no-shows can lead to a pro's account being limited or closed.</li>
<li>The Promise covers jobs booked and paid through FixMate. It is not insurance for damage or injury.</li>
</ul>
<h2>6d. Referrals and free offers</h2>
<ul>
<li>Each account has an invite code. A new customer who joins with a code gets a discount (currently ₹50) on their first job paid in the app; the person who invited them gets the same when that first job is completed. Inviting a pro earns a bonus (currently ₹100) when that pro completes their first job.</li>
<li>Rewards are discounts paid by FixMate on jobs paid in the app. They can't be exchanged for cash (except pro bonuses, which go to the pro's FixMate wallet). One code per new account, used before its first completed job. Amounts can change and FixMate may cancel rewards gained through fake accounts or misuse.</li>
<li>When fees are on, a new customer's first 3 bookings have no booking fee, and a new pro's first 5 jobs have no commission.</li>
</ul>
<h2>7a. Keep it in FixMate</h2>
<p>For your safety and privacy, keep chats, calls and payments inside FixMate and don’t share your phone number, UPI ID or bank details. <strong>FixMate Support only covers jobs that were booked, discussed and paid through the app.</strong> Arrangements made outside the app (direct calls, cash deals, off-app payments) are not covered by support, refunds or dispute help.</p>
<h2>8. Liability</h2>
<p>FixMate is provided “as is”. To the extent the law allows, we are not liable for indirect losses, or for disputes, damage or injury arising from services agreed between customers and pros. Our total liability to you is limited to the fees you paid us in the 12 months before the claim. Nothing in these terms limits rights you have under Indian consumer law.</p>
<h2>9. Ending your account</h2>
<p>You can ask to delete your account at any time (<a href="/delete-account">how</a>). If a job, payment or help case is still open, it is deleted once that is settled.</p>
<h2>10. Changes and law</h2>
<p>We may update these terms and will tell you in the app about important changes. These terms are governed by the laws of India, and the courts of Tamil Nadu have jurisdiction.</p>
<h2>11. Contact</h2>
<p><a href="mailto:{EMAIL}">{EMAIL}</a></p>
''')

# ---------------- Refunds ----------------
doc("refunds.html","Refund & Cancellation Policy","When bookings can be cancelled and how refunds work on FixMate.","Refund & Cancellation Policy",f'''
<h2>Cancelling a booking</h2>
<ul>
<li><strong>Before the pro confirms:</strong> cancel free of charge from the booking screen.</li>
<li><strong>After the pro confirms:</strong> cancel free of charge up to 2 hours before the visit. Cancelling within 2 hours of the visit may mean any booking fee you paid is not refunded, because the pro has kept that time for you. The same applies if you cancel after the pro has arrived.</li>
<li><strong>If the pro says the job needs a different kind of pro,</strong> you can cancel free of charge and any booking fee is refunded.</li>
<li><strong>If the pro declines or cancels,</strong> or doesn’t respond in time, any booking fee is refunded in full, automatically.</li>
</ul>
<h2>Payments for the job (Protected Payment)</h2>
<p>You can pay through FixMate once the pro confirms the visit. We hold the money and release it to the pro only when the job is completed. If the booking is cancelled or declined before that, the full amount is refunded automatically. Extra charges count only after you approve them in the app. If you were charged for a job that didn’t happen, or charged twice, contact us within 7 days and we will refund you in full.</p>
<h2>If the job isn’t fixed</h2>
<p>After the pro finishes, the app asks if it’s fixed. If you say no within 48 hours, the pro has 48 hours to come back once, free of charge, and your payment stays on hold. If it still isn’t fixed, FixMate looks at it and decides, which can mean a full or part refund. If you don’t answer within 48 hours, the job counts as fixed and the money goes to the pro.</p>
<h2>If the pro stops halfway</h2>
<p>If a pro has started but can’t finish, they can ask for part of the price for the work already done. You decide in the app:</p>
<ul>
<li><strong>You agree:</strong> the job closes at that amount. Anything you paid in the app above it is refunded. If you paid more than that in cash, the pro gives the extra back to you in cash. If you paid less, you pay only what is left.</li>
<li><strong>You don’t agree, or don’t answer within 24 hours:</strong> FixMate looks at it and decides the amount. Until then you don’t have to pay anything more, and money already paid in the app stays on hold.</li>
</ul>
<h2>FixMate Promise refunds</h2>
<p>If a pro doesn't come, report it from the booking 30 minutes after the booked time: the booking is cancelled and everything you paid in the app is refunded automatically. If a completed job isn't right, report it within 7 days: the pro is asked to fix it free, and if it isn't sorted, FixMate can refund what you paid in the app. Referral discounts used on a refunded job are returned to your account.</p>
<h2>Wallet payments</h2>
<p>If you paid from your FixMate wallet, refunds for cancelled or declined jobs go back to your wallet instantly, where you can use them for your next booking. If you want money that you added to your wallet refunded to your bank, contact us and we’ll send it back to the original payment method.</p>
<h2>Cash payments</h2>
<p>If you pay the pro in cash, the pro records it and you confirm it in the app. Cash goes straight to the pro, so it isn’t covered by FixMate refunds — if something’s wrong, report it from the booking within 48 hours and we’ll look into it.</p>
<h2>Only in-app jobs are covered</h2>
<p>Refunds and dispute help apply only to bookings made and paid through FixMate. We can’t help with jobs or payments arranged outside the app.</p>
<h2>How refunds are paid</h2>
<p>Refunds go back to the original payment method through Razorpay. They are started within 2 working days of approval and usually reach your account within 5–7 working days, depending on your bank.</p>
<h2>Disputes about work quality</h2>
<p>If you’re unhappy with a job, first talk to the pro in the in-app chat. If that doesn’t resolve it, contact us within 7 days of the booking with the booking number and photos if possible. We review each case and may refund all or part of a payment made through FixMate.</p>
<h2>Contact</h2>
<p><a href="mailto:{EMAIL}">{EMAIL}</a> · we reply within 2 working days.</p>
''')

# ---------------- Contact ----------------
doc("contact.html","Contact","How to reach the FixMate team.","Contact us",f"""
<p>A real person reads every message. We reply within 2 working days.</p>
<dl class="contact">
<div><dt>Email</dt><dd><a href="mailto:{EMAIL}">{EMAIL}</a><br><span style="color:var(--ink-2)">Bookings, payments, your account, or working with us.</span></dd></div>
<div><dt>Grievance officer</dt><dd>FixMate Grievance Officer · <a href="mailto:{EMAIL}?subject=Grievance">{EMAIL}</a><br><span style="color:var(--ink-2)">Acknowledged within 24 hours, resolved within 15 days.</span></dd></div>
</dl>
<h2>Report a safety issue</h2>
<p>If you feel unsafe, call local emergency services first (<strong>112</strong> in India). Then tell us, with the booking number, and we’ll act quickly.</p>
<div class="note">FixMate Support can only help with jobs that were booked, discussed and paid through the app.</div>
""")

# ---------------- Service pages (one per service, no place names) ----------------
SERVICES=[
 ("plumber","Plumber","பிளம்பர்","Plumbing","leaking taps, blocked drains, pipe and tank repairs, bathroom fittings and water motors",["Tap or pipe leak","Blocked drain or sink","Overhead tank cleaning or float valve","New bathroom fittings","Water motor problems"]),
 ("electrician","Electrician","எலக்ட்ரீஷியன்","Electrical","wiring faults, switches and sockets, fans and lights, inverters and MCB trips",["Fan or light not working","Switch board or socket repair","Inverter and battery setup","MCB keeps tripping","New wiring for a room"]),
 ("carpenter","Carpenter","தச்சர்","Carpentry","furniture repair, doors and windows, locks, shelves and custom woodwork",["Door not closing or lock repair","Broken chair, table or bed","Wardrobe or kitchen cabinet hinges","Shelves and wall mounting","Custom woodwork"]),
 ("painter","Painter","பெயிண்டர்","Painting","interior and exterior painting, touch-ups and waterproofing",["Room repainting","Exterior walls","Damp patches and waterproofing","Touch-ups before a function","Gate and grill painting"]),
 ("home-cleaning","Home cleaning","வீடு சுத்தம்","Home Cleaning","deep cleaning of homes, kitchens, bathrooms and sofas",["Full home deep clean","Kitchen degreasing","Bathroom cleaning","Sofa and carpet cleaning","Before or after a function"]),
 ("ac-service","AC service & repair","ஏசி சர்வீஸ்","AC & Appliances","AC servicing, gas top-up, fridge, washing machine and RO repairs",["AC service before summer","AC not cooling","Washing machine repair","Fridge repair","RO water purifier service"]),
 ("pest-control","Pest control","பூச்சி கட்டுப்பாடு","Pest Control","cockroaches, termites, mosquitoes and bed bugs",["Cockroach treatment","Termite treatment","Mosquito control","Bed bugs","Before the monsoon"]),
 ("gardener","Gardener","தோட்டக்காரர்","Gardening","lawn care, hedge trimming, planting and garden clean-ups",["Lawn mowing","Hedge and tree trimming","New plants and pots","Garden clean-up","Regular maintenance"]),
 ("mason","Mason & tiling","கொத்தனார்","Masonry & Tiling","tiling, plastering, cracks and small civil work",["Broken floor or wall tiles","Wall cracks and plastering","Small construction work","Bathroom re-tiling","Compound wall repairs"]),
 ("cctv-installation","CCTV & Wi-Fi setup","சிசிடிவி நிறுவல்","CCTV & Networking","CCTV cameras, Wi-Fi, networking and smart home setup",["New CCTV cameras","CCTV not recording","Wi-Fi coverage at home","Network cabling","Video doorbell setup"]),
]
landing=[]
for skey,sname,sta,cat,what,jobs in SERVICES:
    fname=f"{skey}.html"; landing.append(skey)
    more=" · ".join(f'<a href="/{k}">{n}</a>' for k,n,_,_,_,_ in SERVICES if k!=skey)
    joblist="".join(f"<li>{j}</li>" for j in jobs)
    page(fname,f"{sname} near you · Book on FixMate",
f"Book a {sname.lower()} near you on FixMate: see real prices and reviews, book a time, pay safely in the app.",
f"""<section class="err" style="text-align:left"><div class="wrap" style="max-width:760px">
<p class="kicker" style="margin-bottom:10px">{cat}</p>
<h1>{sname} near you</h1>
<p class="lead">Need help with {what}? FixMate shows you pros near you — their prices, reviews from real bookings and when they're free. Book a time, chat in the app and pay safely. Your phone number stays private.</p>
<div class="actions" style="margin:22px 0"><a class="btn primary" href="/#early-access">Get the FixMate app <span class="arr">→</span></a></div>
<h2>Common {cat.lower()} jobs</h2><ul>{joblist}</ul>
<h2>Why book through FixMate</h2><ul>
<li><b>Real prices up front.</b> Each pro sets their own price, and you see it before you book.</li>
<li><b>Start code.</b> You get a 4-digit code, so you know it's really your pro at the door.</li>
<li><b>Pay safely.</b> Pay in the app by UPI or card — FixMate holds the money until the job is done. Cash works too.</li>
<li><b>FixMate Promise.</b> Free fix within 7 days if something isn't right. Pro didn't come? Full refund.</li>
<li><b>Can't find what you need?</b> Post a request and pros nearby send you quotes.</li>
</ul>
<h2>Are you a {sname.lower()}?</h2>
<p>Join FixMate for free, set your own prices and get jobs from customers near you. Your first 5 jobs have no commission.</p>
<p style="margin-top:28px;color:var(--muted,#5b6763);font-size:15px">Other services: {more}</p>
</div></section>
""")
# Index of all service pages
rows="".join(f'<li><a href="/{k}"><b>{n}</b></a> — {w}</li>' for k,n,_,_,w,_ in SERVICES)
page("services.html","Home services near you · FixMate","Plumbers, electricians, cleaners, carpenters, painters, AC technicians and more — book trusted pros near you on FixMate.",
f'<section class="err" style="text-align:left"><div class="wrap" style="max-width:760px"><h1>Home services near you</h1><p class="lead">Book trusted pros near you. Don\'t see your service? Pros offer many more — or post a request and get quotes.</p><ul>{rows}</ul></div></section>\n')
landing.append("services")

# ---------------- 404, robots, sitemap ----------------
page("404.html","Page not found · FixMate","This page doesn't exist.",'<section class="err"><div class="wrap"><span class="code">404</span><h1>This page has moved, or never existed.</h1><p>Check the address, or head back to the home page.</p><a class="btn primary" href="/">Back to FixMate <span class="arr">→</span></a></div></section>\n')
open(os.path.join(D,"robots.txt"),"w").write("User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: https://fixmateworks.com/sitemap.xml\n")
urls=["","privacy","terms","refunds","delete-account","contact"]+landing
open(os.path.join(D,"sitemap.xml"),"w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+"".join(f"  <url><loc>https://fixmateworks.com/{u}</loc></url>\n" for u in urls)+"</urlset>\n")
open(os.path.join(D,"README.md"),"w").write("""# FixMate website

Static site for [fixmateworks.com](https://fixmateworks.com): the landing page, privacy policy, terms, refund policy,
account-deletion page (linked from Google Play) and contact page. Hosted on GitHub Pages (custom domain in `CNAME`).

- Pages: `index.html`, `privacy.html`, `terms.html`, `refunds.html`, `delete-account.html`, `contact.html`, `404.html`
- Styles: `assets/style.css`; fonts self-hosted in `assets/fonts` (Bricolage Grotesque, Instrument Sans, SIL OFL). No trackers or third-party requests.
- Generated by `tools/site.py`.
- Edit a page, commit and push to `main`: GitHub Pages republishes in about a minute.

URLs for Google Play Console:
- Privacy policy: https://fixmateworks.com/privacy
- Account deletion: https://fixmateworks.com/delete-account

## Admin website (`/admin`)

A separate sign-in area for the FixMate super admin and admins at https://fixmateworks.com/admin/login. The rest of the
site is unchanged and still has no sign-in. Files: `admin/` (`login/index.html`, `index.html`, `admin.js`, `login.js`,
`dashboard.js`, `admin.css`, `config.js`); written by hand, not by `tools/site.py`. Search engines are told to skip it
(`noindex` and `robots.txt`).

How it works: the admin picks the server (Live or Staging; each has its own Firebase project and accounts) and signs in
with Google or email and password through Firebase. The page trades that sign-in for a FixMate session at
`POST /api/v1/auth/admin/firebase`, which lets in existing admins only and never creates an account. Every admin API call
is checked on the server; the Live, Orders, Payments and Wallets tabs also need live-tracking access, which the super
admin gives or takes away on the Admins tab. "Forgot password?" sends Firebase's reset email (it also lets a Google-only
admin add a password). Sessions live in the browser tab only (sessionStorage).

The page needs Google's Firebase sign-in script (www.gstatic.com) and calls the FixMate server. Nothing else is loaded.

Setup (`admin/config.js` holds each server's URL and public Firebase web settings):
1. Firebase console > Authentication > Settings > Authorized domains: `fixmateworks.com` and `www.fixmateworks.com`
   (needed for Google sign-in; email sign-in works without it).
2. The server must allow the site's origin: `CORS_HOSTS` (the server defaults to fixmateworks.com when it's unset).
3. The server must have the admin routes (`/auth/admin/firebase`, `/admin/live`); release the server before relying on Live.
""")
print("ok", sorted(os.listdir(D)))
