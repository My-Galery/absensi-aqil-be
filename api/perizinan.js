import supabase from '../lib/supabaseClient.js';
import { verifikasiToken } from '../lib/auth.js';
import { applyCors } from '../lib/cors.js';

// Endpoint: POST /api/perizinan
export default async function handler(req, res) {
  if (applyCors(req, res)) return;

  if (req.method !== 'POST') {
    return res.status(405).json({ status: 'Gagal', message: 'Method not allowed' });
  }

  let user;
  try {
    user = verifikasiToken(req);
  } catch (err) {
    return res.status(err.status || 401).json({ status: 'Gagal', message: err.message });
  }

  const { tanggal, jenis_izin, keterangan } = req.body;
  const database_user_id = user.id;

  try {
    const { error } = await supabase
      .from('perizinan')
      .insert([{ karyawan_id: database_user_id, tanggal, jenis_izin, keterangan }]);

    if (error) return res.status(500).json({ status: 'Error', message: error.message });
    return res.status(200).json({ status: 'Sukses', message: 'Pengajuan izin berhasil dikirim!' });
  } catch (err) {
    return res.status(500).json({ status: 'Error', message: err.message });
  }
}
