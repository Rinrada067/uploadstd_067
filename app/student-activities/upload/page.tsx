"use client";

import { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { useSearchParams } from 'next/navigation';

interface UploadedPhoto {
  id: number;
  url: string;
  filename: string;
}

export default function UploadActivityPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [studentId, setStudentId] = useState('');
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedPhotos, setUploadedPhotos] = useState<UploadedPhoto[]>([]);

  const searchParams = useSearchParams();

  useEffect(() => {
    const studentIdFromQuery = searchParams.get('studentId');
    if (studentIdFromQuery) {
      setStudentId(studentIdFromQuery);
    }
  }, [searchParams]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(prevFiles => [...prevFiles, ...acceptedFiles]);
    const newPreviews = acceptedFiles.map(file => URL.createObjectURL(file));
    setPreviews(prevPreviews => [...prevPreviews, ...newPreviews]);
  }, []);

  // Cleanup previews
  useEffect(() => {
    return () => previews.forEach(preview => URL.revokeObjectURL(preview));
  }, [previews]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.png', '.jpg', '.gif'] },
    multiple: true,
  });

  const handleUpload = async () => {
    if (files.length === 0 || !studentId || !title) {
      setError('กรุณากรอกข้อมูลให้ครบถ้วนและเลือกไฟล์รูปภาพ');
      return;
    }

    setLoading(true);
    setError(null);
    setUploadedPhotos([]);

    const formData = new FormData();
    formData.append('studentId', studentId);
    formData.append('title', title);
    if (detail) {
      formData.append('detail', detail);
    }
    files.forEach(file => {
      formData.append('files', file);
    });

    try {
      const res = await fetch('/api/student-activities/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        setUploadedPhotos(data.photos);
        setFiles([]);
        setPreviews([]);
      } else {
        setError(data.error || 'เกิดข้อผิดพลาดในการอัปโหลด');
      }
    } catch {
      setError('ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 p-8 border rounded-lg shadow-md">
      <h1 className="text-2xl font-bold mb-6 text-center">อัปโหลดรูปภาพกิจกรรมนิสิต</h1>

      <div className="space-y-4">
        <div>
          <label htmlFor="studentId" className="block text-sm font-medium text-gray-700">รหัสนิสิต</label>
          <input
            type="text"
            id="studentId"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-gray-100"
            placeholder="เช่น 652021001"
            readOnly
          />
        </div>
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">ชื่อกิจกรรม</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="เช่น โครงการจิตอาสา"
          />
        </div>
        <div>
          <label htmlFor="detail" className="block text-sm font-medium text-gray-700">รายละเอียด (ถ้ามี)</label>
          <textarea
            id="detail"
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            rows={3}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
      </div>

      <div
        {...getRootProps()}
        className={`mt-6 h-40 border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition flex justify-center items-center ${
          isDragActive ? 'bg-blue-50 border-blue-400' : 'border-gray-300'
        }`}
      >
        <input {...getInputProps()} />
        <p className="text-sm text-gray-500">
          {isDragActive ? 'ปล่อยไฟล์ที่นี่เลย!' : 'ลากแล้ววางไฟล์ที่นี่ หรือคลิกเพื่อเลือกไฟล์'}
        </p>
      </div>

      {previews.length > 0 && (
        <div className="mt-6">
          <h3 className="font-semibold text-gray-700">ตัวอย่างรูปภาพ:</h3>
          <div className="mt-2 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
            {previews.map((preview, index) => (
              <div key={index} className="relative aspect-square">
                <img src={preview} alt={`Preview ${index}`} className="w-full h-full object-cover rounded-md" />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 text-center">
        <button
          onClick={handleUpload}
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? 'กำลังอัปโหลด...' : 'อัปโหลด'}
        </button>
      </div>

      {error && <p className="mt-4 text-center text-red-600">{error}</p>}

      {uploadedPhotos.length > 0 && (
        <div className="mt-6">
          <h2 className="font-semibold text-green-700">ไฟล์ที่อัปโหลดสำเร็จ:</h2>
          <ul className="mt-2 list-disc list-inside text-sm text-green-600">
            {uploadedPhotos.map((photo) => (
              <li key={photo.id}>
                <a href={photo.url} target="_blank" rel="noopener noreferrer" className="underline">
                  {photo.filename}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
