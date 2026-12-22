import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase 콘솔에서 발급받은 설정값을 직접 입력합니다 (.env 및 Vercel 환경변수 불필요)
const firebaseConfig = {
  apiKey: 'AIzaSyCEFKxzagrDQQv_g3QXRQv3Yj3tgqKJ6HY',
  authDomain: 'gifted-archive.firebaseapp.com',
  projectId: 'gifted-archive',
  storageBucket: 'gifted-archive.firebasestorage.app',
  messagingSenderId: '777923373522',
  appId: '1:777923373522:web:aa7ecc32f24d37dd3d400b',
};

// 새 자료 작성·수정·삭제 권한을 가질 관리자 구글 이메일
export const ADMIN_EMAIL = 'cnbe70@gmail.com';

export function isAdminUser(user) {
  return Boolean(
    user && user.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );
}

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const db = getFirestore(app);
