const { useState, useEffect, useMemo } = React;
const html = htm.bind(React.createElement);

const STORAGE_KEY = "mdic_appointments_demo_v1";

const DEFAULT_SEED = [
  {
    id: "APT-1001",
    name: "Rajesh Sawant",
    phone: "98204 51209",
    treatment: "Dental Implants",
    preferredDate: "2026-12-06",
    timeSlot: "11:00 AM",
    notes: "Missing lower molar, wants painless implant consult",
    status: "Confirmed",
    source: "Website Form",
    createdAt: "2026-12-05T09:15:00.000Z",
  },
  {
    id: "APT-1002",
    name: "Meera Deshmukh",
    phone: "98192 77340",
    treatment: "Gum / CO2 Laser Treatment",
    preferredDate: "2026-12-06",
    timeSlot: "04:30 PM",
    notes: "Gum bleeding and sensitivity consultation",
    status: "Pending",
    source: "Website Form",
    createdAt: "2026-12-05T11:40:00.000Z",
  },
  {
    id: "APT-1003",
    name: "Vikram Patwardhan",
    phone: "99208 31045",
    treatment: "Full Mouth Rehabilitation",
    preferredDate: "2026-12-07",
    timeSlot: "12:00 PM",
    notes: "Referred from Chembur East, prefers Dr. Nilesh Jadhav",
    status: "Pending",
    source: "Website Form",
    createdAt: "2026-12-05T12:20:00.000Z",
  },
  {
    id: "APT-1004",
    name: "Ananya Iyer",
    phone: "98211 64092",
    treatment: "Smile Correction / Orthodontics",
    preferredDate: "2026-12-05",
    timeSlot: "05:30 PM",
    notes: "Aligner & smile design enquiry",
    status: "Completed",
    source: "Walk-In",
    createdAt: "2026-12-04T14:10:00.000Z",
  },
];

const TREATMENTS = [
  "Dental Implants",
  "Full Mouth Rehabilitation",
  "Gum / CO2 Laser Treatment",
  "Root Canal / Pain Relief",
  "Smile Correction / Orthodontics",
  "General Consultation",
];

const TREATMENT_CARDS = [
  {
    tag: "Core Specialty",
    title: "Dental Implants",
    cta: "Book Implant Consult",
    featured: true,
    desc: "Permanent, natural-feeling replacements for single or multiple missing teeth, including bone grafting and ridge regeneration.",
  },
  {
    tag: "Complete Care",
    title: "Full Mouth Rehabilitation",
    cta: "Plan Full Rehab",
    featured: false,
    desc: "Restore full chewing comfort and facial balance with custom implant-supported bridges, crowns, and bite alignment.",
  },
  {
    tag: "Periodontics",
    title: "Gum / CO2 Laser Treatment",
    cta: "Enquire About Laser Care",
    featured: false,
    desc: "Minimally invasive CO₂ laser therapy, non-surgical periodontal treatment, gum grafting, and cosmetic crown lengthening.",
  },
  {
    tag: "Endodontics",
    title: "Root Canal / Pain Relief",
    cta: "Book Pain Relief Slot",
    featured: false,
    desc: "Calm, gentle root canal therapy and wisdom tooth surgery backed by low-radiation digital radiography.",
  },
  {
    tag: "Aesthetics",
    title: "Smile Correction / Orthodontics",
    cta: "Explore Smile Options",
    featured: false,
    desc: "Tailored smile makeovers, orthodontic alignment consultations, and aesthetic ceramic restorations.",
  },
  {
    tag: "Urgent & Preventive",
    title: "General Consultation",
    cta: "Schedule Checkup",
    featured: false,
    desc: "Digital X-ray diagnosis, routine dental hygiene, and priority same-day care for sudden tooth or jaw pain.",
  },
];

const FAQS = [
  {
    q: "Are dental implant procedures painful?",
    a: "No. Dental implant placement is done under effective local anaesthesia with gentle surgical protocols. Most patients report minimal discomfort—often less than a routine extraction—and recover comfortably with simple post-care guidance.",
  },
  {
    q: "How long does a dental implant take from start to finish?",
    a: "The implant placement itself usually takes 30–60 minutes per tooth. Depending on bone health and whether bone grafting is required, the final custom crown is placed after healing so the implant integrates securely.",
  },
  {
    q: "Do you handle urgent dental or jaw pain appointments?",
    a: "Yes. Call us directly at +91 98202 53856 or submit an urgent slot request during clinic hours (Monday–Saturday, 10:00 AM – 8:00 PM) and our Chembur desk prioritizes same-day pain relief.",
  },
  {
    q: "Where is Mumbai Dental Implant Centre located in Chembur East?",
    a: "We are at 301, Shubham Flora, Opposite Chembur Police Station, Besides Basant Park, Chembur East, Mumbai 400071—easily reachable from Chembur Naka and Diamond Garden.",
  },
];

const TIME_SLOTS = ["10:30 AM", "12:00 PM", "04:30 PM", "06:00 PM", "07:15 PM"];

const MAPS_URL =
  "https://maps.google.com/?q=301+Shubham+Flora+Opposite+Chembur+Police+Station+Besides+Basant+Park+Chembur+East+Mumbai+400071";

function computeStats(items) {
  return {
    total: items.length,
    pending: items.filter((a) => a.status === "Pending").length,
    confirmed: items.filter((a) => a.status === "Confirmed").length,
    completed: items.filter((a) => a.status === "Completed").length,
    implants: items.filter((a) => String(a.treatment).toLowerCase().includes("implant")).length,
  };
}

