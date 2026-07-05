import bcrypt from 'bcryptjs';
import supabase from '../../lib/supabaseClient.js';
import { applyCors } from '../../lib/cors.js';

// Endpoint: POST /api/auth/register
export default async function handler(req, res) {
  if (applyCors(req, res)) return;

  if (req.method !== 'POST') {
    return res.status(405).json({ status: 'Gagal', message: 'Method not allowed' });
  }

  const { karyawan_id, nama_lengkap, email, password, role } = req.body;

  try {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const { error } = await supabase.from('karyawan').insert([
      {
        karyawan_id,
        nama_lengkap,
        email,
        password: hashedPassword,
        role: role || 'karyawan',
      },
    ]);

    if (error) return res.status(400).json({ status: 'Gagal', message: error.message });
    return res.status(201).json({ status: 'Sukses', message: 'Akun berhasil didaftarkan!' });
  } catch (err) {
    return res.status(500).json({ status: 'Error', message: err.message });
  }
}
