import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding ...');

  const students = [
    { id: '652021001', name: 'สมชาย ใจดี' },
    { id: '652021002', name: 'สมหญิง จริงใจ' },
    { id: '652021003', name: 'มานะ อดทน' },
    { id: '652021004', name: 'มานี มีสุข' },
    { id: '652021005', name: 'ปิติ ยินดี' },
    { id: '652021006', name: 'อรุณี เบิกบาน' },
    { id: '652021007', name: 'วันชัย ชนะศึก' },
    { id: '652021008', name: 'พรทิพย์ สุขใจ' },
    { id: '652021009', name: 'วีระ กล้าหาญ' },
    { id: '652021010', name: 'สุดา แจ่มใส' },
    { id: '652021011', name: 'อำนาจ เจริญ' },
    { id: '652021012', name: 'กานดา มุ่งมั่น' },
    { id: '652021013', name: 'เกรียงไกร ไชโย' },
    { id: '652021014', name: 'ทิพวรรณ ผ่องใส' },
    { id: '652021015', name: 'นทีธาร ไหลเย็น' },
    { id: '652021016', name: 'บุญส่ง คงดี' },
    { id: '652021017', name: 'เพ็ญศรี มีชัย' },
    { id: '652021018', name: 'ศักดิ์ดา ทรงพลัง' },
    { id: '652021019', name: 'รัชนี ศรีเมือง' },
    { id: '652021020', name: 'อดิศักดิ์ รักเรียน' },
  ];

  for (const student of students) {
    await prisma.student.upsert({
      where: { id: student.id },
      update: {},
      create: student,
    });
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
