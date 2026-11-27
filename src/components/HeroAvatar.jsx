import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/colors';

export const DEFAULT_HERO = {
  name: 'Estudante',
  hair: 'curto',
  hairColor: '#1C1D1F',
  expression: 'feliz',
  accessory: 'oculos',
  cloakColor: '#C86D3B',
};

export const HERO_OPTIONS = {
  hairs: [
    { key: 'curto', label: 'Curto' },
    { key: 'longo', label: 'Longo' },
    { key: 'coque', label: 'Coque' },
    { key: 'cacheado', label: 'Cacheado' },
  ],
  hairColors: [
    { key: '#1C1D1F', label: 'Carvão' },
    { key: '#5C3D2E', label: 'Castanho' },
    { key: '#B56337', label: 'Ruivo' },
    { key: '#E5D3B3', label: 'Loiro' },
  ],
  expressions: [
    { key: 'feliz', label: 'Feliz' },
    { key: 'focado', label: 'Focado' },
    { key: 'calmo', label: 'Calmo' },
  ],
  accessories: [
    { key: 'nenhum', label: 'Nenhum' },
    { key: 'oculos', label: 'Óculos' },
    { key: 'coroa', label: 'Coroa' },
    { key: 'bandana', label: 'Bandana' },
  ],
  cloakColors: [
    { key: '#C86D3B', label: 'Terracota' },
    { key: '#3B8259', label: 'Floresta' },
    { key: '#1C1D1F', label: 'Carvão' },
    { key: '#4B6B8A', label: 'Ardósia' },
  ],
};

const INK = '#1C1D1F';
const PAPER = '#F4F3EE';

