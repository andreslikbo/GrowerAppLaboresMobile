import * as Crypto from 'expo-crypto';
import { getDatabase } from '../database';

export interface User {
  id: number;
  username: string;
  nombre: string;
}

export async function validateUser(username: string, password: string): Promise<User | null> {
  const db = await getDatabase();
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password
  );
  const user = await db.getFirstAsync<User>(
    'SELECT id, username, nombre FROM usuarios WHERE username = ? AND password_hash = ?',
    [username, hash]
  );
  return user ?? null;
}
