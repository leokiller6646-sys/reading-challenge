import { resizeImageToBase64 } from './imageResize';

const NOISE_RE =
  /^(isbn|issn|www\.|http|©|copyright|rights\s*reserved|all\s*rights|printed|published|번역|역주|삽화|디자인|편집|총기획|초판|쇄|판|정가|원\s*$|₩|\+82|tel|fax|주식회사|대표이사|등록번호)/i;
const BARCODE_RE = /^\d{8,}$/;
const SHORT_NOISE_RE = /^[\d\s\W]{1,3}$/;

function cleanLine(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

function isNoiseLine(text: string): boolean {
  if (text.length < 2 || text.length > 120) return true;
  if (SHORT_NOISE_RE.test(text)) return true;
  if (NOISE_RE.test(text)) return true;
  if (BARCODE_RE.test(text.replace(/[\s\-]/g, ''))) return true;
  if (/^\d[\d,.\s]*$/.test(text)) return true;
  return false;
}

/**
 * Google Cloud Vision API로 표지 이미지에서 텍스트를 추출해 검색 후보 목록을 반환.
 * - API 키가 없으면 빈 배열 반환 (noKey 분기는 호출 측에서 처리)
 * - API 오류 시 Error를 throw해 호출 측이 구체적인 메시지를 표시할 수 있게 함
 */
export async function extractSearchQueriesFromCover(uri: string): Promise<string[]> {
  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_CLOUD_VISION_API_KEY;
  if (!apiKey) return [];

  // 이미지 리사이즈 & base64 변환 (플랫폼별: native=expo-image-manipulator, web=Canvas)
  const base64 = await resizeImageToBase64(uri);

  const res = await fetch(
    `https://vision.googleapis.com/v1/images:annotate?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: [
          {
            image: { content: base64 },
            features: [{ type: 'DOCUMENT_TEXT_DETECTION', maxResults: 1 }],
            imageContext: { languageHints: ['ko', 'en'] },
          },
        ],
      }),
    },
  );

  if (!res.ok) {
    let msg = `Vision API 오류 (${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody?.error?.message) msg = errBody.error.message;
    } catch {
      // ignore parse error
    }
    throw new Error(msg);
  }

  const json = await res.json();

  // API 레벨 오류 확인 (HTTP 200이지만 응답 내부에 error가 있는 경우)
  const apiErr = json.responses?.[0]?.error;
  if (apiErr) {
    throw new Error(apiErr.message ?? 'Vision API 오류가 발생했어요.');
  }

  const fullText: string =
    json.responses?.[0]?.fullTextAnnotation?.text ??
    json.responses?.[0]?.textAnnotations?.[0]?.description ??
    '';

  if (!fullText) return [];

  const lines = fullText
    .split('\n')
    .map(cleanLine)
    .filter((l) => !isNoiseLine(l));

  const seen = new Set<string>();
  const result: string[] = [];
  for (const line of lines) {
    const key = line.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(line);
    }
    if (result.length >= 10) break;
  }

  return result;
}
