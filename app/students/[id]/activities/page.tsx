import prisma from '@/lib/prisma';
import Link from 'next/link';
import Image from 'next/image';

async function getStudentActivities(id: string) {
  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      activities: {
        orderBy: {
          date: 'desc',
        },
        include: {
          photos: true,
        },
      },
    },
  });
  return student;
}

type StudentData = Awaited<ReturnType<typeof getStudentActivities>>;
type ActivityWithPhotos = NonNullable<StudentData>['activities'][number];
type Photo = ActivityWithPhotos['photos'][number];

interface PageProps {
  params: { id: string };
}

export default async function StudentActivitiesPage({ params }: PageProps) {
  const student = await getStudentActivities(params.id);

  if (!student) {
    return (
      <div className="text-center mt-10">
        <h1 className="text-2xl font-bold">ไม่พบข้อมูลนิสิต</h1>
        <Link href="/students" className="text-blue-600 hover:underline mt-4 inline-block">
          กลับไปหน้ารายชื่อ
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto mt-10 p-8">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">กิจกรรมของ: {student.name}</h1>
          <p className="text-gray-500">รหัสนิสิต: {student.id}</p>
          <Link href="/students" className="text-blue-600 hover:underline mt-2 inline-block">
            &larr; กลับไปหน้ารายชื่อนิสิต
          </Link>
        </div>
        <Link href={`/student-activities/upload?studentId=${student.id}`} className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
          อัปโหลดกิจกรรม
        </Link>
      </div>

      {student.activities.length === 0 ? (
        <p>นิสิตคนนี้ยังไม่มีกิจกรรมที่อัปโหลด</p>
      ) : (
        <div className="space-y-8">
          {student.activities.map((activity: ActivityWithPhotos) => (
            <div key={activity.id} className="p-6 border rounded-lg shadow-md bg-white">
              <h2 className="text-2xl font-semibold">{activity.title}</h2>
              <p className="text-sm text-gray-500 mb-2">
                {new Date(activity.date).toLocaleDateString('th-TH', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
              {activity.detail && <p className="text-gray-700 mb-4">{activity.detail}</p>}

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
                {activity.photos.map((photo: Photo) => (
                  <div key={photo.id} className="relative aspect-square">
                    <Image
                      src={photo.url}
                      alt={photo.filename}
                      layout="fill"
                      objectFit="cover"
                      className="rounded-md"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
