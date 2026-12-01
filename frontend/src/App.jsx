
import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { LogOut, MessageCircle, Send, Users } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, token, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export default function App() {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("chat-session"));
    } catch {
      return null;
    }
  });

  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: ""
  });

  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const socketRef = useRef(null);
  const bottomRef = useRef(null);

  function saveSession(data) {
    localStorage.setItem("chat-session", JSON.stringify(data));
    setSession(data);
  }

  function logout() {
    socketRef.current?.disconnect();

    localStorage.removeItem("chat-session");

    setSession(null);
    setUsers([]);
    setSelected(null);
    setMessages([]);
  }

  async function submitAuth(e) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const path =
        mode === "login"
          ? "/api/auth/login"
          : "/api/auth/register";

      const data = await request(path, null, {
        method: "POST",
        body: JSON.stringify(form)
      });

      saveSession(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!session?.token) return;

    let active = true;

    request("/api/users", session.token)
      .then(data => {
        if (active) setUsers(data);
      })
      .catch(err => {
        if (active) setError(err.message);
      });

    const socket = io(API, {
      auth: {
        token: session.token
      }
    });

    socketRef.current = socket;

    socket.on("connect_error", err => {
      setError(err.message);
    });

    socket.on("new_message", message => {
      if (
        active &&
        (
          selected?.id === message.sender ||
          selected?.id === message.recipient
        )
      ) {
        setMessages(prev =>
          prev.some(m => m.id === message.id)
            ? prev
            : [...prev, message]
        );
      }
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, [session?.token, selected?.id]);

  useEffect(() => {
    if (!session?.token || !selected) {
      setMessages([]);
      return;
    }

    request(`/api/messages/${selected.id}`, session.token)
      .then(setMessages)
      .catch(err => setError(err.message));

  }, [session?.token, selected?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages]);

  async function sendMessage(e) {
    e.preventDefault();

    const clean = text.trim();

    if (!clean || !selected || !socketRef.current) return;

    setText("");
    setError("");

    socketRef.current.emit(
      "private_message",
      {
        recipient: selected.id,
        text: clean
      },
      result => {
        if (result?.error) {
          setError(result.error);
          setText(clean);
        } else if (result?.message) {
          setMessages(prev =>
            prev.some(m => m.id === result.message.id)
              ? prev
              : [...prev, result.message]
          );
        }
      }
    );
  }

  // LOGIN / REGISTER PAGE

  if (!session?.token) {
    return (
      <main className="auth-wrap">

        <form className="auth-card" onSubmit={submitAuth}>

          <div className="brand">
            <span className="brand-icon">
              <MessageCircle />
            </span>

            <span>ChatSpace</span>
          </div>

          <h1>
            {mode === "login"
              ? "Welcome back"
              : "Create your account"}
          </h1>

          <p className="muted">
            {mode === "login"
              ? "Sign in to continue chatting."
              : "Join the conversation."}
          </p>

          {mode === "register" && (
            <label>
              Username

              <input
                required
                minLength="3"
                value={form.username}
                onChange={e =>
                  setForm({
                    ...form,
                    username: e.target.value
                  })
                }
                placeholder="Your name"
              />
            </label>
          )}

          <label>
            Email

            <input
              required
              type="email"
              value={form.email}
              onChange={e =>
                setForm({
                  ...form,
                  email: e.target.value
                })
              }
              placeholder="you@example.com"
            />
          </label>

          <label>
            Password

            <input
              required
              minLength="8"
              type="password"
              value={form.password}
              onChange={e =>
                setForm({
                  ...form,
                  password: e.target.value
                })
              }
              placeholder="At least 8 characters"
            />
          </label>

          {error && (
            <p className="error">{error}</p>
          )}

          <button
            className="primary full"
            disabled={loading}
          >
            {loading
              ? "Please wait…"
              : mode === "login"
                ? "Sign in"
                : "Create account"}
          </button>

          <p className="switch">
            {mode === "login"
              ? "New to ChatSpace?"
              : "Already have an account?"}

            <button
              type="button"
              className="link"
              onClick={() => {
                setMode(
                  mode === "login"
                    ? "register"
                    : "login"
                );

                setError("");
              }}
            >
              {mode === "login"
                ? "Create account"
                : "Sign in"}
            </button>
          </p>

        </form>
      </main>
    );
  }

  // CHAT APPLICATION PAGE

  return (
    <main className="app-shell">

      <aside className="sidebar">

        <div className="side-brand">
          <span className="brand-icon">
            <MessageCircle />
          </span>

          <strong>ChatSpace</strong>
        </div>

        <div className="profile">

          <div className="avatar">
            {session.user.username[0].toUpperCase()}
          </div>

          <div className="profile-info">
            <strong>{session.user.username}</strong>
            <small>My account</small>
          </div>

          <button
            className="icon-btn"
            title="Log out"
            onClick={logout}
          >
            <LogOut size={18} />
          </button>

        </div>

        <div className="section-title">
          <Users size={16} />
          CONTACTS
          <span>{users.length}</span>
        </div>

        <div className="contact-list">

          {users.map(user => (
            <button
              key={user.id}
              className={`contact ${
                selected?.id === user.id ? "active" : ""
              }`}
              onClick={() => {
                setSelected(user);
                setError("");
              }}
            >

              <div className="avatar">
                {user.username[0].toUpperCase()}
              </div>

              <div className="contact-info">
                <strong>{user.username}</strong>
                <small>{user.email}</small>
              </div>

            </button>
          ))}

          {users.length === 0 && (
            <p className="empty-contacts">
              No other users yet. Create another account
              in a second browser to test chat.
            </p>
          )}

        </div>

      </aside>

      <section className="chat-panel">

        {!selected ? (

          <div className="welcome">

            <div className="welcome-icon">
              <MessageCircle size={34} />
            </div>

            <h2>Your conversations start here</h2>

            <p>
              Select a contact to send a private message.
            </p>

          </div>

        ) : (

          <>

            <header className="chat-header">

              <div className="avatar">
                {selected.username[0].toUpperCase()}
              </div>

              <div>
                <strong>{selected.username}</strong>
                <small>{selected.email}</small>
              </div>

            </header>

            <div className="messages">

              {messages.map(m => (
                <div
                  key={m.id}
                  className={`message-row ${
                    m.sender === session.user.id ? "mine" : ""
                  }`}
                >

                  <div className="bubble">

                    {m.text}

                    <time>
                      {new Date(m.createdAt).toLocaleTimeString(
                        [],
                        {
                          hour: "2-digit",
                          minute: "2-digit"
                        }
                      )}
                    </time>

                  </div>

                </div>
              ))}

              {messages.length === 0 && (
                <p className="no-messages">
                  No messages yet. Say hello 👋
                </p>
              )}

              <div ref={bottomRef} />

            </div>

            <form
              className="composer"
              onSubmit={sendMessage}
            >

              <input
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder={`Message ${selected.username}…`}
                maxLength="4000"
              />

              <button
                className="primary send"
                disabled={!text.trim()}
                aria-label="Send message"
              >
                <Send size={18} />
              </button>

            </form>

          </>
        )}

        {error && (
          <div className="toast" role="alert">
            {error}

            <button onClick={() => setError("")}>
              ×
            </button>
          </div>
        )}

      </section>

    </main>
  );
}
