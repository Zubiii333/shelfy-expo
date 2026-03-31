import { Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');

// Base design width (iPhone 14 Pro)
const BASE_WIDTH = 393;

// Scale factor for responsive sizing
export const scale = (size: number) => (width / BASE_WIDTH) * size;
export const vScale = (size: number) => (height / 852) * size;

export const W = width;
export const H = height;

export const isSmallDevice = width < 375;
export const isLargeDevice = width >= 428; // iPhone Pro Max

export const HIT_SLOP = { top: 8, bottom: 8, left: 8, right: 8 };
