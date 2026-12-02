// Danh sách đề thi được đóng gói sẵn để điện thoại quét QR ngắn (?pin=XXXXXX)
export const PRESET_QUIZZES = [
  {
    "id": "1796220896741",
    "pinCode": "256209",
    "title": "test",
    "questions": [
      {
        "id": 1,
        "question": "Nghe câu tiếng Trung và chọn đáp án đúng:",
        "options": [
          "早上六点起床。",
          "中午十二点起床。",
          "晚上八点睡觉。",
          "下午五点下课。"
        ],
        "correctAnswer": "早上六点起床。",
        "explanation": "早上六点起床。– Zǎoshang liù diǎn qǐchuáng. – Buổi sáng 6 giờ thức dậy.\r\n中午十二点起床。– Buổi trưa 12 giờ thức dậy.\r\n晚上八点睡觉。– Buổi tối 8 giờ đi ngủ.\r\n下午五点下课。– Buổi chiều 5 giờ tan học.\r\nGiải thích: Câu hỏi hỏi bạn thức dậy lúc mấy giờ vào buổi sáng. ",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "你早上几点起床？"
      },
      {
        "id": 2,
        "question": "Nghe câu tiếng Trung và chọn đáp án đúng:",
        "options": [
          "我喝牛奶。",
          "我吃米饭。",
          "我去学校。",
          "我睡觉。"
        ],
        "correctAnswer": "我吃米饭。",
        "explanation": "我喝牛奶。– Wǒ hē niúnǎi. – Tôi uống sữa.\r\n我吃米饭。– Wǒ chī mǐfàn. – Tôi ăn cơm.\r\n我去学校。– Wǒ qù xuéxiào. – Tôi đi đến trường.\r\n我睡觉。– Wǒ shuìjiào. – Tôi ngủ.\r\nGiải thích: 吃什么 (chī shénme) nghĩa là ăn gì. ",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "你中午吃什么？"
      },
      {
        "id": 3,
        "question": "Nghe câu tiếng Trung và chọn đáp án đúng:",
        "options": [
          "早上七点。",
          "中午十二点。",
          "晚上十点。",
          "下午三点。"
        ],
        "correctAnswer": "晚上十点。",
        "explanation": "A. 早上七点。– Zǎoshang qī diǎn. – 7 giờ sáng.\r\nB. 中午十二点。– Zhōngwǔ shí’èr diǎn. – 12 giờ trưa.\r\nC. 晚上十点。– Wǎnshang shí diǎn. – 10 giờ tối.\r\nD. 下午三点。– Xiàwǔ sān diǎn. – 3 giờ chiều.\r\nGiải thích: Câu hỏi hỏi thời gian đi ngủ vào buổi tối. ",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "你晚上几点睡觉？"
      },
      {
        "id": 4,
        "question": "Đọc phát âm đúng của từ sau: 学校",
        "options": [],
        "correctAnswer": "学校",
        "explanation": "",
        "timeLimit": 30,
        "type": "speaking",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "学校"
      },
      {
        "id": 5,
        "question": "Đọc phát âm đúng của từ sau: 睡觉",
        "options": [],
        "correctAnswer": "睡觉",
        "explanation": "",
        "timeLimit": 30,
        "type": "speaking",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "睡觉"
      },
      {
        "id": 6,
        "question": "Đọc phát âm đúng của từ sau: 牛奶",
        "options": [],
        "correctAnswer": "牛奶",
        "explanation": "",
        "timeLimit": 30,
        "type": "speaking",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "牛奶"
      },
      {
        "id": 7,
        "question": "早上 có nghĩa là gì?",
        "options": [
          "Buổi tối",
          "Buổi sáng",
          "Buổi trưa",
          "Buổi chiều"
        ],
        "correctAnswer": "Buổi sáng",
        "explanation": "",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "早上"
      },
      {
        "id": 8,
        "question": "吃早饭 có nghĩa là gì?",
        "options": [
          "Ăn tối",
          "Ăn trưa",
          "Ăn sáng",
          "Đi ngủ"
        ],
        "correctAnswer": "Ăn sáng",
        "explanation": "",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "吃早饭"
      },
      {
        "id": 9,
        "question": "下课 có nghĩa là gì?",
        "options": [
          "Tan học",
          "Đi học",
          "Làm bài tập",
          "Ăn cơm"
        ],
        "correctAnswer": "Tan học",
        "explanation": "",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "下课"
      },
      {
        "id": 10,
        "question": "到 có nghĩa là gì?",
        "options": [
          "Muốn",
          "Đến",
          "Đi",
          "Về nhà"
        ],
        "correctAnswer": "Đến",
        "explanation": "",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "到"
      },
      {
        "id": 11,
        "question": "面条 có nghĩa là gì?",
        "options": [
          "Cơm",
          "Sữa",
          "Bánh mì",
          "Mì"
        ],
        "correctAnswer": "Mì",
        "explanation": "",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "面条"
      },
      {
        "id": 12,
        "question": "Hoàn thành câu sau: 我每天早上六点 ______。 ( Wǒ měitiān zǎoshang liù diǎn ______. )",
        "options": [],
        "correctAnswer": "起床",
        "explanation": "Câu hoàn chỉnh: 我每天早上六点起床。\r\nPinyin: Wǒ měitiān zǎoshang liù diǎn qǐchuáng.\r\nNghĩa: Mỗi ngày tôi thức dậy lúc 6 giờ sáng.\r\nGiải thích: 起床 (qǐchuáng) nghĩa là thức dậy, phù hợp với thời gian 6 giờ sáng.",
        "timeLimit": 30,
        "type": "fill_in_the_blank",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": ""
      },
      {
        "id": 13,
        "question": "Hoàn thành câu sau: 早上我喝牛奶，______ 鸡蛋。 ( Zǎoshang wǒ hē niúnǎi, ______  jīdàn. )",
        "options": [],
        "correctAnswer": "吃",
        "explanation": "Câu hoàn chỉnh: 早上我喝牛奶，吃鸡蛋。\r\nPinyin: Zǎoshang wǒ hē niúnǎi, chī jīdàn.\r\nNghĩa: Buổi sáng tôi uống sữa, ăn trứng.\r\nGiải thích: 吃 (chī) là ăn, dùng với 鸡蛋 (jīdàn – trứng gà).\r\n 喝 (hē): uống.\r\n 吃 (chī): ăn.\r\nLưu ý: 牛奶 thường đi với 喝, còn 鸡蛋 đi với 吃.",
        "timeLimit": 30,
        "type": "fill_in_the_blank",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": ""
      },
      {
        "id": 14,
        "question": "Hoàn thành câu sau: 我下午五点 ______，然后回家。 ( Wǒ xiàwǔ wǔ diǎn ______, ránhòu huí jiā. )",
        "options": [
          "起床",
          "睡觉",
          "下课",
          "吃"
        ],
        "correctAnswer": "下课",
        "explanation": "Câu hoàn chỉnh: 我下午五点下课，然后回家。\r\nPinyin: Wǒ xiàwǔ wǔ diǎn xiàkè, ránhòu huí jiā.\r\nNghĩa: 5 giờ chiều tôi tan học, sau đó về nhà.\r\nGiải thích: 下课 nghĩa là tan học, phù hợp với hành động 回家 (huí jiā – về nhà).",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": ""
      },
      {
        "id": 15,
        "question": "Hoàn thành câu sau: 晚上七点，我和妈妈一起 ______。 ( Wǎnshang qī diǎn, wǒ hé māma yìqǐ ______. )",
        "options": [
          "吃晚饭",
          "起床",
          "去学校",
          "下课"
        ],
        "correctAnswer": "吃晚饭",
        "explanation": "Câu hoàn chỉnh: 晚上七点，我和爸爸妈妈一起吃晚饭。\r\nPinyin: Wǎnshang qī diǎn, wǒ hé bàba māma yìqǐ chī wǎnfàn.\r\nNghĩa: 7 giờ tối, tôi cùng bố mẹ ăn tối.\r\nGiải thích:\r\n 晚上: buổi tối.\r\n 一起: cùng nhau.\r\n 吃晚饭: ăn tối.\r\nĐây là hoạt động phù hợp với thời gian 7 giờ tối.",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": ""
      },
      {
        "id": 16,
        "question": "Hoàn thành câu sau:  明天我 ____ 去学校学习。 ( Míngtiān wǒ ____ qù xuéxiào xuéxí. )",
        "options": [],
        "correctAnswer": "要",
        "explanation": "Câu hoàn chỉnh: 明天我要去学校学习。\r\nPinyin: Míngtiān wǒ yào qù xuéxiào xuéxí.\r\nNghĩa: Ngày mai tôi muốn / sẽ đến trường học.\r\nGiải thích: 要 (yào) đứng trước động từ để biểu thị muốn làm hoặc dự định làm việc gì đó.\r\nCấu trúc:\r\nChủ ngữ + 要 + Động từ",
        "timeLimit": 30,
        "type": "fill_in_the_blank",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": ""
      },
      {
        "id": 17,
        "question": "Đọc đoạn văn sau và trả lời câu hỏi: \r\n我的一天\r\nWǒ de yì tiān\r\n我叫小明，今年八岁。\r\nWǒ jiào Xiǎomíng, jīnnián bā suì.\r\n我每天早上六点半起床，七点吃早饭。\r\nWǒ měitiān zǎoshang liù diǎn bàn qǐchuáng, qī diǎn chī zǎofàn.\r\n我喜欢喝牛奶，吃面包。\r\nWǒ xǐhuan hē niúnǎi, chī miànbāo.\r\n早上七点半，我去学校。\r\nZǎoshang qī diǎn bàn, wǒ qù xuéxiào.\r\n中午十二点，我在学校吃午饭，我吃米饭和鸡蛋。\r\nZhōngwǔ shí'èr diǎn, wǒ zài xuéxiào chī wǔfàn, wǒ chī mǐfàn hé jīdàn.\r\n下午四点，我下课，然后回家。\r\nXiàwǔ sì diǎn, wǒ xiàkè, ránhòu huí jiā.\r\n晚上六点，我和爸爸妈妈一起吃晚饭。\r\nWǎnshang liù diǎn, wǒ hé bàba māma yìqǐ chī wǎnfàn.\r\n晚上九点，我去睡觉。\r\nWǎnshang jiǔ diǎn, wǒ qù shuìjiào.\r\n我每天都很开心。\r\nWǒ měitiān dōu hěn kāixīn.\r\nCâu hỏi: 小明每天早上几点起床？",
        "options": [
          "六点",
          "六点半",
          "七点",
          "七点半"
        ],
        "correctAnswer": "六点半",
        "explanation": "Pinyin: Xiǎomíng měitiān zǎoshang jǐ diǎn qǐchuáng?\r\nNghĩa: Tiểu Minh mỗi ngày thức dậy lúc mấy giờ sáng?\r\n\r\nThông tin trong bài:\r\n我每天早上六点半起床。\r\nWǒ měitiān zǎoshang liù diǎn bàn qǐchuáng.\r\nTôi mỗi ngày thức dậy lúc 6 giờ rưỡi sáng.\r\nGiải thích: 六点半 (liù diǎn bàn) nghĩa là 6 giờ 30 phút.",
        "timeLimit": 120,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "我的一天\r\n\r\n我叫小明，今年八岁。我每天早上六点半起床，七点吃早饭。我喜欢喝牛奶，吃面包。\r\n\r\n早上七点半，我去学校。中午十二点，我在学校吃午饭，我吃米饭和鸡蛋。下午四点，我下课，然后回家。\r\n\r\n晚上六点，我和爸爸妈妈一起吃晚饭。晚上九点，我去睡觉。我每天都很开心。"
      },
      {
        "id": 18,
        "question": "Đọc đoạn văn sau và trả lời câu hỏi: \r\n我的一天\r\nWǒ de yì tiān\r\n我叫小明，今年八岁。\r\nWǒ jiào Xiǎomíng, jīnnián bā suì.\r\n我每天早上六点半起床，七点吃早饭。\r\nWǒ měitiān zǎoshang liù diǎn bàn qǐchuáng, qī diǎn chī zǎofàn.\r\n我喜欢喝牛奶，吃面包。\r\nWǒ xǐhuan hē niúnǎi, chī miànbāo.\r\n早上七点半，我去学校。\r\nZǎoshang qī diǎn bàn, wǒ qù xuéxiào.\r\n中午十二点，我在学校吃午饭，我吃米饭和鸡蛋。\r\nZhōngwǔ shí'èr diǎn, wǒ zài xuéxiào chī wǔfàn, wǒ chī mǐfàn hé jīdàn.\r\n下午四点，我下课，然后回家。\r\nXiàwǔ sì diǎn, wǒ xiàkè, ránhòu huí jiā.\r\n晚上六点，我和爸爸妈妈一起吃晚饭。\r\nWǎnshang liù diǎn, wǒ hé bàba māma yìqǐ chī wǎnfàn.\r\n晚上九点，我去睡觉。\r\nWǎnshang jiǔ diǎn, wǒ qù shuìjiào.\r\n我每天都很开心。\r\nWǒ měitiān dōu hěn kāixīn.\r\nTrả lời câu hỏi sau: 小明早上喜欢吃什么？",
        "options": [
          "米饭和鸡蛋",
          "面条和牛奶",
          "面包和牛奶",
          "米饭和面条"
        ],
        "correctAnswer": "面包和牛奶",
        "explanation": "Pinyin: Xiǎomíng zǎoshang xǐhuan chī shénme?\r\nNghĩa: Buổi sáng Tiểu Minh thích ăn gì?\r\n\r\nThông tin trong bài:\r\n我喜欢喝牛奶，吃面包。\r\nWǒ xǐhuan hē niúnǎi, chī miànbāo.\r\nTôi thích uống sữa và ăn bánh mì.\r\n",
        "timeLimit": 120,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "我的一天\r\n\r\n我叫小明，今年八岁。我每天早上六点半起床，七点吃早饭。我喜欢喝牛奶，吃面包。\r\n\r\n早上七点半，我去学校。中午十二点，我在学校吃午饭，我吃米饭和鸡蛋。下午四点，我下课，然后回家。\r\n\r\n晚上六点，我和爸爸妈妈一起吃晚饭。晚上九点，我去睡觉。我每天都很开心。"
      },
      {
        "id": 19,
        "question": "Đọc đoạn văn sau và trả lời câu hỏi: \r\n我的一天\r\nWǒ de yì tiān\r\n我叫小明，今年八岁。\r\nWǒ jiào Xiǎomíng, jīnnián bā suì.\r\n我每天早上六点半起床，七点吃早饭。\r\nWǒ měitiān zǎoshang liù diǎn bàn qǐchuáng, qī diǎn chī zǎofàn.\r\n我喜欢喝牛奶，吃面包。\r\nWǒ xǐhuan hē niúnǎi, chī miànbāo.\r\n早上七点半，我去学校。\r\nZǎoshang qī diǎn bàn, wǒ qù xuéxiào.\r\n中午十二点，我在学校吃午饭，我吃米饭和鸡蛋。\r\nZhōngwǔ shí'èr diǎn, wǒ zài xuéxiào chī wǔfàn, wǒ chī mǐfàn hé jīdàn.\r\n下午四点，我下课，然后回家。\r\nXiàwǔ sì diǎn, wǒ xiàkè, ránhòu huí jiā.\r\n晚上六点，我和爸爸妈妈一起吃晚饭。\r\nWǎnshang liù diǎn, wǒ hé bàba māma yìqǐ chī wǎnfàn.\r\n晚上九点，我去睡觉。\r\nWǎnshang jiǔ diǎn, wǒ qù shuìjiào.\r\n我每天都很开心。\r\nWǒ měitiān dōu hěn kāixīn.\r\nTrả lời câu hỏi sau: 小明下午几点下课？",
        "options": [
          "三点",
          "四点",
          "五点",
          "六点"
        ],
        "correctAnswer": "四点",
        "explanation": "Pinyin: Xiǎomíng xiàwǔ jǐ diǎn xiàkè?\r\nNghĩa: Buổi chiều Tiểu Minh tan học lúc mấy giờ?\r\n\r\nThông tin trong bài:\r\n下午四点，我下课，然后回家。\r\nXiàwǔ sì diǎn, wǒ xiàkè, ránhòu huí jiā.\r\n4 giờ chiều, tôi tan học, sau đó về nhà.\r\nGiải thích: 四点 (sì diǎn) nghĩa là 4 giờ.",
        "timeLimit": 120,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "我的一天\r\n\r\n我叫小明，今年八岁。我每天早上六点半起床，七点吃早饭。我喜欢喝牛奶，吃面包。\r\n\r\n早上七点半，我去学校。中午十二点，我在学校吃午饭，我吃米饭和鸡蛋。下午四点，我下课，然后回家。\r\n\r\n晚上六点，我和爸爸妈妈一起吃晚饭。晚上九点，我去睡觉。我每天都很开心。"
      },
      {
        "id": 20,
        "question": "Đọc đoạn văn sau và trả lời câu hỏi: \r\n我的一天\r\nWǒ de yì tiān\r\n我叫小明，今年八岁。\r\nWǒ jiào Xiǎomíng, jīnnián bā suì.\r\n我每天早上六点半起床，七点吃早饭。\r\nWǒ měitiān zǎoshang liù diǎn bàn qǐchuáng, qī diǎn chī zǎofàn.\r\n我喜欢喝牛奶，吃面包。\r\nWǒ xǐhuan hē niúnǎi, chī miànbāo.\r\n早上七点半，我去学校。\r\nZǎoshang qī diǎn bàn, wǒ qù xuéxiào.\r\n中午十二点，我在学校吃午饭，我吃米饭和鸡蛋。\r\nZhōngwǔ shí'èr diǎn, wǒ zài xuéxiào chī wǔfàn, wǒ chī mǐfàn hé jīdàn.\r\n下午四点，我下课，然后回家。\r\nXiàwǔ sì diǎn, wǒ xiàkè, ránhòu huí jiā.\r\n晚上六点，我和爸爸妈妈一起吃晚饭。\r\nWǎnshang liù diǎn, wǒ hé bàba māma yìqǐ chī wǎnfàn.\r\n晚上九点，我去睡觉。\r\nWǎnshang jiǔ diǎn, wǒ qù shuìjiào.\r\n我每天都很开心。\r\nWǒ měitiān dōu hěn kāixīn.\r\nTrả lời câu hỏi: 小明晚上几点睡觉？",
        "options": [
          "七点",
          "八点",
          "九点",
          "十点"
        ],
        "correctAnswer": "九点",
        "explanation": "Pinyin: Xiǎomíng wǎnshang jǐ diǎn shuìjiào?\r\nNghĩa: Buổi tối Tiểu Minh đi ngủ lúc mấy giờ?\r\n\r\nThông tin trong bài:\r\n晚上九点，我去睡觉。\r\nWǎnshang jiǔ diǎn, wǒ qù shuìjiào.\r\n9 giờ tối, tôi đi ngủ.\r\nGiải thích: 九点 (jiǔ diǎn) nghĩa là 9 giờ.",
        "timeLimit": 120,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "我的一天\r\n\r\n我叫小明，今年八岁。我每天早上六点半起床，七点吃早饭。我喜欢喝牛奶，吃面包。\r\n\r\n早上七点半，我去学校。中午十二点，我在学校吃午饭，我吃米饭和鸡蛋。下午四点，我下课，然后回家。\r\n\r\n晚上六点，我和爸爸妈妈一起吃晚饭。晚上九点，我去睡觉。我每天都很开心。"
      }
    ],
    "maxAttempts": 1,
    "shuffleQuestions": true,
    "createdAt": "2/12/2026"
  },
  {
    "id": "1796232391797",
    "pinCode": "368787",
    "title": "test1",
    "questions": [
      {
        "id": 1,
        "question": "Nghe câu tiếng Trung và chọn nghĩa đúng:",
        "options": [
          "Xin chào",
          "Tạm biệt",
          "Cảm ơn",
          "Xin lỗi"
        ],
        "correctAnswer": "Xin chào",
        "explanation": "你好 (nǐ hǎo) nghĩa là xin chào.",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 1,
        "imageUrl": "",
        "ttsText": "你好"
      },
      {
        "id": 2,
        "question": "Hãy đọc phát âm chính xác từ sau: 你好 (Nǐ hǎo)",
        "options": [],
        "correctAnswer": "你好",
        "explanation": "Đọc chuẩn thanh điệu Nǐ hǎo.",
        "timeLimit": 30,
        "type": "speaking",
        "points": 2,
        "imageUrl": "",
        "ttsText": "你好"
      },
      {
        "id": 3,
        "question": "Hoàn thành câu sau: 我 ___ 中国人 (Wǒ ___ zhōngguó rén)",
        "options": [],
        "correctAnswer": "是",
        "explanation": "Tôi là người Trung Quốc -> 我是中国人.",
        "timeLimit": 40,
        "type": "fill_in_the_blank",
        "points": 1,
        "imageUrl": "",
        "ttsText": "我是中国人"
      }
    ],
    "maxAttempts": 1,
    "shuffleQuestions": true,
    "createdAt": "3/12/2026"
  },
  {
    "id": "1796236243510",
    "pinCode": "311628",
    "title": "BTVN Bài 2 (YCT2)",
    "questions": [
      {
        "id": 1,
        "question": "Nghe câu tiếng Trung và chọn đáp án đúng:",
        "options": [
          "早上六点起床。",
          "中午十二点起床。",
          "晚上八点睡觉。",
          "下午五点下课。"
        ],
        "correctAnswer": "早上六点起床。",
        "explanation": "早上六点起床。– Zǎoshang liù diǎn qǐchuáng. – Buổi sáng 6 giờ thức dậy.\r\n中午十二点起床。– Buổi trưa 12 giờ thức dậy.\r\n晚上八点睡觉。– Buổi tối 8 giờ đi ngủ.\r\n下午五点下课。– Buổi chiều 5 giờ tan học.\r\nGiải thích: Câu hỏi hỏi bạn thức dậy lúc mấy giờ vào buổi sáng. ",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "你早上几点起床？"
      },
      {
        "id": 2,
        "question": "Nghe câu tiếng Trung và chọn đáp án đúng:",
        "options": [
          "我喝牛奶。",
          "我吃米饭。",
          "我去学校。",
          "我睡觉。"
        ],
        "correctAnswer": "我吃米饭。",
        "explanation": "我喝牛奶。– Wǒ hē niúnǎi. – Tôi uống sữa.\r\n我吃米饭。– Wǒ chī mǐfàn. – Tôi ăn cơm.\r\n我去学校。– Wǒ qù xuéxiào. – Tôi đi đến trường.\r\n我睡觉。– Wǒ shuìjiào. – Tôi ngủ.\r\nGiải thích: 吃什么 (chī shénme) nghĩa là ăn gì. ",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "你中午吃什么？"
      },
      {
        "id": 3,
        "question": "Nghe câu tiếng Trung và chọn đáp án đúng:",
        "options": [
          "早上七点。",
          "中午十二点。",
          "晚上十点。",
          "下午三点。"
        ],
        "correctAnswer": "晚上十点。",
        "explanation": "A. 早上七点。– Zǎoshang qī diǎn. – 7 giờ sáng.\r\nB. 中午十二点。– Zhōngwǔ shí’èr diǎn. – 12 giờ trưa.\r\nC. 晚上十点。– Wǎnshang shí diǎn. – 10 giờ tối.\r\nD. 下午三点。– Xiàwǔ sān diǎn. – 3 giờ chiều.\r\nGiải thích: Câu hỏi hỏi thời gian đi ngủ vào buổi tối. ",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "你晚上几点睡觉？"
      },
      {
        "id": 4,
        "question": "Đọc phát âm đúng của từ sau: 学校",
        "options": [],
        "correctAnswer": "学校",
        "explanation": "",
        "timeLimit": 30,
        "type": "speaking",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "学校"
      },
      {
        "id": 5,
        "question": "Đọc phát âm đúng của từ sau: 睡觉",
        "options": [],
        "correctAnswer": "睡觉",
        "explanation": "",
        "timeLimit": 30,
        "type": "speaking",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "睡觉"
      },
      {
        "id": 6,
        "question": "Đọc phát âm đúng của từ sau: 牛奶",
        "options": [],
        "correctAnswer": "牛奶",
        "explanation": "",
        "timeLimit": 30,
        "type": "speaking",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "牛奶"
      },
      {
        "id": 7,
        "question": "早上 có nghĩa là gì?",
        "options": [
          "Buổi tối",
          "Buổi sáng",
          "Buổi trưa",
          "Buổi chiều"
        ],
        "correctAnswer": "Buổi sáng",
        "explanation": "",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "早上"
      },
      {
        "id": 8,
        "question": "吃早饭 có nghĩa là gì?",
        "options": [
          "Ăn tối",
          "Ăn trưa",
          "Ăn sáng",
          "Đi ngủ"
        ],
        "correctAnswer": "Ăn sáng",
        "explanation": "",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "吃早饭"
      },
      {
        "id": 9,
        "question": "下课 có nghĩa là gì?",
        "options": [
          "Tan học",
          "Đi học",
          "Làm bài tập",
          "Ăn cơm"
        ],
        "correctAnswer": "Tan học",
        "explanation": "",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "下课"
      },
      {
        "id": 10,
        "question": "到 có nghĩa là gì?",
        "options": [
          "Muốn",
          "Đến",
          "Đi",
          "Về nhà"
        ],
        "correctAnswer": "Đến",
        "explanation": "",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "到"
      },
      {
        "id": 11,
        "question": "面条 có nghĩa là gì?",
        "options": [
          "Cơm",
          "Sữa",
          "Bánh mì",
          "Mì"
        ],
        "correctAnswer": "Mì",
        "explanation": "",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "面条"
      },
      {
        "id": 12,
        "question": "Hoàn thành câu sau: 我每天早上六点 ______。 ( Wǒ měitiān zǎoshang liù diǎn ______. )",
        "options": [],
        "correctAnswer": "起床",
        "explanation": "Câu hoàn chỉnh: 我每天早上六点起床。\r\nPinyin: Wǒ měitiān zǎoshang liù diǎn qǐchuáng.\r\nNghĩa: Mỗi ngày tôi thức dậy lúc 6 giờ sáng.\r\nGiải thích: 起床 (qǐchuáng) nghĩa là thức dậy, phù hợp với thời gian 6 giờ sáng.",
        "timeLimit": 30,
        "type": "fill_in_the_blank",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": ""
      },
      {
        "id": 13,
        "question": "Hoàn thành câu sau: 早上我喝牛奶，______ 鸡蛋。 ( Zǎoshang wǒ hē niúnǎi, ______  jīdàn. )",
        "options": [],
        "correctAnswer": "吃",
        "explanation": "Câu hoàn chỉnh: 早上我喝牛奶，吃鸡蛋。\r\nPinyin: Zǎoshang wǒ hē niúnǎi, chī jīdàn.\r\nNghĩa: Buổi sáng tôi uống sữa, ăn trứng.\r\nGiải thích: 吃 (chī) là ăn, dùng với 鸡蛋 (jīdàn – trứng gà).\r\n 喝 (hē): uống.\r\n 吃 (chī): ăn.\r\nLưu ý: 牛奶 thường đi với 喝, còn 鸡蛋 đi với 吃.",
        "timeLimit": 30,
        "type": "fill_in_the_blank",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": ""
      },
      {
        "id": 14,
        "question": "Hoàn thành câu sau: 我下午五点 ______，然后回家。 ( Wǒ xiàwǔ wǔ diǎn ______, ránhòu huí jiā. )",
        "options": [
          "起床",
          "睡觉",
          "下课",
          "吃"
        ],
        "correctAnswer": "下课",
        "explanation": "Câu hoàn chỉnh: 我下午五点下课，然后回家。\r\nPinyin: Wǒ xiàwǔ wǔ diǎn xiàkè, ránhòu huí jiā.\r\nNghĩa: 5 giờ chiều tôi tan học, sau đó về nhà.\r\nGiải thích: 下课 nghĩa là tan học, phù hợp với hành động 回家 (huí jiā – về nhà).",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": ""
      },
      {
        "id": 15,
        "question": "Hoàn thành câu sau: 晚上七点，我和妈妈一起 ______。 ( Wǎnshang qī diǎn, wǒ hé māma yìqǐ ______. )",
        "options": [
          "吃晚饭",
          "起床",
          "去学校",
          "下课"
        ],
        "correctAnswer": "吃晚饭",
        "explanation": "Câu hoàn chỉnh: 晚上七点，我和爸爸妈妈一起吃晚饭。\r\nPinyin: Wǎnshang qī diǎn, wǒ hé bàba māma yìqǐ chī wǎnfàn.\r\nNghĩa: 7 giờ tối, tôi cùng bố mẹ ăn tối.\r\nGiải thích:\r\n 晚上: buổi tối.\r\n 一起: cùng nhau.\r\n 吃晚饭: ăn tối.\r\nĐây là hoạt động phù hợp với thời gian 7 giờ tối.",
        "timeLimit": 30,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": ""
      },
      {
        "id": 16,
        "question": "Hoàn thành câu sau:  明天我 ____ 去学校学习。 ( Míngtiān wǒ ____ qù xuéxiào xuéxí. )",
        "options": [],
        "correctAnswer": "要",
        "explanation": "Câu hoàn chỉnh: 明天我要去学校学习。\r\nPinyin: Míngtiān wǒ yào qù xuéxiào xuéxí.\r\nNghĩa: Ngày mai tôi muốn / sẽ đến trường học.\r\nGiải thích: 要 (yào) đứng trước động từ để biểu thị muốn làm hoặc dự định làm việc gì đó.\r\nCấu trúc:\r\nChủ ngữ + 要 + Động từ",
        "timeLimit": 30,
        "type": "fill_in_the_blank",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": ""
      },
      {
        "id": 17,
        "question": "Đọc đoạn văn sau và trả lời câu hỏi: \r\n我的一天\r\nWǒ de yì tiān\r\n我叫小明，今年八岁。\r\nWǒ jiào Xiǎomíng, jīnnián bā suì.\r\n我每天早上六点半起床，七点吃早饭。\r\nWǒ měitiān zǎoshang liù diǎn bàn qǐchuáng, qī diǎn chī zǎofàn.\r\n我喜欢喝牛奶，吃面包。\r\nWǒ xǐhuan hē niúnǎi, chī miànbāo.\r\n早上七点半，我去学校。\r\nZǎoshang qī diǎn bàn, wǒ qù xuéxiào.\r\n中午十二点，我在学校吃午饭，我吃米饭和鸡蛋。\r\nZhōngwǔ shí'èr diǎn, wǒ zài xuéxiào chī wǔfàn, wǒ chī mǐfàn hé jīdàn.\r\n下午四点，我下课，然后回家。\r\nXiàwǔ sì diǎn, wǒ xiàkè, ránhòu huí jiā.\r\n晚上六点，我和爸爸妈妈一起吃晚饭。\r\nWǎnshang liù diǎn, wǒ hé bàba māma yìqǐ chī wǎnfàn.\r\n晚上九点，我去睡觉。\r\nWǎnshang jiǔ diǎn, wǒ qù shuìjiào.\r\n我每天都很开心。\r\nWǒ měitiān dōu hěn kāixīn.\r\nCâu hỏi: 小明每天早上几点起床？",
        "options": [
          "六点",
          "六点半",
          "七点",
          "七点半"
        ],
        "correctAnswer": "六点半",
        "explanation": "Pinyin: Xiǎomíng měitiān zǎoshang jǐ diǎn qǐchuáng?\r\nNghĩa: Tiểu Minh mỗi ngày thức dậy lúc mấy giờ sáng?\r\n\r\nThông tin trong bài:\r\n我每天早上六点半起床。\r\nWǒ měitiān zǎoshang liù diǎn bàn qǐchuáng.\r\nTôi mỗi ngày thức dậy lúc 6 giờ rưỡi sáng.\r\nGiải thích: 六点半 (liù diǎn bàn) nghĩa là 6 giờ 30 phút.",
        "timeLimit": 120,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "我的一天\r\n\r\n我叫小明，今年八岁。我每天早上六点半起床，七点吃早饭。我喜欢喝牛奶，吃面包。\r\n\r\n早上七点半，我去学校。中午十二点，我在学校吃午饭，我吃米饭和鸡蛋。下午四点，我下课，然后回家。\r\n\r\n晚上六点，我和爸爸妈妈一起吃晚饭。晚上九点，我去睡觉。我每天都很开心。"
      },
      {
        "id": 18,
        "question": "Đọc đoạn văn sau và trả lời câu hỏi: \r\n我的一天\r\nWǒ de yì tiān\r\n我叫小明，今年八岁。\r\nWǒ jiào Xiǎomíng, jīnnián bā suì.\r\n我每天早上六点半起床，七点吃早饭。\r\nWǒ měitiān zǎoshang liù diǎn bàn qǐchuáng, qī diǎn chī zǎofàn.\r\n我喜欢喝牛奶，吃面包。\r\nWǒ xǐhuan hē niúnǎi, chī miànbāo.\r\n早上七点半，我去学校。\r\nZǎoshang qī diǎn bàn, wǒ qù xuéxiào.\r\n中午十二点，我在学校吃午饭，我吃米饭和鸡蛋。\r\nZhōngwǔ shí'èr diǎn, wǒ zài xuéxiào chī wǔfàn, wǒ chī mǐfàn hé jīdàn.\r\n下午四点，我下课，然后回家。\r\nXiàwǔ sì diǎn, wǒ xiàkè, ránhòu huí jiā.\r\n晚上六点，我和爸爸妈妈一起吃晚饭。\r\nWǎnshang liù diǎn, wǒ hé bàba māma yìqǐ chī wǎnfàn.\r\n晚上九点，我去睡觉。\r\nWǎnshang jiǔ diǎn, wǒ qù shuìjiào.\r\n我每天都很开心。\r\nWǒ měitiān dōu hěn kāixīn.\r\nTrả lời câu hỏi sau: 小明早上喜欢吃什么？",
        "options": [
          "米饭和鸡蛋",
          "面条和牛奶",
          "面包和牛奶",
          "米饭和面条"
        ],
        "correctAnswer": "面包和牛奶",
        "explanation": "Pinyin: Xiǎomíng zǎoshang xǐhuan chī shénme?\r\nNghĩa: Buổi sáng Tiểu Minh thích ăn gì?\r\n\r\nThông tin trong bài:\r\n我喜欢喝牛奶，吃面包。\r\nWǒ xǐhuan hē niúnǎi, chī miànbāo.\r\nTôi thích uống sữa và ăn bánh mì.\r\n",
        "timeLimit": 120,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "我的一天\r\n\r\n我叫小明，今年八岁。我每天早上六点半起床，七点吃早饭。我喜欢喝牛奶，吃面包。\r\n\r\n早上七点半，我去学校。中午十二点，我在学校吃午饭，我吃米饭和鸡蛋。下午四点，我下课，然后回家。\r\n\r\n晚上六点，我和爸爸妈妈一起吃晚饭。晚上九点，我去睡觉。我每天都很开心。"
      },
      {
        "id": 19,
        "question": "Đọc đoạn văn sau và trả lời câu hỏi: \r\n我的一天\r\nWǒ de yì tiān\r\n我叫小明，今年八岁。\r\nWǒ jiào Xiǎomíng, jīnnián bā suì.\r\n我每天早上六点半起床，七点吃早饭。\r\nWǒ měitiān zǎoshang liù diǎn bàn qǐchuáng, qī diǎn chī zǎofàn.\r\n我喜欢喝牛奶，吃面包。\r\nWǒ xǐhuan hē niúnǎi, chī miànbāo.\r\n早上七点半，我去学校。\r\nZǎoshang qī diǎn bàn, wǒ qù xuéxiào.\r\n中午十二点，我在学校吃午饭，我吃米饭和鸡蛋。\r\nZhōngwǔ shí'èr diǎn, wǒ zài xuéxiào chī wǔfàn, wǒ chī mǐfàn hé jīdàn.\r\n下午四点，我下课，然后回家。\r\nXiàwǔ sì diǎn, wǒ xiàkè, ránhòu huí jiā.\r\n晚上六点，我和爸爸妈妈一起吃晚饭。\r\nWǎnshang liù diǎn, wǒ hé bàba māma yìqǐ chī wǎnfàn.\r\n晚上九点，我去睡觉。\r\nWǎnshang jiǔ diǎn, wǒ qù shuìjiào.\r\n我每天都很开心。\r\nWǒ měitiān dōu hěn kāixīn.\r\nTrả lời câu hỏi sau: 小明下午几点下课？",
        "options": [
          "三点",
          "四点",
          "五点",
          "六点"
        ],
        "correctAnswer": "四点",
        "explanation": "Pinyin: Xiǎomíng xiàwǔ jǐ diǎn xiàkè?\r\nNghĩa: Buổi chiều Tiểu Minh tan học lúc mấy giờ?\r\n\r\nThông tin trong bài:\r\n下午四点，我下课，然后回家。\r\nXiàwǔ sì diǎn, wǒ xiàkè, ránhòu huí jiā.\r\n4 giờ chiều, tôi tan học, sau đó về nhà.\r\nGiải thích: 四点 (sì diǎn) nghĩa là 4 giờ.",
        "timeLimit": 120,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "我的一天\r\n\r\n我叫小明，今年八岁。我每天早上六点半起床，七点吃早饭。我喜欢喝牛奶，吃面包。\r\n\r\n早上七点半，我去学校。中午十二点，我在学校吃午饭，我吃米饭和鸡蛋。下午四点，我下课，然后回家。\r\n\r\n晚上六点，我和爸爸妈妈一起吃晚饭。晚上九点，我去睡觉。我每天都很开心。"
      },
      {
        "id": 20,
        "question": "Đọc đoạn văn sau và trả lời câu hỏi: \r\n我的一天\r\nWǒ de yì tiān\r\n我叫小明，今年八岁。\r\nWǒ jiào Xiǎomíng, jīnnián bā suì.\r\n我每天早上六点半起床，七点吃早饭。\r\nWǒ měitiān zǎoshang liù diǎn bàn qǐchuáng, qī diǎn chī zǎofàn.\r\n我喜欢喝牛奶，吃面包。\r\nWǒ xǐhuan hē niúnǎi, chī miànbāo.\r\n早上七点半，我去学校。\r\nZǎoshang qī diǎn bàn, wǒ qù xuéxiào.\r\n中午十二点，我在学校吃午饭，我吃米饭和鸡蛋。\r\nZhōngwǔ shí'èr diǎn, wǒ zài xuéxiào chī wǔfàn, wǒ chī mǐfàn hé jīdàn.\r\n下午四点，我下课，然后回家。\r\nXiàwǔ sì diǎn, wǒ xiàkè, ránhòu huí jiā.\r\n晚上六点，我和爸爸妈妈一起吃晚饭。\r\nWǎnshang liù diǎn, wǒ hé bàba māma yìqǐ chī wǎnfàn.\r\n晚上九点，我去睡觉。\r\nWǎnshang jiǔ diǎn, wǒ qù shuìjiào.\r\n我每天都很开心。\r\nWǒ měitiān dōu hěn kāixīn.\r\nTrả lời câu hỏi: 小明晚上几点睡觉？",
        "options": [
          "七点",
          "八点",
          "九点",
          "十点"
        ],
        "correctAnswer": "九点",
        "explanation": "Pinyin: Xiǎomíng wǎnshang jǐ diǎn shuìjiào?\r\nNghĩa: Buổi tối Tiểu Minh đi ngủ lúc mấy giờ?\r\n\r\nThông tin trong bài:\r\n晚上九点，我去睡觉。\r\nWǎnshang jiǔ diǎn, wǒ qù shuìjiào.\r\n9 giờ tối, tôi đi ngủ.\r\nGiải thích: 九点 (jiǔ diǎn) nghĩa là 9 giờ.",
        "timeLimit": 120,
        "type": "multiple_choice",
        "points": 0.5,
        "imageUrl": "",
        "ttsText": "我的一天\r\n\r\n我叫小明，今年八岁。我每天早上六点半起床，七点吃早饭。我喜欢喝牛奶，吃面包。\r\n\r\n早上七点半，我去学校。中午十二点，我在学校吃午饭，我吃米饭和鸡蛋。下午四点，我下课，然后回家。\r\n\r\n晚上六点，我和爸爸妈妈一起吃晚饭。晚上九点，我去睡觉。我每天都很开心。"
      }
    ],
    "maxAttempts": 1,
    "shuffleQuestions": true,
    "createdAt": "3/12/2026"
  }
];
