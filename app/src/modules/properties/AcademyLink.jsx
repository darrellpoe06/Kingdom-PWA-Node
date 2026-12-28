// The way into the Academy from the landlord's screen, for its two stewards only, while it is in private
// preview (DR-2444). A plain link: the Academy is its own page at /academy/ and reads the same sign-in.
import React, { useEffect, useState } from 'react';
import supabase from '../../lib/supabase.js';
import { isAdminEmail } from '../../lib/admin-allowlist.js';

export default function AcademyLink() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let on = true;
    Promise.resolve()
      .then(() => supabase.auth.getSession())
      .then((r) => {
        if (on) setShow(isAdminEmail(r?.data?.session?.user?.email));
      })
      .catch(() => {});
    return () => {
      on = false;
    };
  }, []);
  if (!show) return null;
  return (
    <a
      href="/academy/"
      className="inline-flex items-center min-h-[44px] px-4 border border-[#B91C1C] text-xs uppercase tracking-wider font-semibold focus:outline focus:outline-2"
    >
      Academy
    </a>
  );
}
