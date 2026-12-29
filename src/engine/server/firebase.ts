import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore as firestore } from 'firebase-admin/firestore';

/** Menerima JSON mentah, JSON berkutip ganda, atau base64: semuanya lazim di env hosting. */
function parseServiceAccount(input: string) {
  const text = input.trim().replace(/^(['"])([\s\S]*)\1$/, '$2').trim();
  for (const candidate of [text, Buffer.from(text, 'base64').toString('utf8')]) {
    try {
      let value = JSON.parse(candidate);
      if (typeof value === 'string') value = JSON.parse(value);
      const projectId = value.project_id ?? value.projectId;
      const clientEmail = value.client_email ?? value.clientEmail;
      const privateKey = value.private_key ?? value.privateKey;
      if (projectId && clientEmail && privateKey) {
        return { projectId, clientEmail, privateKey: String(privateKey).replace(/\\n/g, '\n').replace(/\r/g, '') };
      }
    } catch { /* coba bentuk berikutnya */ }
  }
  throw new Error('FIREBASE_SERVICE_ACCOUNT harus berisi JSON service account yang valid (project_id, client_email, private_key).');
}

export function getFirestore() {
  const existing = getApps()[0];
  if (existing) return firestore(existing);
  const candidates = [process.env.FIREBASE_SERVICE_ACCOUNT, process.env.FIREBASE_SERVICE_ACCOUNT_JSON].filter((v): v is string => Boolean(v?.trim()));
  if (!candidates.length) throw new Error('FIREBASE_SERVICE_ACCOUNT atau FIREBASE_SERVICE_ACCOUNT_JSON belum dikonfigurasi.');
  let failure: unknown;
  for (const raw of candidates) {
    try { return firestore(initializeApp({ credential: cert(parseServiceAccount(raw)) })); } catch (error) { failure = error; }
  }
  throw failure;
}
