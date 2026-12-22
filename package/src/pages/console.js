import React, { useEffect, useState } from "react";
import { Link } from "gatsby";

import "../sass/style.scss";
import SeoHead from "../components/general/Head";
import { useAuth } from "../context/AuthContext";
import { productsForGroups } from "../data/products";
import { CONTACT_EMAIL } from "../utils/seo";
import SignInBackground from "../components/console/SignInBackground";

// The Console: a sign-in card in the middle of the page, then the signed-in
// area with only the products in the user's plan (from their Cognito groups).
// Nothing secret lives in this page; product data will come from an API that
// checks the sign-in on every request.

const Field = ({ label, ...props }) => (
  <label className="consoleLogin__field">
    <span>{label}</span>
    <input {...props} />
  </label>
);

const SignInCard = () => {
  const { refresh, loadAuth } = useAuth();
  // signIn | newPassword | forgot | resetCode
  const [mode, setMode] = useState("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [code, setCode] = useState("");
  const [keep, setKeep] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const enabled = Boolean(process.env.GATSBY_COGNITO_USER_POOL_ID && process.env.GATSBY_COGNITO_CLIENT_ID);

  const run = async (fn) => {
    setBusy(true);
    setError("");
    setNotice("");
    const auth = await loadAuth();
    try {
      await fn(auth);
    } catch (err) {
      setError(auth.friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  const afterStep = async (step) => {
    if (step === "done") await refresh();
    else if (step === "newPassword") setMode("newPassword");
    else if (step === "resetPassword") setMode("forgot");
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (mode === "signIn") run(async (auth) => afterStep(await auth.signIn(email, password, keep)));
    if (mode === "newPassword") run(async (auth) => afterStep(await auth.setNewPassword(newPassword)));
    if (mode === "forgot")
      run(async (auth) => {
        await auth.sendResetCode(email);
        setMode("resetCode");
        setNotice(`If ${email} has a Console account, we've emailed it a code.`);
      });
    if (mode === "resetCode")
      run(async (auth) => {
        await auth.confirmNewPassword(email, code, newPassword);
        setMode("signIn");
        setPassword("");
        setNewPassword("");
        setCode("");
        setNotice("Your password is changed. Sign in with the new one.");
      });
  };

  const titles = {
    signIn: ["Sign in to Console", "Your DataNexus core products, in one place"],
    newPassword: ["Choose your password", "Welcome! Set a password to finish setting up your account."],
    forgot: ["Reset your password", "Enter your email and we'll send you a code."],
    resetCode: ["Enter your code", "Check your email for the code, then choose a new password."],
  };
  const buttons = { signIn: "Sign in", newPassword: "Save and sign in", forgot: "Send code", resetCode: "Change password" };

  return (
    <form className="consoleLogin__card" onSubmit={onSubmit}>
      <h1 className="consoleLogin__title">{titles[mode][0]}</h1>
      <p className="consoleLogin__sub">{titles[mode][1]}</p>

      {!enabled && (
        <p className="consoleLogin__error">Console sign-in isn't switched on yet. Please check back soon.</p>
      )}
      {notice && <p className="consoleLogin__notice">{notice}</p>}
      {error && <p className="consoleLogin__error" role="alert">{error}</p>}

      {(mode === "signIn" || mode === "forgot") && (
        <Field label="Email" type="email" autoComplete="username" required value={email}
          onChange={(e) => setEmail(e.target.value)} />
      )}
      {mode === "signIn" && (
        <Field label="Password" type="password" autoComplete="current-password" required value={password}
          onChange={(e) => setPassword(e.target.value)} />
      )}
      {mode === "resetCode" && (
        <Field label="Code" inputMode="numeric" autoComplete="one-time-code" required value={code}
          onChange={(e) => setCode(e.target.value)} />
      )}
      {(mode === "newPassword" || mode === "resetCode") && (
        <Field label="New password" type="password" autoComplete="new-password" required minLength={8}
          value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
      )}

      {mode === "signIn" && (
        <div className="consoleLogin__row">
          <label className="consoleLogin__keep">
            <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
            Keep me signed in
          </label>
          <button type="button" className="consoleLogin__link" onClick={() => { setMode("forgot"); setError(""); setNotice(""); }}>
            Forgot password?
          </button>
        </div>
      )}

      <button type="submit" className="consoleLogin__submit" disabled={busy || !enabled}>
        {busy ? "Please wait…" : buttons[mode]}
      </button>

      {mode === "signIn" ? (
        <p className="consoleLogin__note">
          No account yet? Console access comes with early access.
          <br />
          <Link to="/pricing/">Request early access →</Link>
        </p>
      ) : (
        <p className="consoleLogin__note">
          <button type="button" className="consoleLogin__link" onClick={() => { setMode("signIn"); setError(""); }}>
            ← Back to sign in
          </button>
        </p>
      )}
      <p className="consoleLogin__lock">🔒 Secured by Amazon Cognito</p>
    </form>
  );
};

// The view comes from the address (#a, #account, ...), so the footer and the
// sidebar can link straight to a product or the Account page.
const viewFromHash = (hash, products) => {
  const v = (hash || "").replace(/^#/, "");
  if (v === "account") return "account";
  return products.some((p) => p.key === v) ? v : "overview";
};

// Until a product sends real data its page explains what will appear, instead
// of showing zeros or made-up numbers.
const ProductEmpty = ({ product }) => (
  <div className="consoleEmpty" style={{ "--c": product.color }}>
    <div className="consoleEmpty__icon" aria-hidden="true">{product.icon}</div>
    <h2 className="consoleEmpty__title">No data yet</h2>
    <p className="consoleEmpty__lead">{product.emptyLead}</p>
    <div className="consoleEmpty__cols">
      <div>
        <h3>What you'll see here</h3>
        <ul>
          {product.emptyItems.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </div>
      <div>
        <h3>Setup</h3>
        <p className="consoleEmpty__step is-done">✓ Your Console account is ready</p>
        <p className="consoleEmpty__step is-now"><span>●</span> {product.setupStep}</p>
        <p className="consoleEmpty__step">○ First data arrives, and your dashboard fills in</p>
      </div>
    </div>
    <p className="consoleEmpty__help">
      We're setting this up with you. Questions? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
    </p>
  </div>
);

// A product's dashboard once real data exists: headline numbers, then the latest
// events. Until then (or if the data can't be loaded) the "No data yet" screen.
const ProductData = ({ product, data }) => (
  <div className="consoleData" style={{ "--c": product.color }}>
    {data.tiles?.length > 0 && (
      <div className="consoleData__tiles">
        {data.tiles.map((t) => (
          <div key={t.label} className="consoleData__tile">
            <p>{t.label}</p>
            <h3>{t.value}</h3>
            {t.note && <small>{t.note}</small>}
          </div>
        ))}
      </div>
    )}
    {data.events?.length > 0 && (
      <div className="consoleData__card">
        <h3>Latest activity</h3>
        <table>
          <thead><tr><th>Time</th><th>What happened</th><th>Details</th><th>Result</th></tr></thead>
          <tbody>
            {data.events.map((e, i) => (
              <tr key={`${e.time}-${i}`}>
                <td>{e.time ? new Date(e.time).toLocaleString() : ""}</td>
                <td>{e.title}</td>
                <td>{e.detail}</td>
                <td>{e.status && <span className={`consoleData__status is-${e.level || "info"}`}>{e.status}</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
    {data.updatedAt && <p className="consoleData__updated">Updated {new Date(data.updatedAt).toLocaleString()}</p>}
  </div>
);

const ProductView = ({ product }) => {
  const { loadAuth } = useAuth();
  const [state, setState] = useState({ loading: true, data: null });

  useEffect(() => {
    let live = true;
    setState({ loading: true, data: null });
    loadAuth()
      .then((auth) => auth.fetchDashboard(product.key))
      .then((data) => live && setState({ loading: false, data }))
      .catch(() => live && setState({ loading: false, data: { empty: true, failed: true } }));
    return () => { live = false; };
  }, [product.key, loadAuth]);

  if (state.loading) return <p className="consoleData__loading">Loading…</p>;
  if (!state.data || state.data.empty) return <ProductEmpty product={product} />;
  return <ProductData product={product} data={state.data} />;
};

// Cognito's password rules, checked as you type.
const PASSWORD_RULES = [
  ["8+ characters", (v) => v.length >= 8],
  ["an upper-case letter", (v) => /[A-Z]/.test(v)],
  ["a lower-case letter", (v) => /[a-z]/.test(v)],
  ["a number", (v) => /[0-9]/.test(v)],
];

const ChangePassword = () => {
  const { loadAuth } = useAuth();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (next !== confirm) {
      setError("The two new passwords don't match.");
      return;
    }
    setBusy(true);
    const auth = await loadAuth();
    try {
      await auth.changePassword(current, next);
      setCurrent("");
      setNext("");
      setConfirm("");
      setNotice("Your password is changed.");
    } catch (err) {
      setError(err?.name === "NotAuthorizedException"
        ? "Your current password isn't right. Try again."
        : auth.friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="consoleApp__card consoleApp__form" style={{ "--c": "#0ca9c5" }} onSubmit={onSubmit}>
      <h2>Change password</h2>
      {notice && <p className="consoleLogin__notice">{notice}</p>}
      {error && <p className="consoleLogin__error" role="alert">{error}</p>}
      <Field label="Current password" type="password" autoComplete="current-password" required
        value={current} onChange={(e) => setCurrent(e.target.value)} />
      <Field label="New password" type="password" autoComplete="new-password" required minLength={8}
        value={next} onChange={(e) => setNext(e.target.value)} />
      <p className="consoleApp__rules">
        {PASSWORD_RULES.map(([label, ok]) => (
          <span key={label} className={ok(next) ? "is-ok" : ""}>{ok(next) ? "✓" : "○"} {label}</span>
        ))}
      </p>
      <Field label="Confirm new password" type="password" autoComplete="new-password" required
        value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      <button type="submit" className="consoleApp__button" disabled={busy}>
        {busy ? "Please wait…" : "Update password"}
      </button>
    </form>
  );
};

const Dashboard = ({ user, hash }) => {
  const products = productsForGroups(user.groups);
  const view = viewFromHash(hash, products);
  const current = products.find((p) => p.key === view);
  const sideLink = (key) => `/console/${key === "overview" ? "" : `#${key}`}`;

  return (
    <div className="consoleApp">
      <aside className="consoleApp__side">
        <p className="consoleApp__sideTitle">CONSOLE</p>
        <Link to={sideLink("overview")} className={`consoleApp__sideItem${view === "overview" ? " is-on" : ""}`}>
          ▦ Overview
        </Link>
        {products.map((p) => (
          <Link key={p.key} to={sideLink(p.key)} style={{ "--c": p.color }}
            className={`consoleApp__sideItem${view === p.key ? " is-on" : ""}`}>
            <span className="consoleApp__dot" />{p.key.toUpperCase()} · {p.shortName}
          </Link>
        ))}
        <Link to={sideLink("account")}
          className={`consoleApp__sideItem consoleApp__sideItem--gap${view === "account" ? " is-on" : ""}`}>
          ⚙ Account
        </Link>
      </aside>

      <section className="consoleApp__main">
        {view === "overview" && (
          <>
            <h1 className="consoleApp__title">Welcome back, {user.name}</h1>
            <p className="consoleApp__sub">Your products</p>
            {products.length === 0 ? (
              <div className="consoleApp__empty">
                Your account doesn't include any products yet. Contact us at{" "}
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we'll set it up.
              </div>
            ) : (
              <div className="consoleApp__grid">
                {products.map((p) => (
                  <div key={p.key} className="consoleApp__card" style={{ "--c": p.color }}>
                    <span className="consoleApp__badge">Pilot active</span>
                    <h2>{p.name}</h2>
                    <p>No data yet. We're setting this up with you.</p>
                    <Link to={sideLink(p.key)} className="consoleApp__open">Open →</Link>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {current && (
          <>
            <div className="consoleApp__head">
              <h1 className="consoleApp__title">{current.name}</h1>
              <span className="consoleApp__badge">Pilot active</span>
            </div>
            <ProductView product={current} />
          </>
        )}

        {view === "account" && (
          <>
            <h1 className="consoleApp__title">Account</h1>
            <p className="consoleApp__sub">Your details and sign-in</p>
            <div className="consoleApp__account">
              <div className="consoleApp__card" style={{ "--c": "#5c7893" }}>
                <h2>Your details</h2>
                <p><b>Name:</b> {user.name}</p>
                <p><b>Email:</b> {user.email}</p>
                <p><b>Products:</b> {products.length ? products.map((p) => p.shortName).join(", ") : "none yet"}</p>
              </div>
              <ChangePassword />
            </div>
          </>
        )}
      </section>
    </div>
  );
};

export default function ConsolePage({ location }) {
  const { status, user } = useAuth();

  // template2 lets both screens run edge to edge, like the other pages' headers.
  return (
    <div className="template2">
      {status === "signedIn" && user ? (
        <Dashboard user={user} hash={location?.hash} />
      ) : (
        <div className="consoleLogin">
          <SignInBackground />
          {status === "loading" ? <p className="consoleLogin__loading">Loading…</p> : <SignInCard />}
        </div>
      )}
    </div>
  );
}

export const Head = ({ location }) => (
  <SeoHead path={location.pathname} pageTitle="Console" description="Sign in to the DataNexus core Console." noindex />
);
