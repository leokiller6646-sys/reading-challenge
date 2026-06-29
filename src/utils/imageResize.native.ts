import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

const MAX_DIMENSION = 1280;

/** Native: expo-image-manipulator로 리사이즈 후 base64 반환 */
export async function resizeImageToBase64(uri: string): Promise<string> {
  const result = await manipulateAsync(
    uri,
    [{ resize: { width: MAX_DIMENSION } }],
    { base64: true, compress: 0.82, format: SaveFormat.JPEG },
  );
  if (!result.base64) throw new Error('이미지 변환에 실패했어요.');
  return result.base64;
}
