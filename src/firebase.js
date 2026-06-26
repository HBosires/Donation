// ─────────────────────────────────────────────────────────────────────────────
//  TBOF Firebase Configuration & Service Layer
//  ─────────────────────────────────────────────────────────────────────────────
//  SETUP INSTRUCTIONS:
//  1. Go to https://console.firebase.google.com
//  2. Create a new project → "Donation Platform"
//  3. Add a Web App → copy the firebaseConfig object values below
//  4. Enable Firestore Database (Build → Firestore Database → Create database)
//  5. Enable Authentication (Build → Authentication → Sign-in method → Email/Password)
//  6. Replace the placeholder values in firebaseConfig with your real values
//  7. Run:  npm install firebase
// ─────────────────────────────────────────────────────────────────────────────

import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  where,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  updateProfile,
} from "firebase/auth";

// ─── YOUR FIREBASE CONFIG ────────────────────────────────────────────────────
//  Replace these values with the ones from your Firebase console.
const firebaseConfig = {
  apiKey:            "AIzaSyCTzv46k-6tRkv00mi29iUhIoH-S4p7M-w",
  authDomain:        "tbof-donation.firebaseapp.com",
  projectId:         "tbof-donation",
  storageBucket:     "tbof-donation.firebasestorage.app",
  messagingSenderId: "644706457295",
  appId:             "1:644706457295:web:f28cf90e94a92e22a409ba",
  measurementId:     "G-R0VSRVCG96",
};

// ─── INITIALISE ──────────────────────────────────────────────────────────────
const app  = initializeApp(firebaseConfig);
export const db   = getFirestore(app);
export const auth = getAuth(app);

// ─────────────────────────────────────────────────────────────────────────────
//  AUTHENTICATION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Sign in with email and password.
 * Returns the Firebase user object on success.
 */
export async function loginUser(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

/**
 * Sign out the current user.
 */
export async function logoutUser() {
  await signOut(auth);
}

/**
 * Subscribe to auth state changes.
 * callback receives the user object (or null when signed out).
 * Returns an unsubscribe function.
 */
export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}

/**
 * Change the current user's password.
 * Requires the user's current password for re-authentication.
 */
export async function changePassword(currentPassword, newPassword) {
  const user       = auth.currentUser;
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}

/**
 * Update the current user's display name in Firebase Auth.
 */
export async function updateUserDisplayName(name) {
  await updateProfile(auth.currentUser, { displayName: name });
}

// ─────────────────────────────────────────────────────────────────────────────
//  USER PROFILES  (Firestore collection: "users")
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Fetch a user's profile document from Firestore.
 */
export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

/**
 * Create or overwrite a user profile document.
 * Called after first login to ensure the profile record exists.
 */
