import { PrebuiltSampleExam } from '../types';
import { EXAM_1_UNIQUE_ITEMS, SHARED_Q1_INTRO } from './prebuiltExam1';
import { EXAM_2_UNIQUE_ITEMS } from './prebuiltExam2';
import { EXAM_3_UNIQUE_ITEMS } from './prebuiltExam3';

export { SHARED_Q1_INTRO };

export const PREBUILT_SAMPLE_EXAMS: PrebuiltSampleExam[] = [
  {
    id: 'sample-exam-1',
    shortLabel: 'Đề mẫu 1',
    title: 'Đề 1: Nhà ở · Phim · Thời tiết · RP Rạp · Ngân hàng',
    subtitle: '15 câu chuẩn ACTFL AL · Q1 Introduce (Đạt / Lukas) dùng chung cả 3 đề',
    topicsSummary: [
      'Nhà ở',
      'Phim ảnh',
      'Thời tiết',
      'RP: Đặt vé phim',
      'Q14–15: Ngân hàng số',
    ],
    items: [
      { ...SHARED_Q1_INTRO, id: 'ex1-q1' },
      ...EXAM_1_UNIQUE_ITEMS,
    ],
  },
  {
    id: 'sample-exam-2',
    shortLabel: 'Đề mẫu 2',
    title: 'Đề 2: Công viên · Nhạc Rap · Nội thất · RP Bàn lỗi · Môi trường',
    subtitle: '15 câu chuẩn ACTFL AL · Chủ đề random không trùng Đề 1 & Đề 3',
    topicsSummary: [
      'Công viên & Bóng chuyền',
      'Nhạc Rap',
      'Nội thất',
      'RP: Bàn làm việc lỗi',
      'Q14–15: Du lịch & Môi trường',
    ],
    items: [
      { ...SHARED_Q1_INTRO, id: 'ex2-q1' },
      ...EXAM_2_UNIQUE_ITEMS,
    ],
  },
  {
    id: 'sample-exam-3',
    shortLabel: 'Đề mẫu 3',
    title: 'Đề 3: Biển & Staycation · Ăn sạch · Giao thông · RP Khách sạn · Sức khỏe',
    subtitle: '15 câu chuẩn ACTFL AL · Chủ đề random không trùng Đề 1 & Đề 2',
    topicsSummary: [
      'Biển & Staycation',
      'Quán ruột & Ăn sạch',
      'Giao thông & Lịch hẹn',
      'RP: Khách sạn hỏng AC',
      'Q14–15: Sức khỏe & Xã hội',
    ],
    items: [
      { ...SHARED_Q1_INTRO, id: 'ex3-q1' },
      ...EXAM_3_UNIQUE_ITEMS,
    ],
  },
];
