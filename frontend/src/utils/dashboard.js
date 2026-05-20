export function getDashboardPath(role) {
  const paths = {
    student: '/dashboard/student',
    doctor: '/dashboard/doctor',
    faculty: '/dashboard/faculty',
    other: '/dashboard/other',
    admin: '/dashboard/admin',
    pharmacy: '/dashboard/pharmacy'
  };
  return paths[role] || '/dashboard/student';
}
