export function getDashboardPath(role) {
  const paths = {
    student: '/dashboard/student',
    doctor: '/dashboard/doctor',
    faculty: '/dashboard/faculty',
    other: '/dashboard/other',
    admin: '/dashboard/admin'
  };
  return paths[role] || '/dashboard/student';
}
