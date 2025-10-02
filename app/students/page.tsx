import Link from 'next/link';
import prisma from '@/lib/prisma';

async function getStudents() {
  const students = await prisma.student.findMany({
    include: {
      _count: {
        select: { activities: true },
      },
    },
    orderBy: {
      id: 'asc',
    },
  });
  return students;
}

type StudentWithActivityCount = Awaited<ReturnType<typeof getStudents>>[number];

export default async function StudentsPage() {
  const students = await getStudents();

  return (
    <div className="max-w-4xl mx-auto mt-10 p-8">
      <h1 className="text-3xl font-bold mb-6 text-center">รายชื่อนิสิตทั้งหมด</h1>
      <div className="overflow-x-auto relative shadow-md sm:rounded-lg">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th scope="col" className="py-3 px-6">รหัสนิสิต</th>
              <th scope="col" className="py-3 px-6">ชื่อ-นามสกุล</th>
              <th scope="col" className="py-3 px-6">จำนวนกิจกรรม</th>
              <th scope="col" className="py-3 px-6"></th>
            </tr>
          </thead>
          <tbody>
            {students.map((student: StudentWithActivityCount) => (
              <tr key={student.id} className="bg-white border-b hover:bg-gray-50">
                <th scope="row" className="py-4 px-6 font-medium text-gray-900 whitespace-nowrap">
                  <Link href={`/student-activities/upload?studentId=${student.id}`} className="hover:underline">
                    {student.id}
                  </Link>
                </th>
                <td className="py-4 px-6">
                  <Link href={`/student-activities/upload?studentId=${student.id}`} className="hover:underline">
                    {student.name}
                  </Link>
                </td>
                <td className="py-4 px-6">{student._count.activities}</td>
                <td className="py-4 px-6 text-right">
                  <Link href={`/students/${student.id}/activities`} className="font-medium text-blue-600 hover:underline">
                    ดูกิจกรรม
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
