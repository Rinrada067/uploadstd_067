import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { writeFile, mkdir } from 'fs/promises';
import prisma from '@/lib/prisma';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll('files') as File[];
    const studentId = formData.get('studentId') as string;
    const title = formData.get('title') as string;
    const detail = formData.get('detail') as string | null;

    if (!studentId || !title || files.length === 0) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    // 1. Verify student exists
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) {
      return NextResponse.json({ success: false, error: 'Student not found' }, { status: 404 });
    }

    // 2. Create StudentActivity
    const activity = await prisma.studentActivity.create({
      data: {
        title,
        detail,
        date: new Date(),
        studentId,
      },
    });

    const uploadedPhotos = [];
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');

    // Ensure upload directory exists
    await mkdir(uploadDir, { recursive: true });

    for (const file of files) {
      // 3. Validate file type
      if (!file.type.startsWith('image/')) {
        console.warn(`Skipping non-image file: ${file.name}`);
        continue; // Skip non-image files
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const filename = `${uuidv4()}-${file.name}`;
      const filePath = path.join(uploadDir, filename);

      // 4. Save file to the server
      await writeFile(filePath, buffer);

      const url = `/uploads/${filename}`;

      // 5. Create StudentActivityPhoto record
      const photo = await prisma.studentActivityPhoto.create({
        data: {
          activityId: activity.id,
          url,
          filename: file.name,
          filetype: file.type,
          filesize: file.size,
        },
      });
      uploadedPhotos.push(photo);
    }

    if (uploadedPhotos.length === 0) {
        // If all files were skipped, it's a bad request.
        // We should also clean up the created activity.
        await prisma.studentActivity.delete({ where: { id: activity.id }});
        return NextResponse.json({ success: false, error: 'No valid image files were uploaded' }, { status: 400 });
    }

    return NextResponse.json({ success: true, photos: uploadedPhotos });
  } catch (error) {
    console.error('Error uploading files:', error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
