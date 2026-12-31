/*
  STARTER ABOUT PAGE (offline fallback and the seed imported into Firestore "about" collection).
  Live text is edited in the content editor (About tab). The review count and the
  "Show the first-launch notice" button are added by the app automatically.
*/
window.NCC = window.NCC || {};
NCC.about = [
  { id: "intro", order: 0, h: "About the toolkit",
    html: `<p>An educational resource for trainees, nurses, advanced practice providers and consultants caring for patients with acute neurological illness, developed first for India and open to learners everywhere.</p>` },
  { id: "disclaimer", order: 1, h: "Disclaimer",
    html: `<p>For education only. This toolkit does not provide medical advice, does not replace clinical judgement, and is not a substitute for institutional protocols or the full guidelines cited. Verify all drug doses against the current product information and your local formulary.</p>` },
  { id: "privacy", order: 2, h: "Privacy",
    html: `<p>The toolkit does not collect names, logins, email addresses or patient information. Quiz progress, answers, bookmarks, reading progress and text size are stored only in this browser on this device; clearing browser data removes them.</p>
<p>Visits and use of the educational content are tracked anonymously to support outreach and engagement analysis:</p>
<ul>
  <li>A visit counter in Google Firebase records how many times the toolkit is opened, which sections are viewed, and the device's time-zone setting.</li>
  <li>The visitor's country is looked up once (via geojs.io) and added to a list of countries reached.</li>
  <li>Google Analytics records anonymous usage (screens viewed, device type, approximate location), with Google signals and advertising features turned off.</li>
</ul>
<p>None of these collect names, emails or logins, and they cannot be linked to an individual learner. As with any website, these services receive the connection details (IP address) needed to deliver and count the visit. Reference details are looked up from PubMed (US National Library of Medicine).</p>` },
  { id: "offline", order: 3, h: "Offline use",
    html: `<p>After the first visit, the toolkit works without an internet connection. To install it, choose <em>Add to Home screen</em> or <em>Install app</em> from the browser menu.</p>` },
  { id: "credits", order: 4, h: "Credits",
    html: `<p class="muted">Typeface: Mukta by Ek Type, SIL Open Font License 1.1.</p>` }
];
