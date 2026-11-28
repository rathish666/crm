import { View, Text, StyleProp, ViewStyle } from 'react-native';

export const Collapsible = ({
  children,
  title,
  isExpanded,
  onToggle,
  style,
}: {
  children: React.ReactNode;
  title?: string;
  isExpanded?: boolean;
  onToggle?: () => void;
  style?: StyleProp<ViewStyle>;
}) => {
  return (
    <View style={style}>
      <View>
        {title && <Text style={{ fontSize: 14, fontWeight: '500', marginBottom: 8 }}>
          {title}
        </Text>}
      </View>
      <View>{children}</View>
    </View>
  );
};