// ====== FIREBASE SOZLAMALARI ======
// Firebase konsolidan (Project settings → Your apps → Web app) olingan qiymatlarni shu yerga qo'ying.
// Bo'sh (null) qolsa, dastur "Demo rejim"da ishlaydi: hamma ma'lumot faqat shu telefonda saqlanadi.
//
// Misol:
// export const FIREBASE_CONFIG = {
//   apiKey: "AIza....",
//   authDomain: "zinapoya-xxxx.firebaseapp.com",
//   projectId: "zinapoya-xxxx",
//   storageBucket: "zinapoya-xxxx.appspot.com",
//   messagingSenderId: "1234567890",
//   appId: "1:1234567890:web:abcdef"
// };
export const FIREBASE_CONFIG = null;

// Admin huquqiga ega email(lar). firestore.rules faylidagi email bilan bir xil bo'lsin.
export const ADMIN_EMAILS = ["admin@example.com"];
