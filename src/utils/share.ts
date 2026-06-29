import { Platform, Share, type View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export async function shareCapturedCard(ref: React.RefObject<View | null>, message: string) {
  if (!ref.current) {
    throw new Error('공유할 카드를 찾을 수 없어요.');
  }

  if (Platform.OS === 'web') {
    await Share.share({ message });
    return;
  }

  const uri = await captureRef(ref, {
    format: 'png',
    quality: 1,
    result: 'tmpfile',
  });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'image/png',
      dialogTitle: '북로그 공유하기',
    });
    return;
  }

  await Share.share({ message, url: uri });
}

export async function cleanupShareFile(uri: string) {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  } catch {
    // ignore cleanup errors
  }
}
