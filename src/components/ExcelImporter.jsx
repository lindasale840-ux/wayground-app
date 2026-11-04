import React from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ExcelImporter({ onQuestionsLoaded }) {
  const { accent, themeStyles } = useTheme();

  const handleDownloadTemplate = () => {
    const templateData = [
      {
        "CauHoi": "Thủ đô của Việt Nam là gì?",
        "LuaChonA": "Hồ Chí Minh",
        "LuaChonB": "Hà Nội",
        "LuaChonC": "Đà Nẵng",
        "LuaChonD": "Hải Phòng",
        "DapAnDung": "Hà Nội",
        "GiaiThich": "Hà Nội là thủ đô nước CHXHCN Việt Nam.",
        "ThoiGianGiay": 30,
        "LoaiCauHoi": "multiple_choice",
        "DiemSo": 1,
        "LinkAnh": ""
      },
      {
        "CauHoi": "Đâu là các thành phố trực thuộc trung ương? (Chọn nhiều)",
        "LuaChonA": "Hà Nội",
        "LuaChonB": "Ninh Bình",
        "LuaChonC": "Hải Phòng",
        "LuaChonD": "Nam Định",
        "DapAnDung": "Hà Nội, Hải Phòng",
        "GiaiThich": "Hà Nội và Hải Phòng là TP trực thuộc TW.",
        "ThoiGianGiay": 45,
        "LoaiCauHoi": "multiple_select",
        "DiemSo": 2,
        "LinkAnh": ""
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Mau_Cau_Hoi");
    XLSX.writeFile(workbook, "Wayground_Template_Chuan.xlsx");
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

        const formattedQuestions = data.map((row, index) => ({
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
          type: row.LoaiCauHoi || 'multiple_choice',
          points: Number(row.DiemSo) || 1,
          imageUrl: row.LinkAnh || ""
        }));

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
          title="Tải file Excel mẫu"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
          <span>Tải file mẫu</span>
        </button>
      </div>
    </div>
  );
}