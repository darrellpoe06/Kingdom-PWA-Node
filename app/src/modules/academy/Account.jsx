// Register, sign in, recover a password, and keep a profile.
import React, { useEffect, useState } from 'react';
import supabase, { signOutHere } from '../../lib/supabase.js';
import { Go } from './nav.jsx';
import { Heading } from './blocks.jsx';
import * as A from './account.js';
import { itemFor, readIntent } from './intent.js';
import { track } from './pixel.js';
import { money } from './catalog.js';

export function useSession() {
  const [session, setSession] = useState(undefined);
  useEffect(() => {
    let on = true;
    const set = (s) => on && setSession(s || null);
    supabase.auth.getSession().then(
      (r) => set(r?.data?.session),
      () => set(null)
    );
    const { data } = supabase.auth.onAuthStateChange((_e, s) => set(s));
    return () => {
      on = false;
      data?.subscription?.unsubscribe();
    };
  }, []);
  return session;
}

export const Frame = ({ title, lead, children }) => (
  <section className="pa-sec">
    <div className="pa-wrap">
      <Heading level={1} title={title} lead={lead} />
      <div className="pa-formbox">{children}</div>
    </div>
  </section>
);

const Field = ({ label, id, ...input }) => (
  <label className="pa-field" htmlFor={id}>
    <span>{label}</span>
    <input id={id} name={id} {...input} />
  </label>
);
const Check = ({ label, checked, onChange }) => (
  <label className="pa-check">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span>{label}</span>
  </label>
);

// One form shape: hold the button while working, then say what happened.
function Form({ button, onSubmit, disabled, children }) {
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState(null);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setSaid(null);
    setSaid(await onSubmit());
    setBusy(false);
  };
  return (
    <form className="pa-form" onSubmit={submit} noValidate>
      {children}
      <button type="submit" className="pa-btn pa-btn-red focus:outline focus:outline-2" disabled={busy || disabled}>
        {busy ? 'Working…' : button}
      </button>
      <p role="status" className={said && !said.ok ? 'pa-said pa-said-no' : 'pa-said'}>
        {said?.message || ''}
      </p>
    </form>
  );
}

const useFields = (start) => {
  const [v, setV] = useState(start);
  return [v, (k) => (e) => setV((was) => ({ ...was, [k]: e?.target ? e.target.value : e })), setV];
};
const origin = () => window.location.origin;

export function Login() {
  const session = useSession();
  const [v, set] = useFields({ email: '', password: '' });
  if (session) return <Account />;
  return (
    <Frame title="Student Login">
      <Form button="Sign in" onSubmit={() => A.signIn(supabase, v)}>
        <Field label="Email" id="email" type="email" autoComplete="email" value={v.email} onChange={set('email')} />
        <Field label="Password" id="password" type="password" autoComplete="current-password" value={v.password} onChange={set('password')} />
      </Form>
      <p className="pa-row">
        <Go to="reset">Forgot your password?</Go>
        {A.mayRegister(session) && <Go to="register">Create an account</Go>}
      </p>
      <Kept />
    </Frame>
  );
}

export function Register() {
  const session = useSession();
  const [v, set] = useFields({ name: '', email: '', password: '', marketing: false });
  const open = A.mayRegister(session);
  const create = async () => {
    const r = await A.register(supabase, v, { origin: origin() });
    if (r.ok) track('CompleteRegistration');
    return r;
  };
  // Signed in already (a new account signs in at once): their account page carries the next step.
  if (session) return <Account />;
  return (
    <Frame title="Create your student account" lead={open ? undefined : 'Registration is not open yet.'}>
      <Form button="Create account" disabled={!open} onSubmit={create}>
        <Field label="Full name" id="name" autoComplete="name" value={v.name} onChange={set('name')} />
        <Field label="Email" id="email" type="email" autoComplete="email" value={v.email} onChange={set('email')} />
        <Field
          label={`Password (${A.MIN_PASSWORD} characters or more)`}
          id="password"
          type="password"
          autoComplete="new-password"
          value={v.password}
          onChange={set('password')}
        />
        <Check label="Email me about new courses and offers." checked={v.marketing} onChange={set('marketing')} />
        <p className="pa-muted">
          Read the <Go to="terms">terms</Go> and <Go to="privacy">privacy policy</Go>.
        </p>
      </Form>
      <p className="pa-row">
        <Go to="login">I already have an account</Go>
      </p>
      <Kept />
    </Frame>
  );
}

/** The reset link's token, read once and then taken out of the address bar. */
function useResetToken() {
  const [token] = useState(() => new URLSearchParams(window.location.search).get('token_hash') || '');
  useEffect(() => {
    if (token) window.history.replaceState({}, '', window.location.pathname);
  }, [token]);
  return token;
}

