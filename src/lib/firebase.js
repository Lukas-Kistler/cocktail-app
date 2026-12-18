// Kostenlose Firebase-Datenbank (Spark-Plan). Diese Werte sind nicht geheim.
import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore/lite'

const firebaseConfig = {
  apiKey: 'AIzaSyDfBihakKY3g84YeU8YSfXWr6Td5aPHXXU',
  authDomain: 'cocktail-app-a9193.firebaseapp.com',
  projectId: 'cocktail-app-a9193',
  storageBucket: 'cocktail-app-a9193.firebasestorage.app',
  messagingSenderId: '805739394383',
  appId: '1:805739394383:web:4a1af90d6efbba3cef413a'
}

let firestore
export const fs = () => (firestore ??= getFirestore(initializeApp(firebaseConfig)))

// Feste, zufällige Kennung dieses Geräts (für Bewertungen)
export const DEVICE = (() => {
  let d = localStorage.getItem('cocktail-device')
  if (!d) {
    d = 'd' + crypto.getRandomValues(new Uint32Array(3)).join('').slice(0, 20)
    localStorage.setItem('cocktail-device', d)
  }
  return d
})()
