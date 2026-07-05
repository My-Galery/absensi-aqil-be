import supabase from '../../lib/supabaseClient.js';
import { verifikasiToken, khususAdmin } from '../../lib/auth.js';
import { applyCors } from '../../lib/cors.js';

// Endpoint: GET /api/admin/rekap-absen (khusus admin)
export default async function handler(req, res) {
  if (applyCors(req, res)) return;

  if (req.method !== 'GET') {
    return res.status(405).json({ status: 'Gagal', message: 'Method not allowed' });
  }

  let user;
  try {
    user = verifikasiToken(req);
    khususAdmin(user);
  } catch (err) {
    return res.status(err.status || 401).json({ status: 'Gagal', message: err.message });
  }

  try {
    const { data, error } = await supabase
      .from('absen')
      .select(
        `
        id,
        tanggal,
        jam_masuk,
        status_masuk,
        jam_pulang,
        status_pulang,
        karyawan ( karyawan_id, nama_lengkap, email )
      `
      )
      .order('tanggal', { ascending: false });

    if (error) return res.status(500).json({ status: 'Error', message: error.message });
    return res.status(200).json({ status: 'Sukses', data: data });
  } catch (err) {
    return res.status(500).json({ status: 'Error', message: err.message });
  }
}