export function Reset() {
  const session = useSession();
  const token = useResetToken();
  const [v, set] = useFields({ email: '', password: '', again: '' });
  const [done, setDone] = useState(false);
  const save = async () => {
    const r = token && !done ? await A.resetWithToken(supabase, token, v.password, v.again) : await A.setPassword(supabase, v.password, v.again);
    if (r.ok) setDone(true);
    return r;
  };
  if (session === undefined) return <Frame title="Password" lead="One moment…" />;
  return session || token ? (
    <Frame title="Choose a new password">
      <Form button="Save new password" onSubmit={save}>
        <Field label="New password" id="password" type="password" autoComplete="new-password" value={v.password} onChange={set('password')} />
        <Field label="The same again" id="again" type="password" autoComplete="new-password" value={v.again} onChange={set('again')} />
      </Form>
      {done && (
        <p className="pa-row">
          <Go to="dashboard">My courses</Go>
        </p>
      )}
    </Frame>
  ) : (
    <Frame title="Reset your password">
      <Form button="Send reset link" onSubmit={() => A.requestReset(v.email)}>
        <Field label="Email" id="email" type="email" autoComplete="email" value={v.email} onChange={set('email')} />
      </Form>
      <p className="pa-row">
        <Go to="login">Back to sign in</Go>
      </p>
    </Frame>
  );
}

/** What they came to buy, so making an account or confirming an email does not lose it. */
function Kept({ ready }) {
  const id = readIntent();
  const item = id && itemFor(id);
  if (!item) return null;
  return ready ? (
    <p className="pa-row">
      <Go to="enroll" id={id} className="pa-btn pa-btn-red">
        Continue your order: {item.title}, {money(item.price)}
      </Go>
    </p>
  ) : (
    <p className="pa-muted pa-center">
      You were enrolling in {item.title}. We keep your place. <Go to="enroll" id={id}>Back to it</Go>.
    </p>
  );
}

/** Opened from the mailed link: prove the address, then take the link's token out of the address bar. */
function useVerifyLink() {
  const [said, setSaid] = useState(null);
  useEffect(() => {
    const at = new URL(window.location.href);
    const token = at.searchParams.get('verify');
    if (!token) return;
    at.searchParams.delete('verify');
    window.history.replaceState({}, '', at);
    A.confirmVerification(token).then(setSaid);
  }, []);
  return said;
}

const proved = (profile, user) => String(profile?.verified_email || '').toLowerCase() === String(user?.email || '').toLowerCase();

export function Account() {
  const linked = useVerifyLink();
  const session = useSession();
  const [state, setState] = useState(null);
  const [v, set, setAll] = useFields({ full_name: '', phone: '', marketing_consent: false });
  const user = session?.user;
  const id = user?.id;
  useEffect(() => {
    if (!id) return undefined;
    let on = true;
    A.loadProfile(supabase, user).then((r) => {
      if (!on) return;
      setState(r);
      if (r.profile) setAll(r.profile);
    });
    return () => {
      on = false;
    };
  }, [id, linked]); // eslint-disable-line react-hooks/exhaustive-deps
  if (session === undefined) return <Frame title="My account" lead="One moment…" />;
  if (!session)
    return (
      <Frame title="My account" lead="Sign in to see your account.">
        {linked && (
          <p role="status" className={linked.ok ? 'pa-said' : 'pa-said pa-said-no'}>
            {linked.message}
          </p>
        )}
        <p className="pa-row">
          <Go to="login" className="pa-btn pa-btn-red">
            Sign in
          </Go>
        </p>
      </Frame>
    );
  return (
    <Frame title="My account" lead={user.email}>
      {!state && <p role="status">Loading your profile…</p>}
      {state && !state.ok && (
        <p className="pa-said pa-said-no" role="alert">
          {state.message}
        </p>
      )}
      {state?.ok && !state.profile && !A.mayRegister(session) && <p className="pa-lead">This sign-in is not an Academy student account.</p>}
      {state?.ok && !state.profile && A.mayRegister(session) && (
        <Form
          button="Set up my student profile"
          onSubmit={async () => {
            const r = await A.becomeStudent(supabase, { name: v.full_name, marketing: v.marketing_consent });
            if (r.ok) setState(await A.loadProfile(supabase, user));
            return r;
          }}
        >
          <p className="pa-lead">You are signed in. Set up a student profile to enroll in courses.</p>
          <Field label="Full name" id="full_name" autoComplete="name" value={v.full_name} onChange={set('full_name')} />
          <Check label="Email me about new courses and offers." checked={v.marketing_consent} onChange={set('marketing_consent')} />
        </Form>
      )}
      {linked && (
        <p role="status" className={linked.ok ? 'pa-said' : 'pa-said pa-said-no'}>
          {linked.message}
        </p>
      )}
      {state?.profile && !proved(state.profile, user) && (
        <Form button="Send the confirmation link" onSubmit={() => A.sendVerification(supabase)}>
          <p className="pa-lead">Confirm your email address before your first purchase. Open the link we emailed you, or send a new one.</p>
        </Form>
      )}
      {state?.profile && proved(state.profile, user) && <Kept ready />}
      {state?.profile && (
        <Form button="Save profile" onSubmit={() => A.saveProfile(supabase, user, v)}>
          <Field label="Full name" id="full_name" autoComplete="name" value={v.full_name} onChange={set('full_name')} />
          <Field label="Phone (optional)" id="phone" type="tel" autoComplete="tel" value={v.phone} onChange={set('phone')} />
          <Check label="Email me about new courses and offers." checked={v.marketing_consent} onChange={set('marketing_consent')} />
        </Form>
      )}
      <p className="pa-row">
        <Go to="dashboard">My courses</Go>
        <Go to="reset">Change password</Go>
        <button type="button" className="pa-btn pa-btn-line focus:outline focus:outline-2" onClick={() => signOutHere()}>
          Sign out
        </button>
      </p>
    </Frame>
  );
}
