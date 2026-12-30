// Does this Enter mean Send? (DR-2528)
// On a computer, yes. On a phone the keyboard gives an Enter by itself while a word is being finished or spoken, so there only the
// Send button sends, and Enter is a new line. An Enter that belongs to a word still being made never sends anywhere.
export function onPhone() {
  try {
    return window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}

export function entersSend(e) {
  if (!e || e.key !== 'Enter' || e.shiftKey) return false;
  const n = e.nativeEvent || e;
  if (n.isComposing || n.keyCode === 229) return false;
  return !onPhone();
}

/** For a box inside a form, where Enter would send the form: hold it unless it means Send. */
export function holdEnter(e) {
  if (e.key === 'Enter' && !entersSend(e)) e.preventDefault();
}
