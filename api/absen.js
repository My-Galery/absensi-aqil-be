import supabase from '../lib/supabaseClient.js';
import { verifikasiToken } from '../lib/auth.js';
import { hitungJarak } from '../lib/geo.js';
import { applyCors } from '../lib/cors.js';

// KOORDINAT KANTOR (Radius Penguncian 200 Meter)
const KANTOR_LAT = -6.120239;
const KANTOR_LON = 106.919369;

// Endpoint: POST /api/absen (absen masuk & pulang)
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

  const { tipe_absen, latitude, longitude } = req.body;
  const database_user_id = user.id;

  // Validasi Radius
  const jarak = hitungJarak(KANTOR_LAT, KANTOR_LON, latitude, longitude);
  console.log('Jarak user ke kantor:', Math.round(jarak), 'meter');

  if (jarak > 200) {
    return res.status(400).json({
      status: 'Gagal',
      message: `Anda terlalu jauh dari kantor! Jarak Anda: ${Math.round(jarak)} meter.`,
    });
  }

  const sekarang = new Date();
  const tanggalHariIni = sekarang.toISOString().split('T')[0];
  const jamSekarang = sekarang.toTimeString().split(' ')[0];

  try {
    if (tipe_absen === 'masuk') {
      const statusMasuk = jamSekarang > '08:00:00' ? 'Terlambat' : 'Tepat Waktu';

      const { error } = await supabase.from('absen').insert([
        {
          karyawan_id: database_user_id,
          tanggal: tanggalHariIni,
          jam_masuk: jamSekarang,
          status_masuk: statusMasuk,
        },
      ]);

      if (error) {
        if (error.code === '23505') {
          return res.status(400).json({ status: 'Gagal', message: 'Anda sudah absen masuk hari ini!' });
        }
        return res.status(500).json({ status: 'Error', message: error.message });
      }

      return res.status(200).json({
        status: 'Sukses',
        message: `Absen masuk berhasil (${statusMasuk})`,
        jam: jamSekarang,
      });
    } else if (tipe_absen === 'pulang') {
      const statusPulang = jamSekarang < '17:00:00' ? 'Pulang Cepat' : 'Sesuai Waktu';

      const { error } = await supabase
        .from('absen')
        .update({ jam_pulang: jamSekarang, status_pulang: statusPulang })
        .eq('karyawan_id', database_user_id)
        .eq('tanggal', tanggalHariIni);

      if (error) return res.status(500).json({ status: 'Error', message: error.message });

      return res.status(200).json({
        status: 'Sukses',
        message: `Absen pulang berhasil (${statusPulang})`,
        jam: jamSekarang,
      });
    } else {
      return res.status(400).json({ status: 'Gagal', message: 'Tipe absen tidak valid.' });
    }
  } catch (err) {
    return res.status(500).json({ status: 'Error', message: err.message });
  }
}
