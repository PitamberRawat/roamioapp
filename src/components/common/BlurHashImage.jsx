import React, { useMemo, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Blurhash } from 'react-native-blurhash';

/**
 * Image with optional BlurHash placeholder.
 * - If `blurHash` is provided, show Blurhash until the image loads.
 * - If not, falls back to a plain colored placeholder.
 */
export default function BlurHashImage({
  uri,
  blurHash,
  style,
  resizeMode = 'cover',
  placeholderColor = 'rgba(0,0,0,0.06)',
  imageProps
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const showPlaceholder = !loaded || failed;
  const hasBlur = typeof blurHash === 'string' && blurHash.trim().length > 8;

  const containerStyle = useMemo(() => [styles.container, style], [style]);

  return (
    <View style={containerStyle}>
      {showPlaceholder ? (
        hasBlur ? (
          <Blurhash
            blurhash={blurHash}
            decodeWidth={24}
            decodeHeight={24}
            decodePunch={1}
            style={StyleSheet.absoluteFill}
            resizeMode={resizeMode}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: placeholderColor }]} />
        )
      ) : null}

      {uri ? (
        <Image
          source={{ uri }}
          resizeMode={resizeMode}
          style={StyleSheet.absoluteFill}
          onLoad={() => setLoaded(true)}
          onError={() => {
            setFailed(true);
          }}
          {...(imageProps ?? {})}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden'
  }
});

