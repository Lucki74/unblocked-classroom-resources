// Shared by the settings page and /api/scores. 3–16 letters, digits or underscores.
const SHAPE = /^[A-Za-z0-9_]{3,16}$/;
// Short on purpose: catches the obvious ones, matched against the name with underscores and digits stripped.
const BLOCKED = ['fuck', 'shit', 'bitch', 'cunt', 'dick', 'pussy', 'nigg', 'fag', 'slut', 'whore', 'rape', 'nazi', 'hitler', 'porn'];

export function validNickname(name: string) {
  if (!SHAPE.test(name)) return false;
  const flat = name.toLowerCase().replace(/[_0-9]/g, '');
  return !BLOCKED.some((w) => flat.includes(w));
}
