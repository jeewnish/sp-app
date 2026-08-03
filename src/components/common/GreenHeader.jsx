import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SvgIcon from './SvgIcon';
import { Colors, Typography, Spacing } from '../../theme';

/**
 * Elevated white screen header with the shared live-state boundary strip.
 *
 * @param {{ title: string, onBack?: () => void, rightElement?: React.ReactNode }} props
 */
export default function GreenHeader({ title, onBack, rightElement }) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + Spacing.sm },
      ]}
    >
      <View style={styles.row}>
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={styles.backBtn}
          >
            <SvgIcon name="arrowLeft" size={24} color={Colors.primaryText} />
          </TouchableOpacity>
        ) : null}

        <Text selectable style={styles.title}>
          {title}
        </Text>

        {rightElement ? <View style={styles.rightElement}>{rightElement}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.elevatedSurface,
    paddingHorizontal: 20,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 3,
    borderBottomColor: Colors.present,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    width: 40,
    alignItems: 'flex-start',
  },
  rightElement: {
    marginLeft: Spacing.sm,
  },
  title: {
    ...Typography.h1,
    color: Colors.primaryText,
    lineHeight: 44,
    flex: 1,
    textAlign: 'left',
  },
});
