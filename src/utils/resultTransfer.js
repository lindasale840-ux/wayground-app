const PREFIX = "[KQ_START]";
const SUFFIX = "[KQ_END]";

function toBase64Unicode(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

function fromBase64Unicode(base64) {
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function buildZaloResultMessage(result) {
  const payload = {
    id: result.id || `res_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    quizId: String(result.quizId ?? ""),
    quizTitle: result.quizTitle || "Bài kiểm tra",
    studentName: result.studentName || "Học sinh",
    studentEmail: result.studentEmail || "",
    score: result.score ?? 0,
    maxScore: result.maxScore ?? result.totalQuestions ?? 0,
    totalQuestions: result.totalQuestions ?? 0,
    submittedAt: result.submittedAt || new Date().toLocaleString("vi-VN"),
    details: Array.isArray(result.details) ? result.details : [],
  };

  const encoded = toBase64Unicode(JSON.stringify(payload));

  return [
    `📝 KẾT QUẢ BÀI LÀM`,
    `👤 Học sinh: ${payload.studentName}`,
    `📚 Bài thi: ${payload.quizTitle}`,
    `⭐ Điểm số: ${payload.score} / ${payload.maxScore}`,
    `🕒 Thời gian: ${payload.submittedAt}`,
    `--- Mã nhập điểm cho cô giáo (không sửa dòng dưới) ---`,
    `${PREFIX}${encoded}${SUFFIX}`,
  ].join("\n");
}

export function parseResultsFromZaloText(rawText) {
  if (!rawText || typeof rawText !== "string") {
    return { validResults: [], errorCount: 0 };
  }

  const regex = /\[KQ_START\]([A-Za-z0-9+/=\s]+)\[KQ_END\]/g;
  const validResults = [];
  let errorCount = 0;
  let match;

  while ((match = regex.exec(rawText)) !== null) {
    try {
      const cleanBase64 = match[1].replace(/\s+/g, "");
      const jsonStr = fromBase64Unicode(cleanBase64);
      const parsed = JSON.parse(jsonStr);

      if (parsed && parsed.studentName && parsed.quizId !== undefined) {
        validResults.push({
          ...parsed,
          quizId: String(parsed.quizId),
          id: parsed.id || `res_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        });
      } else {
        errorCount += 1;
      }
    } catch {
      errorCount += 1;
    }
  }

  return { validResults, errorCount };
}