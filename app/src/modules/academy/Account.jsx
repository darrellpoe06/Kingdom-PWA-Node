// Register, sign in, recover a password, and keep a profile.
import React, { useEffect, useState } from 'react';
import supabase from '../../lib/supabase.js';
import { Go } from './nav.jsx';
import { Heading } from './blocks.jsx';
import * as A from './account.js';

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
    </Frame>
  );
}

export function Register() {
  const session = useSession();
  const [v, set] = useFields({ name: '', email: '', password: '', marketing: false });
  const open = A.mayRegister(session);
  return (
    <Frame title="Create your student account" lead={open ? undefined : 'Registration is not open yet.'}>
      <Form button="Create account" disabled={!open} onSubmit={() => A.register(supabase, v, { origin: origin() })}>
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
    </Frame>
  );
}

export function Reset() {
  const session = useSession();
  const [v, set] = useFields({ email: '', password: '', again: '' });
  if (session === undefined) return <Frame title="Password" lead="One moment…" />;
  return session ? (
    <Frame title="Choose a new password">
      <Form button="Save new password" onSubmit={() => A.setPassword(supabase, v.password, v.again)}>
        <Field label="New password" id="password" type="password" autoComplete="new-password" value={v.password} onChange={set('password')} />
        <Field label="The same again" id="again" type="password" autoComplete="new-password" value={v.again} onChange={set('again')} />
      </Form>
    </Frame>
  ) : (
    <Frame title="Reset your password">
      <Form button="Send reset link" onSubmit={() => A.requestReset(supabase, v.email, { origin: origin() })}>
        <Field label="Email" id="email" type="email" autoComplete="email" value={v.email} onChange={set('email')} />
      </Form>
      <p className="pa-row">
        <Go to="login">Back to sign in</Go>
      </p>
    </Frame>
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
          <p className="pa-lead">Confirm your email address before your first purchase.</p>
        </Form>
      )}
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
        <button type="button" className="pa-btn pa-btn-line focus:outline focus:outline-2" onClick={() => supabase.auth.signOut({ scope: 'local' })}>
          Sign out
        </button>
      </p>
    </Frame>
  );
}
