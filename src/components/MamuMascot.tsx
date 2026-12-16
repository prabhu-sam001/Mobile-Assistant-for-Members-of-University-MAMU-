import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Svg, {
  Circle,
  Ellipse,
  Path,
  G,
  Rect,
} from 'react-native-svg';
import { BrandColors } from '../constants/theme';

export type MascotPose = 'waving' | 'happy' | 'thinking' | 'cool' | 'celebrating';

interface MamuMascotProps {
  size?: number;
  pose?: MascotPose;
  style?: ViewStyle;
}

/**
 * MAMU Mascot - "Mamu hai na!"
 * Custom-crafted friendly monkey campus mascot in SVG.
 * Clean, modern, vector illustration using brand purple, warm cream, and orange accents.
 */
export const MamuMascot: React.FC<MamuMascotProps> = ({
  size = 120,
  pose = 'happy',
  style,
}) => {
  const scale = size / 120;

  return (
    <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Svg width={size} height={size} viewBox="0 0 120 120">
        <G transform={`scale(1)`}>
          {/* Subtle glow / backdrop circle */}
          <Circle cx="60" cy="62" r="54" fill={BrandColors.softLavender} opacity={0.6} />

          {/* Left Ear */}
          <Circle cx="23" cy="55" r="17" fill="#8864DB" />
          <Circle cx="23" cy="55" r="11" fill="#FFD7BA" />
          <Circle cx="23" cy="55" r="5" fill="#FFAA80" opacity={0.4} />

          {/* Right Ear */}
          <Circle cx="97" cy="55" r="17" fill="#8864DB" />
          <Circle cx="97" cy="55" r="11" fill="#FFD7BA" />
          <Circle cx="97" cy="55" r="5" fill="#FFAA80" opacity={0.4} />

          {/* Main Head Base */}
          <Ellipse cx="60" cy="60" rx="42" ry="38" fill={BrandColors.primary} />
          {/* Head highlight for 3D softness */}
          <Ellipse cx="60" cy="40" rx="28" ry="12" fill="#8A67E2" opacity={0.6} />

          {/* Face Mask / Snout Background */}
          {/* Heart/peanut shaped monkey face contour */}
          <Circle cx="48" cy="52" r="17" fill="#FFF2E7" />
          <Circle cx="72" cy="52" r="17" fill="#FFF2E7" />
          <Ellipse cx="60" cy="69" rx="27" ry="21" fill="#FFF2E7" />

          {/* Cheeks - friendly blushing glow */}
          <Circle cx="40" cy="66" r="6" fill="#FFA69E" opacity={0.45} />
          <Circle cx="80" cy="66" r="6" fill="#FFA69E" opacity={0.45} />

          {/* Left Eye */}
          {pose === 'cool' ? (
            // Cool sunglasses
            <G>
              <Rect x="36" y="47" width="20" height="13" rx="4" fill="#302B3D" />
              <Rect x="64" y="47" width="20" height="13" rx="4" fill="#302B3D" />
              <Rect x="54" y="52" width="12" height="3" fill="#302B3D" />
              {/* Lens shine */}
              <Path d="M 38 49 L 46 49 L 42 57 L 38 57 Z" fill="#FFFFFF" opacity={0.3} />
              <Path d="M 66 49 L 74 49 L 70 57 L 66 57 Z" fill="#FFFFFF" opacity={0.3} />
            </G>
          ) : pose === 'happy' || pose === 'waving' || pose === 'celebrating' ? (
            <G>
              <Ellipse cx="48" cy="51" rx="5" ry="6.5" fill="#302B3D" />
              <Circle cx="46.5" cy="49" r="2.2" fill="#FFFFFF" />
              <Circle cx="49.5" cy="53" r="1.1" fill="#FFFFFF" />

              <Ellipse cx="72" cy="51" rx="5" ry="6.5" fill="#302B3D" />
              <Circle cx="70.5" cy="49" r="2.2" fill="#FFFFFF" />
              <Circle cx="73.5" cy="53" r="1.1" fill="#FFFFFF" />
            </G>
          ) : (
            // Thinking pose - wink / raised brow
            <G>
              <Ellipse cx="48" cy="51" rx="5" ry="6.5" fill="#302B3D" />
              <Circle cx="46.5" cy="49" r="2.2" fill="#FFFFFF" />
              {/* Right eye playful squint */}
              <Path
                d="M 67 52 Q 72 47 77 52"
                stroke="#302B3D"
                strokeWidth="2.8"
                strokeLinecap="round"
                fill="none"
              />
            </G>
          )}

          {/* Cute Nose */}
          <Ellipse cx="60" cy="62" rx="4.5" ry="3" fill="#4C3A69" />

          {/* Friendly Smile */}
          <Path
            d="M 51 69 Q 60 78 69 69"
            stroke="#302B3D"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />

          {/* Open mouth with pink tongue if celebrating or happy */}
          {(pose === 'happy' || pose === 'celebrating') && (
            <Path
              d="M 54 70 Q 60 76 66 70 Q 60 79 54 70 Z"
              fill="#FF8A7A"
            />
          )}

          {/* Waving Paw for 'waving' or 'celebrating' */}
          {pose === 'waving' && (
            <G>
              <Circle cx="106" cy="38" r="9" fill={BrandColors.primary} />
              <Circle cx="106" cy="38" r="6" fill="#FFD7BA" />
              {/* Tiny fingers */}
              <Circle cx="102" cy="30" r="3" fill={BrandColors.primary} />
              <Circle cx="107" cy="29" r="3" fill={BrandColors.primary} />
              <Circle cx="112" cy="32" r="3" fill={BrandColors.primary} />
            </G>
          )}

          {/* College Cap on Head */}
          <G transform="translate(60, 26)">
            {/* Small student cap */}
            <Path
              d="M -24 -2 L 0 -10 L 24 -2 L 0 6 Z"
              fill="#FFB36B"
              stroke="#E89B50"
              strokeWidth="1"
            />
            <Path
              d="M -11 0 L -11 7 Q 0 11 11 7 L 11 0 Z"
              fill="#E89B50"
            />
            {/* Cap button & tassel */}
            <Circle cx="0" cy="-2" r="2.5" fill="#FFFFFF" />
            <Path
              d="M 0 -2 Q 14 0 18 10"
              stroke="#7656C9"
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />
            <Circle cx="18" cy="11" r="2" fill="#7656C9" />
          </G>
        </G>
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({});
