import React from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ExcelImporter({ onQuestionsLoaded }) {
  const { accent, themeStyles } = useTheme();

  const handleDownloadTemplate = () => {
    const templateData = [
      {
        "CauHoi": "Nghe đoạn hội thoại sau và chọn đáp án đúng:",
        "LuaChonA": "Xin chào",
        "LuaChonB": "Tạm biệt",
        "LuaChonC": "Cảm ơn",
        "LuaChonD": "Xin lỗi",
        "DapAnDung": "Xin chào",
        "GiaiThich": "Nǐ hǎo nghĩa là xin chào.",
        "ThoiGianGiay": 30,
        "LoaiCauHoi": "Trắc nghiệm",
        "DiemSo": 1,
        "LinkAnh": "",
        "LinkAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
      },
      {
        "CauHoi": "Hãy đọc phát âm chính xác từ sau: 你好 (Nǐ hǎo)",
        "LuaChonA": "",
        "LuaChonB": "",
        "LuaChonC": "",
        "LuaChonD": "",
        "DapAnDung": "你好",
        "GiaiThich": "Đọc chuẩn thanh điệu Nǐ hǎo.",
        "ThoiGianGiay": 30,
        "LoaiCauHoi": "Phát âm",
        "DiemSo": 2,
        "LinkAnh": "",
        "LinkAudio": ""
      },
      {
        "CauHoi": "Hoàn thành câu sau: 我 ___ 中国人 (Wǒ ___ zhōngguó rén)",
        "LuaChonA": "",
        "LuaChonB": "",
        "LuaChonC": "",
        "LuaChonD": "",
        "DapAnDung": "是",
        "GiaiThich": "Tôi là người Trung Quốc -> 我是中国人.",
        "ThoiGianGiay": 40,
        "LoaiCauHoi": "Điền từ",
        "DiemSo": 1,
        "LinkAnh": "",
        "LinkAudio": ""
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Mau_Cau_Hoi_NgoaiNgu");
    XLSX.writeFile(workbook, "Wayground_Template_NgoaiNgu.xlsx");
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        const formattedQuestions = data.map((row, index) => {
          const rawType = String(row.LoaiCauHoi || row.type || '').trim().toLowerCase();
          let questionType = 'multiple_choice';

          if (rawType.includes('nhiều') || rawType.includes('select') || rawType.includes('nhiều đáp án')) {
            questionType = 'multiple_select';
          } else if (rawType.includes('phát âm') || rawType.includes('nói') || rawType.includes('speaking') || rawType.includes('đọc')) {
            questionType = 'speaking';
          } else if (rawType.includes('điền') || rawType.includes('fill') || rawType.includes('chỗ trống')) {
            questionType = 'fill_in_the_blank';
          } else {
            questionType = 'multiple_choice';
          }

          return {
            id: index + 1,
            question: row.CauHoi || row.question || `Câu hỏi ${index + 1}`,
            options: [
              row.LuaChonA || row.optionA,
              row.LuaChonB || row.optionB,
              row.LuaChonC || row.optionC,
              row.LuaChonD || row.optionD
            ].filter(Boolean),
            correctAnswer: row.DapAnDung || row.correctAnswer,
            explanation: row.GiaiThich || row.explanation || "",
            timeLimit: Number(row.ThoiGianGiay) || 30,
            type: questionType,
            points: Number(row.DiemSo) || 1,
            imageUrl: row.LinkAnh || "",
            audioUrl: row.LinkAudio || ""
          };
        });

        onQuestionsLoaded(formattedQuestions);
      } catch (error) {
        console.error("Lỗi đọc file Excel:", error);
        alert("File Excel không đúng định dạng mẫu!");
      }
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <label className={`flex-1 py-3 px-4 rounded-xl border border-dashed flex items-center justify-center gap-2 cursor-pointer transition ${themeStyles.cardInner} hover:border-indigo-400`}>
          <Upload className={`w-4 h-4 ${accent.text}`} />
          <span className="text-xs font-semibold">Tải lên file Excel câu hỏi</span>
          <input type="file" accept=".xlsx, .xls" onChange={handleFileUpload} className="hidden" />
        </label>

        <button
          type="button"
          onClick={handleDownloadTemplate}
          className={`py-3 px-4 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${themeStyles.cardInner} hover:border-emerald-400`}
          title="Tải file mẫu ngoại ngữ"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
          <span>Tải file mẫu</span>
        </button>
      </div>
    </div>
  );
}