export default function HeroAvatar({ hero = DEFAULT_HERO, size = 64, style }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const config = { ...DEFAULT_HERO, ...(hero || {}) };
  const scale = size / 100;
  const hairFill = config.hairColor || INK;
  const cloakFill = config.cloakColor || colors.primary;

  return (
    <View
      style={[
        styles.frame,
        {
          width: size,
          height: size,
          borderRadius: Math.max(10, Math.round(size * 0.18)),
        },
        style,
      ]}
    >
      <View
        style={[
          styles.canvas,
          {
            transform: [{ scale }],
          },
        ]}
      >
        {/* Cabelo traseiro (Longo / Cacheado / Coque) */}
        {config.hair === 'longo' ? (
          <View
            style={[
              styles.hairLongBack,
              { backgroundColor: hairFill },
            ]}
          />
        ) : null}

        {config.hair === 'cacheado' ? (
          <View style={styles.hairCurlyGroup}>
            <View style={[styles.curlPuff, styles.curlLeftTop, { backgroundColor: hairFill }]} />
            <View style={[styles.curlPuff, styles.curlRightTop, { backgroundColor: hairFill }]} />
            <View style={[styles.curlPuff, styles.curlTopCenter, { backgroundColor: hairFill }]} />
            <View style={[styles.curlPuff, styles.curlLeftMid, { backgroundColor: hairFill }]} />
            <View style={[styles.curlPuff, styles.curlRightMid, { backgroundColor: hairFill }]} />
          </View>
        ) : null}

        {config.hair === 'coque' ? (
          <View
            style={[
              styles.hairBunTop,
              { backgroundColor: hairFill },
            ]}
          />
        ) : null}

        {/* Ombros / Capa do Herói */}
        <View style={styles.shoulders}>
          <View style={[styles.scarfBand, { backgroundColor: cloakFill }]} />
          <View style={[styles.scarfKnot, { backgroundColor: cloakFill }]} />
        </View>

        {/* Pescoço */}
        <View style={styles.neck} />

        {/* Orelhas */}
        <View style={[styles.ear, styles.earLeft]} />
        <View style={[styles.ear, styles.earRight]} />

        {/* Cabeça (traço limpo igual às gosmas) */}
        <View style={styles.head}>
          {/* Franja / Topo do Cabelo */}
          {config.hair === 'curto' ? (
            <View style={styles.bangsShortWrap}>
              <View style={[styles.bangShortMain, { backgroundColor: hairFill }]} />
              <View style={[styles.bangShortSide, { backgroundColor: hairFill }]} />
            </View>
          ) : null}

          {config.hair === 'longo' ? (
            <View style={styles.bangsLongWrap}>
              <View style={[styles.bangLongLeft, { backgroundColor: hairFill }]} />
              <View style={[styles.bangLongRight, { backgroundColor: hairFill }]} />
            </View>
          ) : null}

          {config.hair === 'coque' ? (
            <View style={styles.bangsBunWrap}>
              <View style={[styles.bangBunLeft, { backgroundColor: hairFill }]} />
              <View style={[styles.bangBunRight, { backgroundColor: hairFill }]} />
            </View>
          ) : null}

          {config.hair === 'cacheado' ? (
            <View style={styles.bangsCurlyWrap}>
              <View style={[styles.bangCurlDot, { backgroundColor: hairFill }]} />
              <View style={[styles.bangCurlDotMid, { backgroundColor: hairFill }]} />
              <View style={[styles.bangCurlDot, { backgroundColor: hairFill }]} />
            </View>
          ) : null}

          {/* Bandana de Foco (se selecionada) */}
          {config.accessory === 'bandana' ? (
            <View style={[styles.bandanaStrip, { backgroundColor: cloakFill }]}>
              <View style={styles.bandanaEmblem} />
            </View>
          ) : null}

          {/* Expressão Facial (traço kawaii igual às gosmas) */}
          <View style={styles.faceArea}>
            {config.expression === 'focado' ? (
              <View style={styles.browsRow}>
                <View style={[styles.brow, styles.browLeft]} />
                <View style={[styles.brow, styles.browRight]} />
              </View>
            ) : null}

            <View style={styles.eyesRow}>
              {config.expression === 'calmo' ? (
                <>
                  <View style={styles.closedEye} />
                  <View style={styles.closedEye} />
                </>
              ) : (
                <>
                  <View style={styles.eye}>
                    <View style={styles.eyeShine} />
                  </View>
                  <View style={styles.eye}>
                    <View style={styles.eyeShine} />
                  </View>
                </>
              )}
            </View>

            {/* Bochechas e Boca */}
            <View style={styles.lowerFaceRow}>
              <View style={styles.cheekOval} />

              {config.expression === 'focado' ? (
                <View style={styles.mouthFocused} />
              ) : config.expression === 'calmo' ? (
                <View style={styles.mouthCalm} />
              ) : (
                <View style={styles.mouthHappy}>
                  <View style={styles.mouthHappyInner} />
                </View>
              )}

              <View style={styles.cheekOval} />
            </View>
          </View>
        </View>

        {/* Óculos Redondos (sobre a face) */}
        {config.accessory === 'oculos' ? (
          <View style={styles.glassesRow}>
            <View style={styles.glassesLens} />
            <View style={styles.glassesBridge} />
            <View style={styles.glassesLens} />
          </View>
        ) : null}

        {/* Coroa Editorial (inspirada na Gosma Rei) */}
        {config.accessory === 'coroa' ? (
          <View style={styles.crownWrap}>
            <View style={styles.crownPeaksRow}>
              <View style={styles.crownPeakLeft} />
              <View style={styles.crownPeakCenter} />
              <View style={styles.crownPeakRight} />
            </View>
            <View style={styles.crownBase}>
              <View style={styles.crownGem} />
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    frame: {
      backgroundColor: PAPER,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    canvas: {
      width: 100,
      height: 100,
      alignItems: 'center',
      justifyContent: 'center',
    },
    /* Ombros e capa */
    shoulders: {
      position: 'absolute',
      bottom: -8,
      width: 60,
      height: 36,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      backgroundColor: PAPER,
      borderWidth: 2.2,
      borderColor: INK,
      alignItems: 'center',
      overflow: 'hidden',
    },
    scarfBand: {
      width: '100%',
      height: 11,
      borderBottomWidth: 2,
      borderBottomColor: INK,
    },
    scarfKnot: {
      width: 10,
      height: 12,
      borderBottomLeftRadius: 4,
      borderBottomRightRadius: 4,
      borderLeftWidth: 1.8,
      borderRightWidth: 1.8,
      borderBottomWidth: 1.8,
      borderColor: INK,
      marginTop: -2,
    },
    neck: {
      position: 'absolute',
      top: 68,
      width: 14,
      height: 12,
      backgroundColor: PAPER,
      borderLeftWidth: 2.2,
      borderRightWidth: 2.2,
      borderColor: INK,
    },
    /* Orelhas */
    ear: {
      position: 'absolute',
      top: 46,
      width: 10,
      height: 12,
      borderRadius: 5,
      backgroundColor: PAPER,
      borderWidth: 2.2,
      borderColor: INK,
    },
    earLeft: {
      left: 20,
    },
    earRight: {
      right: 20,
    },
    /* Cabeça */
    head: {
      position: 'absolute',
      top: 24,
      width: 52,
      height: 50,
      borderRadius: 25,
      backgroundColor: PAPER,
      borderWidth: 2.3,
      borderColor: INK,
      overflow: 'hidden',
      alignItems: 'center',
    },
    /* Cabelos traseiros */
    hairLongBack: {
      position: 'absolute',
      top: 22,
      width: 64,
      height: 62,
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      borderBottomLeftRadius: 16,
      borderBottomRightRadius: 16,
      borderWidth: 2.2,
      borderColor: INK,
    },
    hairBunTop: {
      position: 'absolute',
      top: 8,
      width: 24,
      height: 22,
      borderRadius: 11,
      borderWidth: 2.2,
      borderColor: INK,
    },
    hairCurlyGroup: {
      position: 'absolute',
      top: 12,
      width: 72,
      height: 58,
      alignItems: 'center',
    },
    curlPuff: {
      position: 'absolute',
      width: 24,
      height: 24,
      borderRadius: 12,
      borderWidth: 2.2,
      borderColor: INK,
    },
    curlTopCenter: {
      top: 0,
      width: 28,
      height: 26,
      borderRadius: 13,
    },
    curlLeftTop: {
      top: 8,
      left: 6,
    },
    curlRightTop: {
      top: 8,
      right: 6,
    },
    curlLeftMid: {
      top: 24,
      left: 2,
    },
    curlRightMid: {
      top: 24,
      right: 2,
    },
    /* Franjas dentro da cabeça */
    bangsShortWrap: {
      position: 'absolute',
      top: -4,
      width: 56,
      height: 22,
    },
    bangShortMain: {
      position: 'absolute',
      top: 0,
      left: -2,
      width: 44,
      height: 19,
      borderBottomRightRadius: 20,
      borderBottomWidth: 2,
      borderRightWidth: 2,
      borderColor: INK,
    },
    bangShortSide: {
      position: 'absolute',
      top: 0,
      right: -2,
      width: 24,
      height: 15,
      borderBottomLeftRadius: 14,
      borderBottomWidth: 2,
      borderLeftWidth: 2,
      borderColor: INK,
    },
    bangsLongWrap: {
      position: 'absolute',
      top: -4,
      width: 56,
      height: 22,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    bangLongLeft: {
      width: 30,
      height: 18,
      borderBottomRightRadius: 18,
      borderBottomWidth: 2,
      borderRightWidth: 2,
      borderColor: INK,
    },
    bangLongRight: {
      width: 30,
      height: 18,
      borderBottomLeftRadius: 18,
      borderBottomWidth: 2,
      borderLeftWidth: 2,
      borderColor: INK,
    },
    bangsBunWrap: {
      position: 'absolute',
      top: -4,
      width: 56,
      height: 18,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    bangBunLeft: {
      width: 28,
      height: 15,
      borderBottomRightRadius: 16,
      borderBottomWidth: 2,
      borderColor: INK,
    },
    bangBunRight: {
      width: 28,
      height: 15,
      borderBottomLeftRadius: 16,
      borderBottomWidth: 2,
      borderColor: INK,
    },
    bangsCurlyWrap: {
      position: 'absolute',
      top: -6,
      flexDirection: 'row',
      alignItems: 'center',
    },
    bangCurlDot: {
      width: 18,
      height: 18,
      borderRadius: 9,
      borderWidth: 2,
      borderColor: INK,
    },
    bangCurlDotMid: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: INK,
      marginHorizontal: -4,
    },
    /* Bandana */
    bandanaStrip: {
      position: 'absolute',
      top: 10,
      width: 54,
      height: 7,
      borderTopWidth: 1.6,
      borderBottomWidth: 1.6,
      borderColor: INK,
      alignItems: 'center',
      justifyContent: 'center',
    },
    bandanaEmblem: {
      width: 8,
      height: 5,
      borderRadius: 2,
      backgroundColor: PAPER,
      borderWidth: 1.2,
      borderColor: INK,
    },
    /* Face kawaii */
    faceArea: {
      marginTop: 21,
      alignItems: 'center',
      width: '100%',
    },
    browsRow: {
      flexDirection: 'row',
      gap: 11,
      marginBottom: 1,
    },
    brow: {
      width: 9,
      height: 2,
      borderRadius: 1,
      backgroundColor: INK,
    },
    browLeft: {
      transform: [{ rotate: '16deg' }],
    },
    browRight: {
      transform: [{ rotate: '-16deg' }],
    },
    eyesRow: {
      flexDirection: 'row',
      gap: 13,
      alignItems: 'center',
    },
    eye: {
      width: 7.5,
      height: 7.5,
      borderRadius: 4,
      backgroundColor: INK,
      alignItems: 'flex-start',
      justifyContent: 'flex-start',
      paddingTop: 1.2,
      paddingLeft: 1.5,
    },
    eyeShine: {
      width: 2.4,
      height: 2.4,
      borderRadius: 1.2,
      backgroundColor: '#FFFFFF',
    },
    closedEye: {
      width: 9,
      height: 5,
      borderTopWidth: 2.2,
      borderTopColor: INK,
      borderTopLeftRadius: 6,
      borderTopRightRadius: 6,
    },
    lowerFaceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      marginTop: 2,
    },
    cheekOval: {
      width: 7,
      height: 4,
      borderRadius: 3,
      borderWidth: 1.2,
      borderColor: '#C86D3B',
      opacity: 0.75,
    },
    mouthHappy: {
      width: 9,
      height: 6,
      borderBottomLeftRadius: 6,
      borderBottomRightRadius: 6,
      backgroundColor: INK,
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingBottom: 1,
    },
    mouthHappyInner: {
      width: 4.5,
      height: 2,
      borderRadius: 1,
      backgroundColor: PAPER,
    },
    mouthCalm: {
      width: 8,
      height: 4,
      borderBottomWidth: 2,
      borderBottomColor: INK,
      borderBottomLeftRadius: 5,
      borderBottomRightRadius: 5,
    },
    mouthFocused: {
      width: 8,
      height: 2.2,
      borderRadius: 1,
      backgroundColor: INK,
    },
    /* Óculos redondos */
    glassesRow: {
      position: 'absolute',
      top: 44,
      flexDirection: 'row',
      alignItems: 'center',
    },
    glassesLens: {
      width: 15,
      height: 15,
      borderRadius: 7.5,
      borderWidth: 1.8,
      borderColor: INK,
      backgroundColor: 'rgba(255, 255, 255, 0.28)',
    },
    glassesBridge: {
      width: 5,
      height: 1.8,
      backgroundColor: INK,
    },
    /* Coroa */
    crownWrap: {
      position: 'absolute',
      top: 6,
      alignItems: 'center',
    },
    crownPeaksRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 2,
      marginBottom: -2,
    },
    crownPeakLeft: {
      width: 7,
      height: 7,
      backgroundColor: PAPER,
      borderLeftWidth: 1.8,
      borderTopWidth: 1.8,
      borderColor: INK,
      transform: [{ rotate: '30deg' }],
    },
    crownPeakCenter: {
      width: 9,
      height: 9,
      backgroundColor: PAPER,
      borderLeftWidth: 1.8,
      borderTopWidth: 1.8,
      borderColor: INK,
      transform: [{ rotate: '45deg' }],
      marginBottom: 1,
    },
    crownPeakRight: {
      width: 7,
      height: 7,
      backgroundColor: PAPER,
      borderRightWidth: 1.8,
      borderTopWidth: 1.8,
      borderColor: INK,
      transform: [{ rotate: '-30deg' }],
    },
    crownBase: {
      width: 24,
      height: 7,
      borderRadius: 2,
      backgroundColor: PAPER,
      borderWidth: 1.8,
      borderColor: INK,
      alignItems: 'center',
      justifyContent: 'center',
    },
    crownGem: {
      width: 4,
      height: 4,
      borderRadius: 2,
      backgroundColor: '#C86D3B',
    },
  });
}
