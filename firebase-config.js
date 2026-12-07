import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getDatabase, ref, set, onValue } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-database.js";

export const firebaseConfig = {
  apiKey: "AIzaSyBrrhGLm4A_Lrqh5ODIupC5_tPgy9aM2UU",
  authDomain: "chaoui-b0b82.firebaseapp.com",
  databaseURL: "https://chaoui-b0b82-default-rtdb.firebaseio.com",
  projectId: "chaoui-b0b82",
  storageBucket: "chaoui-b0b82.firebasestorage.app",
  messagingSenderId: "964076423295",
  appId: "1:964076423295:web:756d11c183798f62c1574a",
  measurementId: "G-EDYDTLXGJT"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const tournamentRef = ref(db, "chaoui_pro_tournament");

export function subscribeTournamentData(onData, onError) {
  return onValue(tournamentRef, (snapshot) => {
    onData(snapshot.val());
  }, (err) => {
    if (onError) onError(err);
  });
}

export function saveTournamentData(data) {
  return set(tournamentRef, data);
}
