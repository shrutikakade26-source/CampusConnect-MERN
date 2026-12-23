
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  MapPin,
  Users,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Sparkles,
  Eye,
  Mail,
  UserRound,
  Clock,
  LogIn,
  LogOut
} from 'lucide-react';

import {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  registerStudent,
  deleteRegistration,
  loginAdmin,
  logoutAdmin,
  isAdminLoggedIn
} from './api';

const categories = [
  'Technical',
  'Cultural',
  'Sports',
  'Workshop',
  'Other'
];

const allowedStatuses = [
  'Upcoming',
  'Completed',
  'Cancelled'
];

const emptyForm = {
  title: '',
  description: '',
  category: 'Technical',
  venue: '',
  eventDate: '',
  status: 'Upcoming'
};

// Supports both public and admin API responses.
const getRegistrationCount = (event) =>
  event.registrationCount ?? event.registrations?.length ?? 0;

export default function App() {
  const [events, setEvents] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');

  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [registering, setRegistering] = useState(null);
  const [viewingRegistrations, setViewingRegistrations] = useState(null);

  const [student, setStudent] = useState({
    name: '',
    email: ''
  });

  const [adminLoggedIn, setAdminLoggedIn] = useState(
    () => isAdminLoggedIn()
  );

  const [showLogin, setShowLogin] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [savingEvent, setSavingEvent] = useState(false);
  const [submittingRegistration, setSubmittingRegistration] = useState(false);

  const savingEventRef = useRef(false);
  const registrationRef = useRef(false);

  async function loadEvents() {
    try {
      setError('');

      const [filteredData, allData] = await Promise.all([
        getEvents(search, category, status),
        getEvents('', 'All', 'All')
      ]);

      setEvents(filteredData);
      setAllEvents(allData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(loadEvents, 250);

    return () => clearTimeout(timer);
  }, [search, category, status]);

  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage('');
    }, 4000);

    return () => clearTimeout(timer);
  }, [message]);

  useEffect(() => {
    if (!error) return;

    const timer = setTimeout(() => {
      setError('');
    }, 7000);

    return () => clearTimeout(timer);
  }, [error]);

  const stats = useMemo(() => ({
    total: allEvents.length,

    upcoming: allEvents.filter(
      (event) => event.status === 'Upcoming'
    ).length,

    registrations: allEvents.reduce(
      (sum, event) => sum + getRegistrationCount(event),
      0
    )
  }), [allEvents]);

  // Admin login
  async function handleAdminLogin(e) {
    e.preventDefault();

    if (loggingIn) return;

    setLoggingIn(true);
    setError('');

    try {
      await loginAdmin(adminEmail.trim(), adminPassword);

      setAdminLoggedIn(true);
      setShowLogin(false);
      setAdminPassword('');
      setAdminEmail('');

      setMessage('Admin login successful.');

      await loadEvents();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoggingIn(false);
    }
  }

  // Admin logout
  function handleAdminLogout() {
    logoutAdmin();

    setAdminLoggedIn(false);
    setShowForm(false);
    setViewingRegistrations(null);
    setShowLogin(false);

    setMessage('Admin logged out successfully.');
    setError('');

    loadEvents();
  }

  function openCreate() {
    if (!adminLoggedIn) {
      setShowLogin(true);
      return;
    }

    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
    setError('');
  }

  function openEdit(event) {
    if (!adminLoggedIn) {
      setShowLogin(true);
      return;
    }

    setEditing(event._id);

    setForm({
      title: event.title,
      description: event.description || '',
      category: event.category,
      venue: event.venue,
      eventDate: event.eventDate,
      status: event.status
    });

    setShowForm(true);
    setError('');
  }

  // Save event with frontend validation
  async function saveEvent(e) {
    e.preventDefault();

    if (!adminLoggedIn) {
      setShowLogin(true);
      return;
    }

    if (savingEventRef.current) return;

    const cleanedForm = {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      venue: form.venue.trim()
    };

    if (!cleanedForm.title || !cleanedForm.venue) {
      setError('Event title and venue are required.');
      return;
    }

    // Validate event date format and actual calendar date.
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (!datePattern.test(cleanedForm.eventDate)) {
      setError('Please select a valid event date.');
      return;
    }

    const [year, month, day] = cleanedForm.eventDate
      .split('-')
      .map(Number);

    const selectedDate = new Date(year, month - 1, day);

    if (
      selectedDate.getFullYear() !== year ||
      selectedDate.getMonth() !== month - 1 ||
      selectedDate.getDate() !== day
    ) {
      setError('Please enter a valid calendar date.');
      return;
    }

    // Validate event status.
    if (!allowedStatuses.includes(cleanedForm.status)) {
      setError('Please select a valid event status.');
      return;
    }

    // Get today's date in local timezone.
    const now = new Date();

    const today =
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    // Upcoming events cannot have a past date.
    if (
      cleanedForm.status === 'Upcoming' &&
      cleanedForm.eventDate < today
    ) {
      setError(
        'Upcoming events must have today or a future date. For past events, select Completed.'
      );
      return;
    }

    savingEventRef.current = true;
    setSavingEvent(true);

    try {
      if (editing) {
        await updateEvent(editing, cleanedForm);
      } else {
        await createEvent(cleanedForm);
      }

      setMessage(editing ? 'Event updated.' : 'Event created.');
      setError('');
      setShowForm(false);
      setForm(emptyForm);
      setEditing(null);

      await loadEvents();
    } catch (err) {
      if (
        err.message.toLowerCase().includes('token') ||
        err.message.toLowerCase().includes('authentication') ||
        err.message.toLowerCase().includes('admin access')
      ) {
        setAdminLoggedIn(isAdminLoggedIn());
      }

      setMessage('');
      setError(err.message);
    } finally {
      savingEventRef.current = false;
      setSavingEvent(false);
    }
  }

  async function removeEvent(id) {
    if (!adminLoggedIn) {
      setShowLogin(true);
      return;
    }

    if (!window.confirm('Delete this event? This cannot be undone.')) {
      return;
    }

    try {
      await deleteEvent(id);

      setMessage('Event deleted.');
      setViewingRegistrations(null);

      await loadEvents();
    } catch (err) {
      setAdminLoggedIn(isAdminLoggedIn());
      setError(err.message);
    }
  }

  async function submitRegistration(e) {
    e.preventDefault();

    if (registrationRef.current) return;

    const cleanedStudent = {
      name: student.name.trim(),
      email: student.email.trim().toLowerCase()
    };

    if (!cleanedStudent.name || !cleanedStudent.email) {
      setError('Student name and email are required.');
      return;
    }

    if (cleanedStudent.email.length > 120) {
      setError('Email address must be 120 characters or fewer.');
      return;
    }

    registrationRef.current = true;
    setSubmittingRegistration(true);

    try {
      await registerStudent(registering, cleanedStudent);

      setMessage('Student registered successfully.');
      setError('');
      setRegistering(null);

      setStudent({
        name: '',
        email: ''
      });

      await loadEvents();
    } catch (err) {
      setMessage('');
      setError(err.message);
    } finally {
      registrationRef.current = false;
      setSubmittingRegistration(false);
    }
  }

  function openRegistrations(event) {
    if (!adminLoggedIn) {
      setShowLogin(true);
      return;
    }

    setViewingRegistrations(event);
    setError('');
  }

  async function removeRegistration(registrationId) {
    if (!adminLoggedIn) {
      setShowLogin(true);
      return;
    }

    if (
      !window.confirm(
        'Are you sure you want to delete this student registration?'
      )
    ) {
      return;
    }

    try {
      const result = await deleteRegistration(
        viewingRegistrations._id,
        registrationId
      );

      setViewingRegistrations(result.event);

      await loadEvents();

      setMessage('Student registration deleted successfully.');
    } catch (err) {
      setAdminLoggedIn(isAdminLoggedIn());
      setError(err.message);
    }
  }

  function formatRegistrationDate(date) {
    if (!date) return 'Date unavailable';

    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  return (
    <main className="shell">

      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-icon">
            <CalendarDays size={21} />
          </span>

          <span>
            campus<span className="brand-accent">connect</span>
            <small>COLLEGE EVENT HUB</small>
          </span>
        </a>

        <div
          className="top-right"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '18px'
          }}
        >
          <span className="live-dot"></span>

          <span style={{ whiteSpace: 'nowrap' }}>
            Event management workspace
          </span>

          {adminLoggedIn ? (
            <button
              type="button"
              className="primary-btn"
              onClick={handleAdminLogout}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                whiteSpace: 'nowrap',
                margin: 0
              }}
            >
              <LogOut size={18} />
              Logout
            </button>
          ) : (
            <button
              type="button"
              className="primary-btn"
              onClick={() => {
                setShowLogin(true);
                setError('');
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                whiteSpace: 'nowrap',
                margin: 0
              }}
            >
              <LogIn size={18} />
              Admin Login
            </button>
          )}
        </div>
      </header>

      <section className="hero">
        <div>
          <div className="eyebrow">
            <Sparkles size={14} />
            YOUR CAMPUS, MORE CONNECTED
          </div>

          <h1>
            Make campus moments
            <br />
            <span>happen.</span>
          </h1>

          <p>
            Discover, organise and manage college events — all in one place.
          </p>
        </div>

        {adminLoggedIn && (
          <button className="primary-btn" onClick={openCreate}>
            <Plus size={18} />
            Create event
          </button>
        )}
      </section>

      <section className="stats">
        <Stat
          icon={<CalendarDays />}
          label="TOTAL EVENTS"
          value={stats.total}
          tone="purple"
        />

        <Stat
          icon={<Sparkles />}
          label="UPCOMING"
          value={stats.upcoming}
          tone="blue"
        />

        <Stat
          icon={<Users />}
          label="STUDENT REGISTRATIONS"
          value={stats.registrations}
          tone="green"
        />
      </section>

      {message && (
        <div className="notice" role="status" aria-live="polite">
          {message}

          <button
            type="button"
            aria-label="Dismiss success message"
            onClick={() => setMessage('')}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {error && (
        <div className="error" role="alert" aria-live="assertive">
          {error}

          <button
            type="button"
            aria-label="Dismiss error message"
            onClick={() => setError('')}
          >
            <X size={15} />
          </button>
        </div>
      )}

      <section className="section-head">
        <div>
          <h2>Explore events</h2>
          <p>Everything happening around your campus.</p>
        </div>

        <span className="count">
          {events.length} EVENTS
        </span>
      </section>

      <section className="toolbar">
        <div className="search">
          <Search size={18} aria-hidden="true" />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events or venues..."
            aria-label="Search events by title or venue"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter events by category"
        >
          <option value="All">All Categories</option>

          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter events by status"
        >
          <option value="All">All Statuses</option>
          <option value="Upcoming">Upcoming</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </section>

      {loading ? (
        <div className="empty">Loading events…</div>
      ) : events.length === 0 ? (
        <div className="empty">
          <CalendarDays size={34} />

          <h3>No events found</h3>

          <p>
            {adminLoggedIn
              ? 'Create your first campus event or change your search.'
              : 'Try changing your search or filters.'}
          </p>

          {adminLoggedIn && (
            <button className="primary-btn" onClick={openCreate}>
              <Plus size={16} />
              Create event
            </button>
          )}
        </div>
      ) : (
        <section className="event-grid">
          {events.map((event) => (
            <article className="event-card" key={event._id}>

              <div className={`event-banner ${event.category.toLowerCase()}`}>
                <span>{event.category}</span>

                <div className="date-tile">
                  <b>
                    {new Date(
                      `${event.eventDate}T00:00:00`
                    ).getDate()}
                  </b>

                  <small>
                    {new Date(
                      `${event.eventDate}T00:00:00`
                    ).toLocaleString('en', {
                      month: 'short'
                    }).toUpperCase()}
                  </small>
                </div>
              </div>

              <div className="event-content">
                <div className="event-status">
                  {event.status}
                </div>

                <h3>{event.title}</h3>

                <p className="description">
                  {event.description ||
                    'Join us for this campus event.'}
                </p>

                <div className="meta">
                  <span>
                    <MapPin size={15} />
                    {event.venue}
                  </span>

                  <span>
                    <Users size={15} />
                    {getRegistrationCount(event)} registered
                  </span>
                </div>

                <div className="card-actions">
                  <button
                    className="outline-btn"
                    onClick={() => {
                      setRegistering(event._id);
                      setStudent({ name: '', email: '' });
                      setError('');
                    }}
                  >
                    Register student
                  </button>

                  {adminLoggedIn && (
                    <>
                      <button
                        className="icon-btn"
                        title="View registered students"
                        aria-label="View registered students"
                        onClick={() => openRegistrations(event)}
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        className="icon-btn"
                        aria-label="Edit event"
                        onClick={() => openEdit(event)}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        className="icon-btn danger"
                        aria-label="Delete event"
                        onClick={() => removeEvent(event._id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      <footer>
        CampusConnect <span>·</span> Built to bring your campus together.
      </footer>

      {/* ADMIN LOGIN MODAL */}

      {showLogin && (
        <Modal
          title="Admin login"
          close={() => {
            setShowLogin(false);
            setAdminPassword('');
          }}
        >
          <form
            onSubmit={handleAdminLogin}
            className="form-grid one"
          >
            <p>
              Sign in with your administrator credentials to manage campus events.
            </p>

            <Field label="Admin email">
              <input
                required
                type="email"
                autoComplete="username"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@example.com"
              />
            </Field>

            <Field label="Password">
              <input
                required
                type="password"
                autoComplete="current-password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Enter admin password"
              />
            </Field>

            <button
              className="primary-btn full"
              type="submit"
              disabled={loggingIn}
            >
              {loggingIn ? 'Signing in...' : 'Login as admin'}
            </button>
          </form>
        </Modal>
      )}

      {/* CREATE / EDIT EVENT MODAL */}

      {showForm && adminLoggedIn && (
        <Modal
          title={editing ? 'Edit event' : 'Create a campus event'}
          close={() => setShowForm(false)}
        >
          <form onSubmit={saveEvent} className="form-grid">

            <Field label="Event title">
              <input
                required
                maxLength="100"
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                placeholder="e.g. Annual Tech Fest"
              />
            </Field>

            <Field label="Category">
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
              >
                {categories.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </Field>

            <Field label="Venue">
              <input
                required
                maxLength="120"
                value={form.venue}
                onChange={(e) =>
                  setForm({ ...form, venue: e.target.value })
                }
                placeholder="e.g. Main Auditorium"
              />
            </Field>

            <Field label="Event date">
              <input
                required
                type="date"
                value={form.eventDate}
                onChange={(e) =>
                  setForm({ ...form, eventDate: e.target.value })
                }
              />
            </Field>

            <Field label="Status">
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value })
                }
              >
                <option>Upcoming</option>
                <option>Completed</option>
                <option>Cancelled</option>
              </select>
            </Field>

            <Field label="Description" full>
              <textarea
                maxLength="1000"
                rows="3"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Tell students what this event is about."
              />
            </Field>

            <button
              className="primary-btn full"
              type="submit"
              disabled={savingEvent}
            >
              {savingEvent
                ? 'Saving...'
                : editing
                  ? 'Save changes'
                  : 'Create event'}
            </button>

          </form>
        </Modal>
      )}

      {/* REGISTER STUDENT MODAL */}

      {registering && (
        <Modal
          title="Register a student"
          close={() => setRegistering(null)}
        >
          <form
            onSubmit={submitRegistration}
            className="form-grid one"
          >
            <Field label="Student name">
              <input
                required
                maxLength="80"
                value={student.name}
                onChange={(e) =>
                  setStudent({
                    ...student,
                    name: e.target.value
                  })
                }
                placeholder="Full name"
              />
            </Field>

            <Field label="Student email">
              <input
                required
                type="email"
                maxLength="120"
                value={student.email}
                onChange={(e) =>
                  setStudent({
                    ...student,
                    email: e.target.value
                  })
                }
                placeholder="student@example.com"
              />
            </Field>

            <button
              className="primary-btn full"
              type="submit"
              disabled={submittingRegistration}
            >
              {submittingRegistration
                ? 'Registering...'
                : 'Confirm registration'}
            </button>
          </form>
        </Modal>
      )}

      {/* STUDENT REGISTRATION MANAGEMENT MODAL */}

      {viewingRegistrations && adminLoggedIn && (
        <Modal
          title="Registered students"
          close={() => setViewingRegistrations(null)}
        >
          <div className="registration-panel">

            <div className="registration-event-info">
              <h3>{viewingRegistrations.title}</h3>

              <p>
                <CalendarDays size={15} />
                {formatRegistrationDate(viewingRegistrations.eventDate)}
              </p>

              <p>
                <Users size={15} />
                {viewingRegistrations.registrations.length} student(s) registered
              </p>
            </div>

            <div className="registration-list">
              {viewingRegistrations.registrations.length === 0 ? (
                <div className="empty">
                  <Users size={30} />
                  <h3>No registrations yet</h3>
                  <p>
                    Students who register for this event will appear here.
                  </p>
                </div>
              ) : (
                viewingRegistrations.registrations.map((registration) => (
                  <div
                    className="registration-item"
                    key={registration._id}
                  >
                    <div className="registration-student">
                      <div className="student-avatar">
                        <UserRound size={20} />
                      </div>

                      <div className="student-details">
                        <strong>{registration.name}</strong>

                        <span>
                          <Mail size={13} />
                          {registration.email}
                        </span>

                        <small>
                          <Clock size={12} />
                          Registered: {formatRegistrationDate(registration.createdAt)}
                        </small>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="icon-btn danger"
                      title="Delete student registration"
                      aria-label={`Delete registration for ${registration.name}`}
                      onClick={() =>
                        removeRegistration(registration._id)
                      }
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>

            <button
              type="button"
              className="outline-btn full"
              onClick={() => {
                setViewingRegistrations(null);
                setRegistering(viewingRegistrations._id);
                setStudent({ name: '', email: '' });
              }}
            >
              <Plus size={16} />
              Register another student
            </button>

          </div>
        </Modal>
      )}

    </main>
  );
}

function Stat({ icon, label, value, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>
        {icon}
      </div>

      <div>
        <small>{label}</small>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function Field({ label, children, full }) {
  return (
    <label className={`field ${full ? 'full' : ''}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function Modal({ title, children, close }) {
  const modalRef = useRef(null);
  const closeRef = useRef(close);

  closeRef.current = close;

  useEffect(() => {
    const previousFocus = document.activeElement;
    const modal = modalRef.current;

    const getFocusableElements = () =>
      modal?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      );

    const focusableElements = getFocusableElements();

    focusableElements?.[0]?.focus();

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        closeRef.current();
        return;
      }

      if (e.key === 'Tab') {
        const elements = getFocusableElements();

        if (!elements?.length) {
          e.preventDefault();
          return;
        }

        const first = elements[0];
        const last = elements[elements.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (
          !e.shiftKey &&
          document.activeElement === last
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus();
    };
  }, []);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          close();
        }
      }}
    >
      <section
        className="modal"
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-head">
          <h2 id="modal-title">{title}</h2>

          <button
            type="button"
            className="icon-btn"
            aria-label="Close modal"
            onClick={close}
          >
            <X size={18} />
          </button>
        </div>

        {children}
      </section>
    </div>
  );
}
