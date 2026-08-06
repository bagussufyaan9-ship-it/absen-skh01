import { ALLOWED_LAT, ALLOWED_LNG, ALLOWED_RADIUS_METERS, ATTENDANCE_START } from './constants';
import { getDistanceMeters, parseTimeToMinutes, getNowMinutes } from './utils';

export function validateLocation(lat: number, lng: number) {
  const distance = getDistanceMeters(lat, lng, ALLOWED_LAT, ALLOWED_LNG);
  return {
    allowed: distance <= ALLOWED_RADIUS_METERS,
    distance,
  };
}

export function getAttendanceStatus(now = new Date()) {
  // getNowMinutes sudah menghitung berdasarkan jam WIB (Asia/Jakarta),
  // bukan jam lokal server, supaya konsisten di manapun aplikasi di-deploy.
  const nowMinutes = getNowMinutes(now);
  const threshold = parseTimeToMinutes(ATTENDANCE_START);
  return nowMinutes <= threshold ? 'HADIR' : 'TERLAMBAT';
}

export function enumerateDates(startDate: Date, endDate: Date) {
  const result: Date[] = [];
  const current = new Date(startDate);
  current.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);
  while (current <= end) {
    result.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  return result;
}
