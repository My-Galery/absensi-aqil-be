import jwt from 'jsonwebtoken';
import supabase from '../../lib/supabaseClient.js';
import { applyCors } from '../../lib/cors.js';

// Endpoint: POST /api/auth/login
export default async function handler(req, res) {
  if (applyCors(req, res)) return;

  if (req.method !== 'POST') {
    return res.status(405).json({ status: 'Gagal', message: 'Method not allowed' });
  }

  const { karyawan_id } = req.body;

  try {
    const { data: karyawan, error } = await supabase
      .from('karyawan')
      .select('*')
      .eq('karyawan_id', karyawan_id)
      .single();

    if (error || !karyawan) {
      return res.status(400).json({ status: 'Gagal', message: 'ID Karyawan tidak terdaftar!' });
    }

    const token = jwt.sign(
      { id: karyawan.id, karyawan_id: karyawan.karyawan_id, role: karyawan.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.status(200).json({
      status: 'Sukses',
      message: 'Login berhasil!',
      token: token,
      user: { karyawan_id: karyawan.karyawan_id, nama: karyawan.nama_lengkap, role: karyawan.role },
    });
  } catch (err) {
    return res.status(500).json({ status: 'Error', message: err.message });
  }
}
