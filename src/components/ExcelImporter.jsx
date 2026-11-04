import React from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, Download } from 'lucide-react';

export default function ExcelImporter({ onQuestionsLoaded }) {
  
  // Hàm tự động tạo và tải file Excel mẫu về máy
  const handleDownloadTemplate = () => {
    const templateData = [
      {
        "STT": 1,
        "Loại câu hỏi": "multiple_choice",
        "Nội dung câu hỏi": "Thủ đô của Việt Nam là gì?",
        "Đáp án A": "Hà Nội",
        "Đáp án B": "TP. Hồ Chí Minh",
        "Đáp án C": "Đà Nẵng",
        "Đáp án D": "Hải Phòng",
        "Đáp án đúng": "Hà Nội",
        "Giải thích": "Hà Nội là thủ đô của Việt Nam."
      },
      {
        "STT": 2,
        "Loại câu hỏi": "true_false",
        "Nội dung câu hỏi": "Trái Đất quay quanh Mặt Trời đúng hay sai?",
        "Đáp án A": "Đúng",
        "Đáp án B": "Sai",
        "Đáp án C": "",
        "Đáp án D": "",
        "Đáp án đúng": "Đúng",
        "Giải thích": "Trái Đất chuyển động quanh Mặt Trời."
      },
      {
        "STT": 3,
        "Loại câu hỏi": "short_answer",
        "Nội dung câu hỏi": "Số nguyên tố nhỏ nhất là số mấy?",
        "Đáp án A": "",
        "Đáp án B": "",
        "Đáp án C": "",
        "Đáp án D": "",
        "Đáp án đúng": "2",
        "Giải thích": "Số 2 là số nguyên tố chẵn nhỏ nhất."
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Mau_Cau_Hoi_Quiz");
    
    // Kích hoạt tải xuống file
    XLSX.writeFile(workbook, "mau_cau_hoi_quiz.xlsx");
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);

      const parsedQuestions = data.map((row, index) => {
        const type = row['Loại câu hỏi'] || 'multiple_choice';
        let options = [];
        
        if (type === 'multiple_choice') {
          options = [row['Đáp án A'], row['Đáp án B'], row['Đáp án C'], row['Đáp án D']].filter(Boolean);
        } else if (type === 'true_false') {
          options = ['Đúng', 'Sai'];
        }

        return {
          id: Date.now() + index,
          type: type,
          question: row['Nội dung câu hỏi'] || '',
          options: options,
          correctAnswer: String(row['Đáp án đúng'] || '').trim(),
          explanation: row['Giải thích'] || ''
        };
      });

      onQuestionsLoaded(parsedQuestions);
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="space-y-4">
      {/* Nút tải file mẫu */}
      <button
        type="button"
        onClick={handleDownloadTemplate}
        className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition shadow"
      >
        <Download className="w-4 h-4" />
        <span>Tải xuống File Excel Mẫu (Template)</span>
      </button>

      {/* Khu vực upload file */}
      <div className="border-2 border-dashed border-indigo-500/50 rounded-xl p-6 text-center bg-indigo-500/5 hover:bg-indigo-500/10 transition cursor-pointer relative">
        <input 
          type="file" 
          accept=".xlsx, .xls" 
          onChange={handleFileUpload}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <FileSpreadsheet className="w-10 h-10 mx-auto text-indigo-400 mb-2" />
        <p className="font-semibold text-indigo-300">Tải lên đề thi từ File Excel của bạn</p>
        <p className="text-xs text-slate-400 mt-1">Kéo thả hoặc click vào đây để chọn file .xlsx</p>
      </div>
    </div>
  );
}