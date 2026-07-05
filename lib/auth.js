import jwt from 'jsonwebtoken';

/**
 * Pengganti middleware Express `verifikasiToken`.
 * Karena Vercel Serverless Function tidak punya konsep middleware `next()`,
 * fungsi ini dipanggil manual di awal tiap handler yang butuh proteksi token.
 *
 * @param {import('http').IncomingMessage} req
 * @returns {{ id: string, karyawan_id: string, role: string }} payload user dari JWT
 * @throws {Error & { status: number }} jika token tidak ada / tidak valid
 */
export function verifikasiToken(req) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    const err = new Error('Akses ditolak! Token tidak ditemukan.');
    err.status = 401;
    throw err;
  }

  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (e) {
    const err = new Error('Token tidak valid atau expired.');
    err.status = 403;
    throw err;
  }
}

/**
 * Pengganti middleware Express `khususAdmin`.
 * Panggil setelah `verifikasiToken` berhasil.
 *
 * @param {{ role: string }} user
 * @throws {Error & { status: number }} jika role bukan admin
 */
export function khususAdmin(user) {
  if (user.role !== 'admin') {
    const err = new Error('Akses ditolak! Fitur ini hanya untuk Admin.');
    err.status = 403;
    throw err;
  }
}