function loadLocalAppointments() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SEED));
  return DEFAULT_SEED;
}

function saveLocalAppointments(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {}
}

function buildClinicWhatsappUrl(appt) {
  const lines = [
    "Hello Mumbai Dental Implant Centre, I would like to confirm my appointment request:",
    `Booking ID: ${appt.id}`,
    `Name: ${appt.name}`,
    `Mobile: ${appt.phone}`,
    `Treatment: ${appt.treatment}`,
    `Date & Slot: ${appt.preferredDate} at ${appt.timeSlot}`,
  ];
  if (appt.notes) lines.push(`Note: ${appt.notes}`);
  return `https://wa.me/919820253856?text=${encodeURIComponent(lines.join("\n"))}`;
}

function buildPatientConfirmWhatsappUrl(appt) {
  const digits = String(appt.phone || "").replace(/\D/g, "");
  const formattedPhone = digits.length === 10 ? `91${digits}` : digits;
  const text = `Hello ${appt.name}, your ${appt.treatment} consultation at Mumbai Dental Implant Centre (Chembur East) is confirmed for ${appt.preferredDate} at ${appt.timeSlot}. Location: 301 Shubham Flora, Opp. Chembur Police Station.`;
  return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(text)}`;
}

/* Crisp Inline SVG Icons */
const ToothIcon = () => html`
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M7 4c-2.5 0-4 2-4 5 0 3.2 1.8 5.2 2.5 8.5.4 1.8 1.1 3 2.2 3 1 0 1.4-1.2 1.8-3 .4-1.6 1-2.5 2.5-2.5s2.1.9 2.5 2.5c.4 1.8.8 3 1.8 3 1.1 0 1.8-1.2 2.2-3C19.2 14.2 21 12.2 21 9c0-3-1.5-5-4-5-1.7 0-3 .8-5 .8S8.7 4 7 4z" />
  </svg>
`;

const PinIcon = () => html`
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
`;

const ClockIcon = () => html`
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
`;

const PhoneIcon = () => html`
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
`;

const ShieldIcon = () => html`
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
`;

const UsersIcon = () => html`
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
`;

const CalendarIcon = () => html`
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
`;

const WhatsappIcon = () => html`
  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12.03 2c-5.51 0-9.98 4.47-9.98 9.98 0 1.76.46 3.48 1.33 4.99L2 22l5.15-1.35a9.95 9.95 0 0 0 4.88 1.27h.01c5.51 0 9.98-4.47 9.98-9.98S17.54 2 12.03 2zm5.8 14.17c-.24.68-1.42 1.31-1.97 1.39-.51.07-1.15.1-1.85-.12-.43-.14-.98-.32-1.69-.62-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.6-.37.8-.37h.58c.19 0 .44-.07.69.52.26.62.88 2.14.96 2.3.08.16.13.34.03.55-.1.2-.15.33-.3.5-.15.18-.32.39-.45.53-.15.15-.31.32-.13.62.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.68-.15.28.1 1.77.84 2.07.99.3.15.5.22.58.35.07.12.07.72-.17 1.4z" />
  </svg>
`;

const InstagramIcon = () => html`
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
`;

const FacebookIcon = () => html`
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.56c0-.93.26-1.56 1.59-1.56h1.7V4.14c-.3-.04-1.31-.14-2.49-.14-2.46 0-4.15 1.5-4.15 4.26v2.34H7.36v3.2h2.79V22h3.35z" />
  </svg>
`;

const XIcon = () => html`
  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
