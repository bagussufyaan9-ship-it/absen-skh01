export const APP_NAME = 'Blue Attendance';
export const ATTENDANCE_START = process.env.NEXT_PUBLIC_ATTENDANCE_START ?? '08:00';
export const REMINDER_TIME = process.env.NEXT_PUBLIC_REMINDER_TIME ?? '09:00';
export const ALLOWED_LAT = Number(process.env.NEXT_PUBLIC_ALLOWED_LAT ?? '-6.2');
export const ALLOWED_LNG = Number(process.env.NEXT_PUBLIC_ALLOWED_LNG ?? '106.816666');
export const ALLOWED_RADIUS_METERS = Number(process.env.NEXT_PUBLIC_ALLOWED_RADIUS_METERS ?? '300');
