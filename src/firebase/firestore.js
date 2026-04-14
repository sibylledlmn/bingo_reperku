import {
  doc, getDoc, setDoc, collection, addDoc, query, where,
  onSnapshot, updateDoc, deleteDoc, getDocs, increment, serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from './config';

// Lignes gagnantes sur une grille 4×4 (indices dans le tableau cells)
export const BINGO_LINES = [
  [0,1,2,3], [4,5,6,7], [8,9,10,11], [12,13,14,15],  // lignes
  [0,4,8,12], [1,5,9,13], [2,6,10,14], [3,7,11,15],  // colonnes
  [0,5,10,15], [3,6,9,12],                             // diagonales
];

// 3 catégories — le bonus est unique globalement par catégorie
const BINGO_CATEGORIES = {
  ligne:     BINGO_LINES.slice(0, 4),
  colonne:   BINGO_LINES.slice(4, 8),
  diagonale: BINGO_LINES.slice(8, 10),
};

// Vérifie les nouveaux bingos et attribue les bonus (+5 pts, unique par catégorie globalement)
async function awardBingos(allValidatedPropIds) {
  const validatedSet = new Set(allValidatedPropIds);

  // Catégories déjà remportées globalement
  const globalRef = doc(db, 'bingoGlobal', 'categories');
  const globalSnap = await getDoc(globalRef);
  const claimed = globalSnap.exists() ? { ...globalSnap.data() } : {};

  const gridsSnap = await getDocs(collection(db, 'grids'));

  for (const gridDoc of gridsSnap.docs) {
    const playerName = gridDoc.id;
    const cells = gridDoc.data().cells ?? [];
    const playerSnap = await getDoc(doc(db, 'players', playerName));
    if (!playerSnap.exists()) continue;
    const playerBingos = playerSnap.data().bingos ?? [];

    for (const [category, lines] of Object.entries(BINGO_CATEGORIES)) {
      if (claimed[category]) continue;           // déjà pris globalement
      if (playerBingos.includes(category)) continue; // déjà attribué à ce joueur

      const completed = lines.some(line => line.every(idx => validatedSet.has(cells[idx])));
      if (!completed) continue;

      // Premier à compléter cette catégorie → bonus !
      claimed[category] = playerName;
      await setDoc(globalRef, claimed);
      await updateDoc(doc(db, 'players', playerName), {
        points: increment(5),
        bingos: [...playerBingos, category],
        lastScoredAt: serverTimestamp(),
      });
      playerBingos.push(category);
    }
  }
}

// Crée le doc joueur s'il n'existe pas encore
export async function initPlayer(name) {
  const playerRef = doc(db, 'players', name);
  const snap = await getDoc(playerRef);
  if (!snap.exists()) {
    await setDoc(playerRef, { name, points: 0, penalties: 0, excluded: false, lookalikeSubmitted: false, bingos: [], lastScoredAt: serverTimestamp() });
  }
}

// Sauvegarde la grille d'un joueur
export async function saveGrid(name, cellIds) {
  await setDoc(doc(db, 'grids', name), { cells: cellIds });
}

// Charge la grille d'un joueur
export async function loadGrid(name) {
  const snap = await getDoc(doc(db, 'grids', name));
  return snap.exists() ? snap.data().cells : null;
}

// Upload photo → retourne l'URL
async function uploadPhoto(file, path) {
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

// Soumettre une demande de validation
export async function submitValidation({ userName, propId, propText, difficulty, requiresPhoto, photoFile }) {
  let photoUrl = null;
  if (photoFile) {
    photoUrl = await uploadPhoto(photoFile, `submissions/${userName}_${propId}_${Date.now()}`);
  }
  await addDoc(collection(db, 'submissions'), {
    userName, propId, propText, difficulty, requiresPhoto, photoUrl,
    status: 'pending',
    submittedAt: serverTimestamp(),
  });
}

// Soumettre un sosie
export async function submitLookalike({ submitterName, lookalikeName, photoFile }) {
  const photoUrl = await uploadPhoto(photoFile, `lookalike/${submitterName}_${Date.now()}`);
  await addDoc(collection(db, 'lookalike'), {
    submitterName, lookalikeName, photoUrl,
    status: 'pending',
    submittedAt: serverTimestamp(),
  });
  await updateDoc(doc(db, 'players', submitterName), { lookalikeSubmitted: true });
}

// Écoute les demandes en attente (admin)
export function onPendingSubmissions(callback) {
  const q = query(collection(db, 'submissions'), where('status', '==', 'pending'));
  return onSnapshot(q, snap => {
    const items = snap.docs.map(d => ({
      id: d.id, ...d.data(),
      submittedAt: d.data().submittedAt?.toDate() ?? null,
    }));
    items.sort((a, b) => (a.submittedAt ?? 0) - (b.submittedAt ?? 0));
    callback(items);
  });
}

// Écoute les soumissions d'un joueur (pour l'état pending de sa grille)
export function onUserSubmissions(userName, callback) {
  const q = query(collection(db, 'submissions'), where('userName', '==', userName));
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
}

// Écoute les props validées globalement
export function onValidatedProps(callback) {
  return onSnapshot(collection(db, 'validatedProps'), snap => {
    const props = {};
    snap.docs.forEach(d => { props[Number(d.id)] = true; });
    callback(props);
  });
}

// Écoute tous les joueurs (classement + pénalités)
export function onPlayers(callback) {
  return onSnapshot(collection(db, 'players'), snap => {
    callback(snap.docs.map(d => ({
      ...d.data(),
      lastScoredAt: d.data().lastScoredAt?.toMillis() ?? 0,
    })));
  });
}

// Écoute un doc joueur spécifique
export function onPlayerDoc(name, callback) {
  return onSnapshot(doc(db, 'players', name), snap => {
    if (snap.exists()) callback(snap.data());
  });
}

// Écoute les sosies en attente
export function onPendingLookalike(callback) {
  const q = query(collection(db, 'lookalike'), where('status', '==', 'pending'));
  return onSnapshot(q, snap => {
    callback(snap.docs.map(d => ({
      id: d.id, ...d.data(),
      submittedAt: d.data().submittedAt?.toDate() ?? null,
    })));
  });
}

// Valider une demande → marque la prop globalement + distribue les points + vérifie bingos
export async function approveSubmission(submission) {
  const { id, userName, propId, difficulty, requiresPhoto } = submission;
  await updateDoc(doc(db, 'submissions', id), { status: 'approved' });

  // Rejeter toutes les autres demandes en attente pour la même case
  const othersQuery = query(
    collection(db, 'submissions'),
    where('propId', '==', propId),
    where('status', '==', 'pending'),
  );
  const othersSnap = await getDocs(othersQuery);
  await Promise.all(othersSnap.docs.map(d => updateDoc(d.ref, { status: 'rejected' })));

  const propRef = doc(db, 'validatedProps', String(propId));
  const propSnap = await getDoc(propRef);
  const isFirst = !propSnap.exists();

  if (isFirst) {
    await setDoc(propRef, { validatedAt: serverTimestamp(), firstSubmitter: userName });
  }

  // Bonus 1er soumetteur : +2 pts si case avec photo, +1 pt sinon
  const firstBonus = requiresPhoto ? 2 : 1;

  // Distribue les points à tous les joueurs qui ont cette case
  // Premier soumetteur : pts de base + bonus | Autres : pts de base uniquement
  const gridsSnap = await getDocs(collection(db, 'grids'));
  const updates = gridsSnap.docs
    .filter(g => (g.data().cells ?? []).includes(propId))
    .map(g => {
      const pts = difficulty + (isFirst && g.id === userName ? firstBonus : 0);
      return updateDoc(doc(db, 'players', g.id), { points: increment(pts), lastScoredAt: serverTimestamp() });
    });
  await Promise.all(updates);

  // Vérifie les bingos
  const validatedSnap = await getDocs(collection(db, 'validatedProps'));
  await awardBingos(validatedSnap.docs.map(d => Number(d.id)));
}

// Refuser une demande
export async function rejectSubmission(submissionId) {
  await updateDoc(doc(db, 'submissions', submissionId), { status: 'rejected' });
}

// Validation directe par Pauline (sans demande joueur)
export async function directValidateProp(propId, difficulty) {
  const propRef = doc(db, 'validatedProps', String(propId));
  if ((await getDoc(propRef)).exists()) return;
  await setDoc(propRef, { validatedAt: serverTimestamp(), firstSubmitter: null });

  const gridsSnap = await getDocs(collection(db, 'grids'));
  const updates = gridsSnap.docs
    .filter(g => (g.data().cells ?? []).includes(propId))
    .map(g => updateDoc(doc(db, 'players', g.id), { points: increment(difficulty), lastScoredAt: serverTimestamp() }));
  await Promise.all(updates);

  // Vérifie les bingos
  const validatedSnap = await getDocs(collection(db, 'validatedProps'));
  await awardBingos(validatedSnap.docs.map(d => Number(d.id)));
}

// Annuler une validation directe (ne retire pas les points)
export async function directUnvalidateProp(propId) {
  await deleteDoc(doc(db, 'validatedProps', String(propId)));
}

// Écoute l'état du jeu (grilles visibles ou cachées)
export function onBingoClaimed(callback) {
  return onSnapshot(doc(db, 'bingoGlobal', 'categories'), snap => {
    callback(snap.exists() ? snap.data() : {});
  });
}

export function onGameStarted(callback) {
  return onSnapshot(doc(db, 'config', 'game'), snap => {
    callback(snap.exists() ? (snap.data().gameStarted ?? false) : false);
  });
}

// Démarre ou cache les grilles
export async function setGameStarted(value) {
  await setDoc(doc(db, 'config', 'game'), { gameStarted: value }, { merge: true });
}

// Remet tout à zéro (test → vrai festival)
export async function resetAll() {
  const collections = ['players', 'grids', 'submissions', 'validatedProps', 'lookalike'];
  await deleteDoc(doc(db, 'bingoGlobal', 'categories'));
  for (const col of collections) {
    const snap = await getDocs(collection(db, col));
    await Promise.all(snap.docs.map(d => deleteDoc(d.ref)));
  }
}

// Donner une pénalité
export async function givePenalty(playerName, maxPenalties) {
  const playerRef = doc(db, 'players', playerName);
  const data = (await getDoc(playerRef)).data();
  const newPenalties = (data.penalties ?? 0) + 1;
  await updateDoc(playerRef, {
    penalties: newPenalties,
    points: increment(-1),
    excluded: newPenalties >= maxPenalties,
  });
}

// Retirer une pénalité
export async function removePenalty(playerName) {
  const playerRef = doc(db, 'players', playerName);
  const data = (await getDoc(playerRef)).data();
  const newPenalties = Math.max(0, (data.penalties ?? 0) - 1);
  await updateDoc(playerRef, {
    penalties: newPenalties,
    points: increment(1),
    excluded: false,
  });
}

// Valider un sosie
export async function approveLookalike(submission) {
  await updateDoc(doc(db, 'lookalike', submission.id), { status: 'approved' });
  await updateDoc(doc(db, 'players', submission.submitterName), { points: increment(3), lastScoredAt: serverTimestamp() });
}

// Refuser un sosie
export async function rejectLookalike(submissionId) {
  await updateDoc(doc(db, 'lookalike', submissionId), { status: 'rejected' });
}