`;

function App() {
  const [viewMode, setViewMode] = useState("patient");
  const [appointments, setAppointments] = useState([]);
  const [apiOnline, setApiOnline] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetch("/api/appointments");
        if (!res.ok) throw new Error("API unavailable");
        const data = await res.json();
        if (active && Array.isArray(data.appointments)) {
          setAppointments(data.appointments);
          setApiOnline(true);
          setLoading(false);
          return;
        }
      } catch {}
      if (active) {
        setAppointments(loadLocalAppointments());
        setApiOnline(false);
        setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => computeStats(appointments), [appointments]);

  async function createAppointment(payload) {
    if (apiOnline) {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create appointment.");
      setAppointments((prev) => [data.appointment, ...prev]);
      return data.appointment;
    }

    const created = {
      id: `APT-${1001 + appointments.length + Math.floor(Math.random() * 90)}`,
      name: payload.name.trim(),
      phone: payload.phone.trim(),
      treatment: payload.treatment,
      preferredDate: payload.preferredDate,
      timeSlot: payload.timeSlot,
      notes: (payload.notes || "").trim(),
      status: payload.status || "Pending",
      source: payload.source || "Website Form",
      createdAt: new Date().toISOString(),
    };
    const updated = [created, ...appointments];
    setAppointments(updated);
    saveLocalAppointments(updated);
    return created;
  }

  async function updateStatus(id, status) {
    if (apiOnline) {
      const res = await fetch(`/api/appointments/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const data = await res.json();
        setAppointments((prev) => prev.map((a) => (a.id === id ? data.appointment : a)));
      }
      return;
    }
    const updated = appointments.map((a) => (a.id === id ? { ...a, status } : a));
    setAppointments(updated);
    saveLocalAppointments(updated);
  }

  async function deleteAppointment(id) {
    if (apiOnline) {
      const res = await fetch(`/api/appointments/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (res.ok) {
        setAppointments((prev) => prev.filter((a) => a.id !== id));
      }
      return;
    }
    const updated = appointments.filter((a) => a.id !== id);
    setAppointments(updated);
    saveLocalAppointments(updated);
  }

  async function resetDemoData() {
    if (apiOnline) {
      const res = await fetch("/api/appointments/reset", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setAppointments(data.appointments);
      }
      return;
    }
    setAppointments(DEFAULT_SEED);
    saveLocalAppointments(DEFAULT_SEED);
  }

  return html`
    <div>
      <div className="pitch-bar">
        <div className="container pitch-bar-inner">
          <div className="pitch-brand">
            <span className="pitch-tag">DEMO</span>
            <span>Mumbai Dental Implant Centre · Option 2 Portal</span>
          </div>
          <div className="pitch-tabs" role="tablist" aria-label="Demo Views">
            <button
              type="button"
              className=${`pitch-tab ${viewMode === "patient" ? "active" : ""}`}
              onClick=${() => setViewMode("patient")}
            >
              1. Patient Website
            </button>
            <button
              type="button"
              className=${`pitch-tab ${viewMode === "dashboard" ? "active" : ""}`}
              onClick=${() => setViewMode("dashboard")}
            >
              2. Front-Desk Dashboard
              <span className="count-pill">${stats.pending}</span>
            </button>
            <button
              type="button"
              className=${`pitch-tab ${viewMode === "pitch" ? "active" : ""}`}
              onClick=${() => setViewMode("pitch")}
            >
              3. Before vs After Pitch
            </button>
          </div>
        </div>
      </div>

      ${viewMode === "patient" &&
      html`<${PatientSiteView}
        onCreate=${createAppointment}
        onOpenDashboard=${() => {
          setViewMode("dashboard");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />`}

      ${viewMode === "dashboard" &&
      html`<${FrontDeskDashboard}
        appointments=${appointments}
        stats=${stats}
        loading=${loading}
        apiOnline=${apiOnline}
        onUpdateStatus=${updateStatus}
        onDelete=${deleteAppointment}
        onCreate=${createAppointment}
        onReset=${resetDemoData}
      />`}

      ${viewMode === "pitch" &&
      html`<${PitchComparisonView}
        onTryPatient=${() => setViewMode("patient")}
        onTryDashboard=${() => setViewMode("dashboard")}
      />`}
    </div>
  `;
}

function PatientSiteView({ onCreate, onOpenDashboard }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [treatment, setTreatment] = useState(TREATMENTS[0]);
  const [preferredDate, setPreferredDate] = useState("2026-12-06");
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedAppt, setSubmittedAppt] = useState(null);

  function selectTreatmentAndScroll(chosen) {
    setTreatment(chosen);
    setSubmittedAppt(null);
    const el = document.getElementById("book");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const digits = phone.replace(/\D/g, "");
    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (digits.length < 10) {
      setError("Please enter a valid 10-digit mobile or WhatsApp number.");
      return;
    }
    setSubmitting(true);
    try {
      const created = await onCreate({
        name,
        phone,
        treatment,
        preferredDate,
        timeSlot,
        notes,
        source: "Website Form",
      });
      setSubmittedAppt(created);
      setName("");
      setPhone("");
      setNotes("");
    } catch (err) {
      setError(err.message || "Could not submit booking.");
    } finally {
      setSubmitting(false);
    }
  }

  return html`
    <div id="top">
      <div className="top-bar">
        <div className="container top-bar-inner">
          <div className="top-bar-left">
            <a href=${MAPS_URL} target="_blank" rel="noopener noreferrer" className="top-link">
              <${PinIcon} />
              <span>Chembur East, Mumbai 400071</span>
            </a>
            <span className="top-divider" aria-hidden="true">|</span>
            <span className="top-hours">
              <${ClockIcon} />
              <span>Mon–Sat: 10:00 AM – 8:00 PM · Sun: Closed</span>
            </span>
          </div>
          <a href="tel:+919820253856" className="top-phone">
            <${PhoneIcon} />
            <span>+91 98202 53856</span>
          </a>
        </div>
      </div>

      <header className="site-header">
        <div className="container nav-inner">
          <a href="#top" className="brand">
            <div className="brand-mark"><${ToothIcon} /></div>
            <div>
              <span className="brand-title">Mumbai Dental Implant Centre</span>
              <span className="brand-subtitle">Implantology & Periodontics · Chembur East</span>
            </div>
          </a>

          <nav className="desktop-nav" aria-label="Primary Navigation">
            <a href="#treatments">Treatments</a>
            <a href="#doctors">Doctors</a>
            <a href="#reviews">Reviews</a>
            <a href="#faq">FAQs</a>
            <a href="#location">Location</a>
          </nav>

          <div className="nav-actions">
            <a href="#book" className="btn btn-primary btn-sm">Book Consultation</a>
            <button
              type="button"
              className="menu-toggle"
              aria-expanded=${mobileMenuOpen}
              aria-label="Toggle clinic menu"
              onClick=${() => setMobileMenuOpen((prev) => !prev)}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>

        ${mobileMenuOpen &&
        html`
          <div className="mobile-nav">
            <a href="#treatments" onClick=${() => setMobileMenuOpen(false)}>Treatments</a>
            <a href="#doctors" onClick=${() => setMobileMenuOpen(false)}>Our Doctors</a>
            <a href="#reviews" onClick=${() => setMobileMenuOpen(false)}>Patient Reviews</a>
            <a href="#faq" onClick=${() => setMobileMenuOpen(false)}>FAQs</a>
            <a href="#location" onClick=${() => setMobileMenuOpen(false)}>Clinic & Timings</a>
            <div className="mobile-nav-ctas">
              <a href="#book" className="btn btn-primary btn-full" onClick=${() => setMobileMenuOpen(false)}>
                Book Consultation
              </a>
              <a href="tel:+919820253856" className="btn btn-outline btn-full">
                Call +91 98202 53856
              </a>
            </div>
          </div>
        `}
      </header>

      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="rating-pill">
              <span className="stars" aria-label="5 out of 5 stars">★★★★★</span>
              <span><strong>5.0 / 5</strong> · 25+ Verified Google Reviews</span>
            </div>
            <h1>Painless Dental Implants & Specialist Gum Care in Chembur.</h1>
            <p className="hero-lead">
              Restore your smile with precision dental implant surgery, full-mouth rehabilitation, CO₂
              laser periodontal care, and gentle root canal treatments in a calm, sterilized Chembur East
              clinic.
            </p>
            <div className="hero-ctas">
              <a href="#book" className="btn btn-primary btn-lg">Book Appointment Slot →</a>
              <a
                href="https://wa.me/919820253856?text=Hello%20Mumbai%20Dental%20Implant%20Centre%2C%20I%20would%20like%20to%20book%20a%20consultation."
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg"
              >
                <${WhatsappIcon} />
                <span>WhatsApp Clinic</span>
              </a>
            </div>
            <div className="hero-trust-row">
              <div className="trust-item"><span className="trust-dot"></span>Strict 4-Step Sterilization</div>
              <div className="trust-item"><span className="trust-dot"></span>Digital Radiography On-Site</div>
              <div className="trust-item"><span className="trust-dot"></span>Besides Basant Park, Chembur East</div>
            </div>
          </div>

          <aside className="hero-card" aria-label="Clinic Quick Overview">
            <span className="badge-soft">Chembur East Specialist Clinic</span>
            <h2>Why Patients Choose Us</h2>
            <ul className="clinic-highlights">
              <li>
                <div className="icon-box"><${ShieldIcon} /></div>
                <div>
                  <strong>Painless Implant Protocols</strong>
                  <p>Guided implant placement & bone regeneration built around patient comfort.</p>
                </div>
              </li>
              <li>
                <div className="icon-box"><${UsersIcon} /></div>
                <div>
                  <strong>Experienced Specialist Team</strong>
                  <p>Led by Dr. Nilesh Jadhav & Dr. Shweta Jadhav with transparent treatment plans.</p>
                </div>
              </li>
              <li>
                <div className="icon-box"><${CalendarIcon} /></div>
                <div>
                  <strong>Flexible Slot Scheduling</strong>
                  <p>Mon–Sat, 10:00 AM – 8:00 PM, directly opposite Chembur Police Station.</p>
                </div>
              </li>
            </ul>
            <div className="hero-card-footer">
              <div>
                <span className="mini-label">Direct Clinic Desk</span>
                <a href="tel:+919820253856" className="mini-phone">+91 98202 53856</a>
              </div>
              <a href="#location" className="text-link">Get Directions →</a>
            </div>
          </aside>
        </div>
      </section>

      <section className="section section-alt" id="treatments">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Specialized Treatments</span>
            <h2>Comprehensive Implant, Gum & Smile Care</h2>
            <p>Every visit starts with digital diagnostics and a clear, step-by-step plan—zero surprises.</p>
          </div>

          <div className="services-grid">
            ${TREATMENT_CARDS.map(
              (item) => html`
                <article
                  key=${item.title}
                  className=${`card service-card ${item.featured ? "service-featured" : ""}`}
                >
                  <span className="service-tag">${item.tag}</span>
                  <h3>${item.title}</h3>
                  <p>${item.desc}</p>
                  <button
                    type="button"
                    className="service-link"
                    onClick=${() => selectTreatmentAndScroll(item.title)}
                  >
                    ${item.cta} →
                  </button>
                </article>
              `
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Calm, Predictable Care</span>
            <h2>How Your Implant Visit Works</h2>
            <p>Designed to remove guesswork and anxiety from your very first consultation.</p>
          </div>

          <div className="steps-grid">
            <article className="step-card">
              <div className="step-num">1</div>
              <h3>Digital Checkup & X-Ray</h3>
              <p>Quick on-site digital radiography and gentle evaluation of tooth, gum, and bone support.</p>
            </article>
            <article className="step-card">
              <div className="step-num">2</div>
              <h3>Clear Plan & Timeline</h3>
              <p>Our doctors walk you through implant options, healing stages, and exact upfront costs.</p>
            </article>
            <article className="step-card">
              <div className="step-num">3</div>
              <h3>Gentle Care & Follow-Up</h3>
              <p>Painless procedure under local anaesthesia with attentive post-care and slot reminders.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section section-alt" id="doctors">
        <div className="container">
          <div className="section-header">
            <span className="eyebrow">Meet Your Specialists</span>
            <h2>Trusted Doctors in Chembur East</h2>
            <p>Patients recommend Mumbai Dental Implant Centre for clear explanations and gentle hands.</p>
          </div>

          <div className="doctors-grid">
            <article className="card doctor-card">
              <div className="doctor-avatar">NJ</div>
              <div>
                <span className="doctor-role">Implantologist & Periodontist</span>
                <h3>Dr. Nilesh Jadhav</h3>
                <p className="doctor-cred">[Add MDS / Qualifications, Registration & Photo]</p>
                <p>
                  Specializes in painless dental implants, bone regeneration, periodontal surgery, and
                  full-mouth rehabilitation with a calm, patient-first approach.
                </p>
              </div>
            </article>

            <article className="card doctor-card">
              <div className="doctor-avatar avatar-alt">SJ</div>
              <div>
                <span className="doctor-role">Dental Surgeon & Restorative Care</span>
                <h3>Dr. Shweta Jadhav</h3>
                <p className="doctor-cred">[Add BDS / MDS Qualifications & Photo]</p>
                <p>
                  Focused on painless root canal therapy, restorative dentistry, preventive care, and
                  smile aesthetics with attentive chairside guidance.
                </p>
              </div>
            </article>
          </div>

          <div className="sterilization-banner">
            <div>
              <h3>Strict Sterilization & Patient Comfort Protocols</h3>
              <p>
                Autoclaved instruments, sealed sterile pouches opened before every patient, and calm
                clinical rooms right beside Basant Park, Chembur East.
              </p>
            </div>
            <a href="#book" className="btn btn-outline-light">Book Clinic Visit</a>
          </div>
        </div>
      </section>

      <section className="section" id="reviews">
        <div className="container">
          <div className="reviews-header">
            <div>
              <span className="eyebrow">Patient Stories</span>
              <h2>Rated 5.0 / 5 on Google</h2>
            </div>
            <a href=${MAPS_URL} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
              View Google Profile
            </a>
          </div>

          <div className="reviews-grid">
            <article className="card review-card">
              <div className="stars">★★★★★</div>
              <p className="review-quote">
                “Smooth, painless implant and dental treatment. Both Dr. Nilesh Jadhav and Dr. Shweta
                Jadhav explained every step clearly and made the whole experience stress-free.”
              </p>
              <div className="review-author">
                <span className="author-badge">G</span>
                <div>
                  <strong>Verified Google Patient</strong>
                  <span>Chembur East · Implant Care</span>
                </div>
              </div>
            </article>

            <article className="card review-card">
              <div className="stars">★★★★★</div>
              <p className="review-quote">
                “Very hygienic clinic with strict sterilization standards. Zero unnecessary waiting
                and flexible appointment scheduling even for working professionals.”
              </p>
              <div className="review-author">
                <span className="author-badge">G</span>
                <div>
                  <strong>Verified Google Patient</strong>
                  <span>Chembur · Root Canal & Hygiene</span>
                </div>
              </div>
            </article>

            <article className="card review-card">
              <div className="stars">★★★★★</div>
              <p className="review-quote">
                “Friendly team and gentle care for jaw pain and gum treatment. Easy to locate right
                opposite Chembur Police Station near Basant Park.”
              </p>
              <div className="review-author">
                <span className="author-badge">G</span>
                <div>
                  <strong>Verified Google Patient</strong>
                  <span>Mumbai · Periodontal Care</span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="section section-alt" id="book">
        <div className="container booking-grid">
          <div>
            <span className="eyebrow">Easy Online Scheduling</span>
            <h2>Book Your Consultation in 30 Seconds</h2>
            <p>
              Pick your preferred date and time slot below. Your request goes straight to our
              Chembur clinic desk (and updates live inside <strong>2. Front-Desk Dashboard</strong>).
            </p>

            <div className="booking-perks">
              <div className="perk">
                <strong>1. Zero Wait-Time Planning</strong>
                <span>Dedicated consultation slot with our implant & dental specialists.</span>
              </div>
              <div className="perk">
                <strong>2. Clear Treatment Estimate</strong>
                <span>Digital diagnosis & transparent implant options before starting.</span>
              </div>
              <div className="perk">
                <strong>3. Direct Phone Support</strong>
                <span>
                  Call <a href="tel:+919820253856" style=${{ color: "#0b5e58", fontWeight: 600 }}>+91 98202 53856</a> (Mon–Sat, 10 AM – 8 PM).
                </span>
              </div>
            </div>
          </div>

          <div className="booking-card">
            ${!submittedAppt
              ? html`
                  <form onSubmit=${handleSubmit} noValidate>
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="patientName">Full Name *</label>
                        <input
                          id="patientName"
                          type="text"
                          value=${name}
                          onChange=${(e) => setName(e.target.value)}
                          placeholder="e.g., Rohan Kulkarni"
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="patientPhone">Mobile / WhatsApp *</label>
                        <input
                          id="patientPhone"
                          type="tel"
                          value=${phone}
                          onChange=${(e) => setPhone(e.target.value)}
                          placeholder="e.g., 98200 12345"
                        />
                      </div>
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="treatmentSelect">Treatment</label>
                        <select
                          id="treatmentSelect"
                          value=${treatment}
                          onChange=${(e) => setTreatment(e.target.value)}
                        >
                          ${TREATMENTS.map((t) => html`<option key=${t} value=${t}>${t}</option>`)}
                        </select>
                      </div>
                      <div className="form-group">
                        <label htmlFor="preferredDate">Preferred Date</label>
                        <input
                          id="preferredDate"
                          type="date"
                          value=${preferredDate}
                          onChange=${(e) => setPreferredDate(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Preferred Time Slot</label>
                      <div className="slot-pills">
                        ${TIME_SLOTS.map(
                          (slot) => html`
                            <button
                              type="button"
                              key=${slot}
                              className=${`slot-pill ${timeSlot === slot ? "selected" : ""}`}
                              onClick=${() => setTimeSlot(slot)}
                            >
                              ${slot}
                            </button>
                          `
                        )}
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="patientNotes">Brief Note (Optional)</label>
                      <textarea
                        id="patientNotes"
                        rows="2"
                        value=${notes}
                        onChange=${(e) => setNotes(e.target.value)}
                        placeholder="Any symptoms or preferred doctor..."
                      />
                    </div>

                    ${error && html`<div className="form-error">${error}</div>`}

                    <button type="submit" className="btn btn-primary btn-full btn-lg" disabled=${submitting}>
                      ${submitting ? "Saving Booking..." : "Request Appointment Slot"}
                    </button>
                  </form>
                `
              : html`
                  <div className="booking-success">
                    <div className="success-icon">✓</div>
                    <h3>Booking Logged (${submittedAppt.id})</h3>
                    <p style=${{ marginTop: "0.45rem" }}>
                      <strong>${submittedAppt.name}</strong> · ${submittedAppt.treatment} on${" "}
                      <strong>${submittedAppt.preferredDate}</strong> at <strong>${submittedAppt.timeSlot}</strong>.
                    </p>
                    <div className="success-actions">
                      <button type="button" className="btn btn-primary btn-full" onClick=${onOpenDashboard}>
                        Open Front-Desk Dashboard to Manage It →
                      </button>
                      <a
                        href=${buildClinicWhatsappUrl(submittedAppt)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-whatsapp btn-full"
                      >
                        Also Send Summary on WhatsApp
                      </a>
                      <button
                        type="button"
                        className="btn btn-outline btn-full"
                        onClick=${() => setSubmittedAppt(null)}
                      >
                        Submit Another Test Booking
                      </button>
                    </div>
                  </div>
                `}
          </div>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container faq-container">
          <div className="section-header">
            <span className="eyebrow">Common Questions</span>
            <h2>Before Your Visit</h2>
            <p>Clear answers on dental implants, pain management, and visiting our Chembur clinic.</p>
          </div>

          <div className="faq-list">
            ${FAQS.map(
              (item, idx) => html`
                <div key=${item.q} className="faq-item">
                  <button
                    type="button"
                    className="faq-question"
                    aria-expanded=${openFaqIdx === idx}
                    onClick=${() => setOpenFaqIdx(openFaqIdx === idx ? -1 : idx)}
                  >
                    <span>${item.q}</span>
                    <span className="faq-toggle">${openFaqIdx === idx ? "−" : "+"}</span>
                  </button>
                  ${openFaqIdx === idx && html`<p className="faq-answer">${item.a}</p>`}
                </div>
              `
            )}
          </div>
        </div>
      </section>

      <section className="section section-alt" id="location">
        <div className="container location-grid">
          <div>
            <span className="eyebrow">Visit Us</span>
            <h2>Mumbai Dental Implant Centre</h2>
            <p className="address-line">
              301, Shubham Flora, Opposite Chembur Police Station,<br />
              Besides Basant Park, Chembur East,<br />
              Mumbai, Maharashtra 400071
            </p>

            <div className="hours-box">
              <h3>Clinic Timings</h3>
              <div className="hours-row">
                <span>Monday – Saturday</span>
                <strong>10:00 AM – 8:00 PM</strong>
              </div>
              <div className="hours-row">
                <span>Sunday</span>
                <span className="closed-tag">Closed</span>
              </div>
            </div>

            <div className="location-actions">
              <a href=${MAPS_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Open in Google Maps
              </a>
              <a href="tel:+919820253856" className="btn btn-outline">
                Call +91 98202 53856
              </a>
            </div>
          </div>

          <div className="map-frame-wrap">
            <iframe
              title="Map showing Mumbai Dental Implant Centre in Chembur East, Mumbai"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src="https://maps.google.com/maps?q=Shubham%20Flora%20Basant%20Park%20Chembur%20East%20Mumbai%20400071&t=&z=15&ie=UTF8&iwloc=&output=embed"
            ></iframe>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <div className="footer-brand">Mumbai Dental Implant Centre</div>
            <p className="footer-desc">
              Painless dental implants, periodontal surgery, CO₂ laser therapy, and comprehensive smile
              care in Chembur East, Mumbai.
            </p>
            <div className="footer-social" aria-label="Social media links">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="social-link social-instagram"
                aria-label="Instagram"
                title="Instagram"
              >
                <${InstagramIcon} />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="social-link social-facebook"
                aria-label="Facebook"
                title="Facebook"
              >
                <${FacebookIcon} />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                className="social-link social-x"
                aria-label="X"
                title="X"
              >
                <${XIcon} />
              </a>
            </div>
          </div>
          <div>
            <h4>Quick Links</h4>
            <ul className="footer-links">
              <li><a href="#treatments">Treatments</a></li>
              <li><a href="#doctors">Our Doctors</a></li>
              <li><a href="#reviews">Patient Reviews</a></li>
              <li><a href="#book">Book Appointment</a></li>
              <li><a href="#faq">FAQs</a></li>
            </ul>
          </div>
          <div>
            <h4>Direct Contact</h4>
            <ul className="footer-links">
              <li><a href="tel:+919820253856">+91 98202 53856</a></li>
              <li>
                <a
                  href="https://wa.me/919820253856?text=Hello%20Mumbai%20Dental%20Implant%20Centre%2C%20I%20have%20an%20enquiry."
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp Clinic Desk
                </a>
              </li>
              <li>Chembur East, Mumbai 400071</li>
            </ul>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© 2026 Mumbai Dental Implant Centre. All rights reserved.</span>
          <span>Custom Domain & Front-Desk Portal Concept Preview</span>
        </div>
      </footer>

      <div className="mobile-sticky-bar" aria-label="Quick clinic actions">
        <a href="tel:+919820253856" className="sticky-call">Call Clinic</a>
        <a href="#book" className="sticky-book">Book Consultation</a>
      </div>
    </div>
  `;
}

function FrontDeskDashboard({
  appointments,
  stats,
  loading,
  apiOnline,
  onUpdateStatus,
  onDelete,
  onCreate,
  onReset,
}) {
  const [filterStatus, setFilterStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [showWalkInModal, setShowWalkInModal] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments.filter((item) => {
      const matchStatus = filterStatus === "All" || item.status === filterStatus;
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.treatment.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [appointments, filterStatus, search]);

  return html`
    <div className="dashboard-shell">
      <div className="container">
        <div className="dash-topbar">
          <div>
            <span className="eyebrow">Option 2 · Clinic Staff Portal</span>
            <h2>Front-Desk Appointment Dashboard</h2>
            <p>Manage website consultation requests, walk-ins, and WhatsApp confirmations in one place.</p>
          </div>
          <div style=${{ display: "flex", flexWrap: "wrap", gap: "0.6rem", alignItems: "center" }}>
            <span className=${`dash-status ${apiOnline ? "" : "offline"}`}>
              ${apiOnline ? "● Live Node REST API Connected" : "● Static Demo Mode (Browser Storage)"}
            </span>
            <button type="button" className="btn btn-primary btn-sm" onClick=${() => setShowWalkInModal(true)}>
              + Add Walk-In / Call Booking
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick=${onReset}>
              Reset Demo Data
            </button>
          </div>
        </div>

        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Total Enquiries</div>
            <div className="kpi-value">${stats.total}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Pending Confirmation</div>
            <div className="kpi-value" style=${{ color: "#b45309" }}>${stats.pending}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Confirmed Slots</div>
            <div className="kpi-value" style=${{ color: "#1d4ed8" }}>${stats.confirmed}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Implant Consults</div>
            <div className="kpi-value" style=${{ color: "#0b5e58" }}>${stats.implants}</div>
          </div>
        </div>

        <div className="dash-controls">
          <div className="filter-pills">
            ${["All", "Pending", "Confirmed", "Completed", "Cancelled"].map(
              (status) => html`
                <button
                  type="button"
                  key=${status}
                  className=${`filter-pill ${filterStatus === status ? "active" : ""}`}
                  onClick=${() => setFilterStatus(status)}
                >
                  ${status}
                </button>
              `
            )}
          </div>
          <input
            type="search"
            className="search-input"
            value=${search}
            onChange=${(e) => setSearch(e.target.value)}
            placeholder="Search patient, phone, treatment..."
          />
        </div>

        ${loading
          ? html`<div className="card">Loading clinic appointments...</div>`
          : filtered.length === 0
          ? html`<div className="card">No appointments match your current filter.</div>`
          : html`
              <div className="appt-list">
                ${filtered.map(
                  (appt) => html`
                    <article key=${appt.id} className="appt-card">
                      <div className="appt-head">
                        <div>
                          <div className="appt-name">
                            ${appt.name} <span style=${{ fontWeight: 500, fontSize: "0.82rem", color: "#64748b" }}>(${appt.id})</span>
                          </div>
                          <div className="appt-meta">
                            <span><strong>Treatment:</strong> ${appt.treatment}</span>
                            <span><strong>Slot:</strong> ${appt.preferredDate} · ${appt.timeSlot}</span>
                            <span><strong>Phone:</strong> <a href=${`tel:${appt.phone}`} style=${{ color: "#0b5e58", fontWeight: 600 }}>${appt.phone}</a></span>
                            <span><strong>Source:</strong> ${appt.source}</span>
                          </div>
                          ${appt.notes &&
                          html`<p style=${{ marginTop: "0.45rem", fontSize: "0.86rem" }}>Note: ${appt.notes}</p>`}
                        </div>
                        <span className=${`status-badge status-${appt.status}`}>${appt.status}</span>
                      </div>

                      <div className="appt-actions">
                        ${appt.status !== "Confirmed" &&
                        html`
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick=${() => onUpdateStatus(appt.id, "Confirmed")}
                          >
                            Confirm Slot
                          </button>
                        `}
                        ${appt.status !== "Completed" &&
                        html`
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick=${() => onUpdateStatus(appt.id, "Completed")}
                          >
                            Mark Completed
                          </button>
                        `}
                        <a
                          href=${buildPatientConfirmWhatsappUrl(appt)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-whatsapp btn-sm"
                        >
                          WhatsApp Patient
                        </a>
                        ${appt.status !== "Cancelled" &&
                        html`
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick=${() => onUpdateStatus(appt.id, "Cancelled")}
                          >
                            Cancel
                          </button>
                        `}
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick=${() => onDelete(appt.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  `
                )}
              </div>
            `}
      </div>

      ${showWalkInModal &&
      html`<${WalkInModal}
        onClose=${() => setShowWalkInModal(false)}
        onSave=${async (payload) => {
          await onCreate(payload);
          setShowWalkInModal(false);
        }}
      />`}
    </div>
  `;
}

function WalkInModal({ onClose, onSave }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [treatment, setTreatment] = useState(TREATMENTS[0]);
  const [preferredDate, setPreferredDate] = useState("2026-12-06");
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (name.trim().length < 2 || phone.replace(/\D/g, "").length < 10) {
      setError("Enter patient name and a valid 10-digit mobile number.");
      return;
    }
    try {
      await onSave({
        name,
        phone,
        treatment,
        preferredDate,
        timeSlot,
        notes,
        status: "Confirmed",
        source: "Phone / Walk-In",
      });
    } catch (err) {
      setError(err.message || "Could not save booking.");
    }
  }

  return html`
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-head">
          <h3>Add Walk-In / Phone Booking</h3>
          <button type="button" className="btn btn-outline btn-sm" onClick=${onClose}>Close</button>
        </div>
        <form onSubmit=${handleSubmit}>
          <div className="form-group">
            <label>Patient Name *</label>
            <input type="text" value=${name} onChange=${(e) => setName(e.target.value)} placeholder="Patient full name" />
          </div>
          <div className="form-group">
            <label>Mobile Number *</label>
            <input type="tel" value=${phone} onChange=${(e) => setPhone(e.target.value)} placeholder="10-digit mobile" />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Treatment</label>
              <select value=${treatment} onChange=${(e) => setTreatment(e.target.value)}>
                ${TREATMENTS.map((t) => html`<option key=${t} value=${t}>${t}</option>`)}
              </select>
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value=${preferredDate} onChange=${(e) => setPreferredDate(e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label>Time Slot</label>
            <select value=${timeSlot} onChange=${(e) => setTimeSlot(e.target.value)}>
              ${TIME_SLOTS.map((s) => html`<option key=${s} value=${s}>${s}</option>`)}
            </select>
          </div>
          <div className="form-group">
            <label>Front-Desk Note</label>
            <input type="text" value=${notes} onChange=${(e) => setNotes(e.target.value)} placeholder="Optional remarks" />
          </div>
          ${error && html`<div className="form-error">${error}</div>`}
          <button type="submit" className="btn btn-primary btn-full">Save Confirmed Slot</button>
        </form>
      </div>
    </div>
  `;
}

function PitchComparisonView({ onTryPatient, onTryDashboard }) {
  return html`
    <div className="pitch-shell">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">Clinic Upgrade Proposal</span>
          <h2>Why Upgrade From grexa.site to a Custom Clinic Platform?</h2>
          <p>Built specifically for Mumbai Dental Implant Centre to turn local Google & WhatsApp traffic into confirmed implant consultations.</p>
        </div>

        <div className="compare-grid" style=${{ marginBottom: "2.25rem" }}>
          <div className="compare-card compare-bad">
            <h3>Current Microsite (grexa.site)</h3>
            <ul className="compare-list">
              <li>• Subdomain URL (grexa.site) instead of clinic's own .in / .com domain</li>
              <li>• Zero doctor photos or MDS/BDS credentials on About page</li>
              <li>• Mobile hero wall-of-text pushes CTA & 5.0 rating below the fold</li>
              <li>• Zero appointment forms (0 inputs)—only external WhatsApp redirects</li>
              <li>• Auto-pulled tags ("Sleep Clinic"), "orthodontal" typo, and "near me" text stuffing</li>
              <li>• Graphic surgical photos mixed into homepage gallery</li>
            </ul>
          </div>

          <div className="compare-card compare-good">
            <h3>Custom Clinic Platform (This Preview)</h3>
            <ul className="compare-list">
              <li>• Own custom domain (mumbaidentalimplant.in) with 100% clinic ownership</li>
              <li>• Dedicated Dr. Nilesh Jadhav & Dr. Shweta Jadhav credibility cards</li>
              <li>• Instant above-the-fold mobile booking CTA + 5.0 Google rating badge</li>
              <li>• Slot-based Appointment Booking Form synced to a Front-Desk Dashboard</li>
              <li>• Clean, medically accurate copy including CO₂ Laser & Smile Correction</li>
              <li>• 1-click WhatsApp confirmation sent directly from receptionist portal</li>
            </ul>
          </div>
        </div>

        <div className="packages-grid">
          <div className="package-card">
            <span className="badge-soft">Option 1</span>
            <h3>Specialist Clinic Website</h3>
            <div className="price-tag">₹35,000</div>
            <p>Best if you only need a fast, high-trust website that sends patient enquiries straight to your WhatsApp & Email.</p>
            <ul className="compare-list">
              <li>• Custom .in / .com domain & SSL setup</li>
              <li>• Mobile-first React / custom code build</li>
              <li>• Doctor profiles, clean treatments & Google reviews</li>
              <li>• Online Appointment Form + WhatsApp alerts</li>
            </ul>
            <button type="button" className="btn btn-outline btn-full" onClick=${onTryPatient}>
              Preview Patient Website →
            </button>
          </div>

          <div className="package-card package-featured">
            <span className="badge-soft">Option 2 · Recommended</span>
            <h3>Website + Front-Desk Booking Portal</h3>
            <div className="price-tag">₹75,000</div>
            <p>Complete clinic system with database persistence (Node/MongoDB, Spring Boot, or PHP/MySQL) and staff dashboard.</p>
            <ul className="compare-list">
              <li>• Everything in Option 1</li>
              <li>• Live Front-Desk Admin Dashboard (Confirm / Complete / Cancel)</li>
              <li>• Walk-in & phone booking log + patient search</li>
              <li>• 1-click WhatsApp slot confirmation message to patients</li>
            </ul>
            <button type="button" className="btn btn-primary btn-full" onClick=${onTryDashboard}>
              Open Live Front-Desk Dashboard →
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

ReactDOM.createRoot(document.getElementById("root")).render(html`<${App} />`);
