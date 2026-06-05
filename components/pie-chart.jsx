import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { Colors } from '@/constants/colors';
import { formatCurrency } from '@/utils/format';

// Gráfico de pizza (estilo rosca) desenhado com react-native-svg.
// data: [{ value, color, label }]
export function PieChart({ data, size = 200, strokeWidth = 38 }) {
  const radius = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;
  const total = data.reduce((sum, d) => sum + d.value, 0);

  let offset = 0;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <G rotation={-90} origin={`${cx}, ${cy}`}>
          {total > 0 ? (
            data.map((item, index) => {
              const fraction = item.value / total;
              const dash = fraction * circumference;
              const circle = (
                <Circle
                  key={index}
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="none"
                  stroke={item.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-offset}
                />
              );
              offset += dash;
              return circle;
            })
          ) : (
            <Circle
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke={Colors.border}
              strokeWidth={strokeWidth}
            />
          )}
        </G>
      </Svg>
      <View style={styles.center}>
        <Text style={styles.centerLabel}>Total</Text>
        <Text style={styles.centerValue}>{formatCurrency(total)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  centerValue: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
});
