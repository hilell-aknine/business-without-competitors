// The AI teacher's source text (private_course_lessons.tutor_grounding) is kept
// encrypted in the database. RLS decides who may read a lesson row; the learner's
// own token still fetches it, but what comes back is ciphertext only this server
// can open. The row's address is authenticated too, so text copied from one
// lesson to another does not open.
//
// Format: 'enc1:' + base64( 12-byte IV || 16-byte GCM tag || ciphertext )
// Key: KB_SECRET, the same one as api/_kb. Migration 019 refuses to open a
// course to everyone while any of its lessons is still plain text.

import crypto from 'node:crypto';

const PREFIX = 'enc1:';

function key() {
  const hex = process.env.KB_SECRET || '';
  if (!/^[0-9a-f]{64}$/i.test(hex)) throw new Error('KB_SECRET missing or malformed');
  return Buffer.from(hex, 'hex');
}
const address = (courseId, ord) => Buffer.from(`tutor_grounding|${courseId}|${ord}`, 'utf8');

export function encryptGrounding(text, courseId, ord) {
  if (!text || text.startsWith(PREFIX)) return text;
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key(), iv);
  c.setAAD(address(courseId, ord));
  const data = Buffer.concat([c.update(text, 'utf8'), c.final()]);
  return PREFIX + Buffer.concat([iv, c.getAuthTag(), data]).toString('base64');
}

// Text that was never encrypted comes back as it is. Throws when it cannot open.
export function decryptGrounding(value, courseId, ord) {
  if (typeof value !== 'string' || !value.startsWith(PREFIX)) return value;
  const buf = Buffer.from(value.slice(PREFIX.length), 'base64');
  const d = crypto.createDecipheriv('aes-256-gcm', key(), buf.subarray(0, 12), { authTagLength: 16 });
  d.setAuthTag(buf.subarray(12, 28));
  d.setAAD(address(courseId, ord));
  return Buffer.concat([d.update(buf.subarray(28)), d.final()]).toString('utf8');
}