export async function upsertUserProfile(uid, data) {
  await updateDoc(doc(db, "users", uid), { ...data, updatedAt: serverTimestamp() })
    .catch(async () => {
      // Document doesn't exist yet — create it
      const { setDoc } = await import("firebase/firestore");
      await setDoc(doc(db, "users", uid), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    });
}

/**
 * Update specific fields on a user profile.
 */
export async function updateUserProfile(uid, fields) {
  await updateDoc(doc(db, "users", uid), { ...fields, updatedAt: serverTimestamp() });
}

// ─────────────────────────────────────────────────────────────────────────────
//  DONATIONS  (Firestore collection: "donations")
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Save a new donation to Firestore.
 * Returns the new document reference.
 *
 * Expected shape:
 * {
 *   donorName, email, amount, currency, cause,
 *   frequency, method, anonymous, createdAt
 * }
 */
export async function saveDonation(data) {
  return await addDoc(collection(db, "donations"), {
    ...data,
    createdAt: serverTimestamp(),
  });
}

/**
 * Fetch all donations, newest first.
 */
export async function getDonations(limitCount = 100) {
  const q    = query(collection(db, "donations"), orderBy("createdAt", "desc"), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/**
 * Subscribe to live donation updates (real-time).
 * callback(donations[]) is called whenever data changes.
 * Returns an unsubscribe function — call it on component unmount.
 *
 * Example:
 *   const unsub = subscribeToDonations(10, data => setDonations(data));
 *   useEffect(() => () => unsub(), []);
 */
export function subscribeToDonations(limitCount = 20, callback) {
  const q = query(
    collection(db, "donations"),
    orderBy("createdAt", "desc"),
    limit(limitCount)
  );
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
}

/**
 * Search donations by donor name (case-insensitive prefix match via nameLower field).
 */
export async function searchDonations(searchTerm) {
  const lower = searchTerm.toLowerCase();
  const q     = query(
    collection(db, "donations"),
    where("nameLower", ">=", lower),
    where("nameLower", "<=", lower + "\uf8ff"),
    orderBy("nameLower"),
    limit(50)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/**
 * Fetch donations filtered by cause.
 */
export async function getDonationsByCause(cause) {
  const q    = query(collection(db, "donations"), where("cause", "==", cause), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ─────────────────────────────────────────────────────────────────────────────
//  CAMPAIGNS  (Firestore collection: "campaigns")
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Fetch all campaigns.
 */
export async function getCampaigns() {
  const snap = await getDocs(collection(db, "campaigns"));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/**
 * Subscribe to live campaign updates.
 */
export function subscribeToCampaigns(callback) {
  return onSnapshot(collection(db, "campaigns"), snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
}

/**
 * Update a campaign's raised amount by a given delta.
 * Called automatically after a new donation is saved.
 */
export async function incrementCampaignRaised(campaignName, amount) {
  const q    = query(collection(db, "campaigns"), where("name", "==", campaignName));
  const snap = await getDocs(q);
  if (snap.empty) return;
  const ref = snap.docs[0].ref;
  const { increment } = await import("firebase/firestore");
  await updateDoc(ref, { raised: increment(amount) });
}

// ─────────────────────────────────────────────────────────────────────────────
//  DASHBOARD STATS  (Firestore collection: "stats" → single doc "summary")
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Subscribe to live dashboard summary stats.
 * Firestore document shape:
 * { totalRaised, totalDonors, avgDonation, monthlyData: [...] }
 */
export function subscribeToStats(callback) {
  return onSnapshot(doc(db, "stats", "summary"), snap => {
    if (snap.exists()) callback({ id: snap.id, ...snap.data() });
  });
}

/**
 * Recalculate and write summary stats.
 * Call this after each new donation is recorded.
 */
export async function recalculateStats() {
  const snap = await getDocs(collection(db, "donations"));
  const donations = snap.docs.map(d => d.data());
  const totalRaised  = donations.reduce((s, d) => s + (d.amount || 0), 0);
  const totalDonors  = donations.length;
  const avgDonation  = totalDonors > 0 ? Math.round(totalRaised / totalDonors) : 0;

  const { setDoc } = await import("firebase/firestore");
  await setDoc(doc(db, "stats", "summary"), {
    totalRaised,
    totalDonors,
    avgDonation,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

// ─────────────────────────────────────────────────────────────────────────────
//  FIRESTORE SEED DATA
//  Run seedFirestore() once from your browser console to populate the database.
//  Import this function in your app temporarily, call it, then remove it.
// ─────────────────────────────────────────────────────────────────────────────
export async function seedFirestore() {
  const { setDoc } = await import("firebase/firestore");

  // Campaigns
  const campaigns = [
    { name:"Education Fund",    raised:42800, goal:60000, icon:"🎓", color:"#1E7BAA" },
    { name:"Community Dev",     raised:31200, goal:40000, icon:"🏘️", color:"#3A9EC8" },
    { name:"Youth Empowerment", raised:18500, goal:25000, icon:"✊", color:"#1AA8A0" },
    { name:"Health & Welfare",  raised:27900, goal:35000, icon:"❤️", color:"#2ABCB4" },
  ];
  for (const c of campaigns) {
    await addDoc(collection(db, "campaigns"), c);
  }

  // Sample donations
  const donors = [
    { donorName:"Eleanor Voss",     email:"eleanor@example.com", amount:250,  cause:"Education Fund",    method:"Card",         currency:"USD", anonymous:false },
    { donorName:"James Okafor",     email:"james@example.com",   amount:1000, cause:"Community Dev",     method:"M-Pesa",       currency:"KES", anonymous:false },
    { donorName:"Priya Mehta",      email:"priya@example.com",   amount:75,   cause:"Youth Empowerment", method:"Card",         currency:"USD", anonymous:false },
    { donorName:"Thomas Blanc",     email:"thomas@example.com",  amount:500,  cause:"Education Fund",    method:"Airtel Money", currency:"EUR", anonymous:false },
    { donorName:"Aisha Kamara",     email:"aisha@example.com",   amount:150,  cause:"Health & Welfare",  method:"M-Pesa",       currency:"KES", anonymous:false },
    { donorName:"Lucas Ferreira",   email:"lucas@example.com",   amount:300,  cause:"Community Dev",     method:"Card",         currency:"USD", anonymous:false },
    { donorName:"Sophie Laurent",   email:"sophie@example.com",  amount:50,   cause:"Youth Empowerment", method:"M-Pesa",       currency:"EUR", anonymous:true  },
    { donorName:"Kwame Asante",     email:"kwame@example.com",   amount:800,  cause:"Education Fund",    method:"M-Pesa",       currency:"KES", anonymous:false },
    { donorName:"Fatima Al-Rashid", email:"fatima@example.com",  amount:200,  cause:"Health & Welfare",  method:"Card",         currency:"USD", anonymous:false },
    { donorName:"David Mwangi",     email:"david@example.com",   amount:450,  cause:"Community Dev",     method:"Airtel Money", currency:"KES", anonymous:false },
    { donorName:"Amara Diallo",     email:"amara@example.com",   amount:120,  cause:"Youth Empowerment", method:"M-Pesa",       currency:"USD", anonymous:false },
    { donorName:"Chen Wei",         email:"chen@example.com",    amount:600,  cause:"Education Fund",    method:"Card",         currency:"USD", anonymous:false },
  ];
  for (const d of donors) {
    await addDoc(collection(db, "donations"), {
      ...d,
      nameLower: d.donorName.toLowerCase(),
      createdAt: serverTimestamp(),
    });
  }

  // Summary stats doc
  const totalRaised = donors.reduce((s,d) => s+d.amount, 0);
  await setDoc(doc(db, "stats", "summary"), {
    totalRaised,
    totalDonors: donors.length,
    avgDonation: Math.round(totalRaised / donors.length),
    updatedAt: serverTimestamp(),
  });

  console.log("✅ Firestore seeded successfully!");
}

// ─────────────────────────────────────────────
//  AUTH — Create account & password reset
// ─────────────────────────────────────────────

/** Register a new user with email + password. Returns the Firebase user object. */
export async function createUser(email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  return cred.user;
}

/** Send a password-reset email to the given address. */
export async function sendPasswordReset(email) {
  await sendPasswordResetEmail(auth, email);
}

// ─────────────────────────────────────────────
//  DONOR HISTORY
// ─────────────────────────────────────────────

/**
 * Fetch all donations for a given donor email address,
 * ordered by most recent first.
 */
export async function getDonationsByEmail(email) {
  const { query, collection, where, orderBy, getDocs } = await import("firebase/firestore");
  const q = query(
    collection(db, "donations"),
    where("email", "==", email),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ─────────────────────────────────────────────
//  REMINDERS  (stored under users/{uid}/reminders)
// ─────────────────────────────────────────────

/**
 * Save a new reminder for a user.
 * @param {string} uid   - Firebase Auth UID
 * @param {object} data  - { label, amount, cause, frequency, day, email, active }
 */
export async function saveReminder(uid, data) {
  const { addDoc, collection, serverTimestamp } = await import("firebase/firestore");
  await addDoc(collection(db, "users", uid, "reminders"), {
    ...data,
    createdAt: serverTimestamp(),
  });
}

/**
 * Fetch all reminders for a user, newest first.
 * @param {string} uid
 */
export async function getReminders(uid) {
  const { query, collection, orderBy, getDocs } = await import("firebase/firestore");
  const q = query(
    collection(db, "users", uid, "reminders"),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/**
 * Delete a specific reminder.
 * @param {string} uid        - Firebase Auth UID
 * @param {string} reminderId - Firestore document ID
 */
export async function deleteReminder(uid, reminderId) {
  const { doc, deleteDoc } = await import("firebase/firestore");
  await deleteDoc(doc(db, "users", uid, "reminders", reminderId));
}
