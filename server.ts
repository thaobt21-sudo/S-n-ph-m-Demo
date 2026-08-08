import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY configuration is missing');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// API Endpoint 1: Quick Text/Voice Expense Parser
app.post('/api/gemini/quick-parse', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Text content is required' });
    }

    const ai = getGeminiClient();
    const systemInstruction = `Bạn là trợ lý tài chính thông minh tiếng Việt. Nhiệm vụ của bạn là phân tích đoạn văn bản hoặc câu nói thu chi của người dùng (ví dụ: "Sáng ăn phở 45k, mua cà phê 35k, vừa nhận lương 15 triệu") và trích xuất thành danh sách các giao dịch tài chính dưới dạng mảng JSON.

    Các danh mục hợp lệ:
    - Thu nhập (type: "income"): "Lương", "Thưởng", "Bán hàng", "Đầu tư", "Quà tặng", "Thu nhập khác"
    - Chi tiêu (type: "expense"): "Ăn uống", "Mua sắm", "Di chuyển", "Hóa đơn & Dịch vụ", "Giải trí", "Sức khỏe & Y tế", "Giáo dục", "Nhà cửa", "Điện thoại & Internet", "Tiết kiệm & Đầu tư", "Chi tiêu khác"

    Hãy đổi các đơn vị như "k", "ngàn", "triệu", "tr", "trđ" sang số nguyên VNĐ thực tế (vd: 45k -> 45000, 15 triệu -> 15000000).`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Hãy phân tích nội dung sau và trích xuất các giao dịch:\n"${text}"`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: {
                type: Type.STRING,
                description: '"expense" nếu là chi tiêu, "income" nếu là thu nhập',
              },
              amount: {
                type: Type.NUMBER,
                description: 'Số tiền bằng VNĐ (số nguyên)',
              },
              category: {
                type: Type.STRING,
                description: 'Tên danh mục phù hợp nhất từ danh sách cho phép',
              },
              note: {
                type: Type.STRING,
                description: 'Mô tả ngắn gọn chi tiết nội dung giao dịch',
              },
              walletName: {
                type: Type.STRING,
                description: 'Tên ví nếu có đề cập (ví dụ Momo, Tiền mặt, Vietcombank), hoặc để rỗng',
              },
            },
            required: ['type', 'amount', 'category', 'note'],
          },
        },
      },
    });

    const parsedData = JSON.parse(response.text || '[]');
    res.json({ success: true, transactions: parsedData });
  } catch (error: any) {
    console.error('Error in /api/gemini/quick-parse:', error);
    res.status(500).json({
      error: error.message || 'Không thể phân tích giao dịch bằng AI',
    });
  }
});

// API Endpoint 2: Receipt Image & Invoice Scanner
app.post('/api/gemini/parse-receipt', async (req, res) => {
  try {
    const { imageBase64, mimeType = 'image/jpeg', textContent } = req.body;
    if (!imageBase64 && !textContent) {
      return res.status(400).json({ error: 'Cần có ảnh hóa đơn hoặc đoạn văn bản hóa đơn' });
    }

    const ai = getGeminiClient();
    const systemInstruction = `Bạn là AI chuyên đọc và phân tích hóa đơn, phiếu thanh toán (siêu thị, nhà hàng, ứng dụng xe, hóa đơn điện nước...) tại Việt Nam.

    Hãy phân tích thông tin trên hóa đơn và trả về kết quả JSON chính xác gồm:
    - storeName: Tên cửa hàng / thương hiệu / người bán
    - date: Ngày thanh toán (định dạng YYYY-MM-DD), nếu không tìm thấy thì để rỗng
    - totalAmount: Tổng số tiền thanh toán cuối cùng (VNĐ số nguyên)
    - suggestedCategory: Danh mục chi tiêu phù hợp nhất trong danh sách ("Ăn uống", "Mua sắm", "Di chuyển", "Hóa đơn & Dịch vụ", "Giải trí", "Sức khỏe & Y tế", "Giáo dục", "Nhà cửa", "Điện thoại & Internet", "Chi tiêu khác")
    - items: Danh sách từng món hàng / dịch vụ trên hóa đơn gồm { name, price, quantity }
    - note: Tóm tắt nội dung hóa đơn trong 1 câu ngắn.`;

    const contentsParts: any[] = [];
    if (imageBase64) {
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
      contentsParts.push({
        inlineData: {
          data: cleanBase64,
          mimeType,
        },
      });
    }

    contentsParts.push({
      text: textContent
        ? `Phân tích nội dung hóa đơn sau:\n${textContent}`
        : 'Hãy đọc ảnh hóa đơn này và trích xuất thông tin chi tiết.',
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: { parts: contentsParts },
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            storeName: { type: Type.STRING },
            date: { type: Type.STRING },
            totalAmount: { type: Type.NUMBER },
            suggestedCategory: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  price: { type: Type.NUMBER },
                  quantity: { type: Type.NUMBER },
                },
              },
            },
            note: { type: Type.STRING },
          },
          required: ['totalAmount', 'suggestedCategory', 'items', 'note'],
        },
      },
    });

    const result = JSON.parse(response.text || '{}');
    res.json({ success: true, receipt: result });
  } catch (error: any) {
    console.error('Error in /api/gemini/parse-receipt:', error);
    res.status(500).json({
      error: error.message || 'Không thể quét hóa đơn. Vui lòng thử lại.',
    });
  }
});

// API Endpoint 3: AI Financial Advisor
app.post('/api/gemini/financial-advisor', async (req, res) => {
  try {
    const { totalIncome, totalExpense, balance, expensesByCategory, budgets, savingsGoals } = req.body;

    const ai = getGeminiClient();
    const systemInstruction = `Bạn là Chuyên gia Tư vấn Tài chính Cá nhân giàu kinh nghiệm tại Việt Nam. Bạn hỗ trợ người dùng phân tích tình hình tài chính tháng này và đưa ra lời khuyên thiết thực, cá nhân hóa.

    Đánh giá dựa trên nguyên tắc tài chính 50/30/20 hoặc quy tắc 6 chiếc hũ.
    Hãy tính toán và trả về JSON gồm:
    - healthScore: Điểm sức khỏe tài chính từ 0 đến 100
    - summary: Đánh giá tổng quan tình hình thu chi tháng này (2-3 câu)
    - positivePoints: Mảng 2-3 điểm tích cực người dùng đang làm tốt
    - warningPoints: Mảng 1-3 điểm cảnh báo hoặc khoản chi tiêu cao bất thường
    - actionableTips: Mảng 3-4 hành động cụ thể để cắt giảm chi phí và gia tăng tiết kiệm ngay
    - savingPotentialMonth: Số tiền ước tính có thể tiết kiệm thêm mỗi tháng nếu áp dụng các mẹo trên (VNĐ số nguyên)`;

    const promptText = `
    Tình hình tài chính tháng này của người dùng:
    - Tổng thu nhập: ${totalIncome} VNĐ
    - Tổng chi tiêu: ${totalExpense} VNĐ
    - Số dư còn lại: ${balance} VNĐ
    - Chi tiêu theo từng danh mục: ${JSON.stringify(expensesByCategory)}
    - Ngân sách đặt ra: ${JSON.stringify(budgets)}
    - Mục tiêu tiết kiệm: ${JSON.stringify(savingsGoals)}

    Hãy đưa ra đánh giá chuyên sâu và lời khuyên hữu ích cho người dùng.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: promptText,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            healthScore: { type: Type.NUMBER },
            summary: { type: Type.STRING },
            positivePoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            warningPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            actionableTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            savingPotentialMonth: { type: Type.NUMBER },
          },
          required: [
            'healthScore',
            'summary',
            'positivePoints',
            'warningPoints',
            'actionableTips',
            'savingPotentialMonth',
          ],
        },
      },
    });

    const advice = JSON.parse(response.text || '{}');
    res.json({ success: true, advice });
  } catch (error: any) {
    console.error('Error in /api/gemini/financial-advisor:', error);
    res.status(500).json({
      error: error.message || 'Không thể tạo tư vấn tài chính từ AI.',
    });
  }
});

async function startServer() {
  // Vite integration in development mode
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
