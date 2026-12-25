import React from 'react';
import { Image, StyleSheet, type ImageStyle } from 'react-native';

const iconSources = {
  home: require('../../../assets/icons/home.png'),
  heart: require('../../../assets/icons/heart.png'),
  'shopping-cart': require('../../../assets/icons/shopping-cart.png'),
  'book-open': require('../../../assets/icons/book-open.png'),
  'user-round': require('../../../assets/icons/user-round.png'),
  search: require('../../../assets/icons/search.png'),
  mail: require('../../../assets/icons/mail.png'),
  lock: require('../../../assets/icons/lock.png'),
  sliders: require('../../../assets/icons/sliders.png'),
  clock: require('../../../assets/icons/clock.png'),
  'chef-hat': require('../../../assets/icons/chef-hat.png'),
  'arrow-left': require('../../../assets/icons/arrow-left.png'),
  plus: require('../../../assets/icons/plus.png'),
  camera: require('../../../assets/icons/camera.png'),
  image: require('../../../assets/icons/image.png'),
  settings: require('../../../assets/icons/settings.png'),
  moon: require('../../../assets/icons/moon.png'),
  check: require('../../../assets/icons/check.png'),
  trash: require('../../../assets/icons/trash.png'),
  utensils: require('../../../assets/icons/utensils.png'),
  sparkles: require('../../../assets/icons/sparkles.png'),
  'qr-code': require('../../../assets/icons/qr-code.png'),
  minus: require('../../../assets/icons/minus.png'),
  bookmark: require('../../../assets/icons/bookmark.png'),
  'chevron-right': require('../../../assets/icons/chevron-right.png'),
  filter: require('../../../assets/icons/filter.png'),
  star: require('../../../assets/icons/star.png'),
  'list-checks': require('../../../assets/icons/list-checks.png'),
  calendar: require('../../../assets/icons/calendar.png'),
  edit: require('../../../assets/icons/edit.png'),
  menu: require('../../../assets/icons/menu.png'),
  x: require('../../../assets/icons/x.png'),
  scan: require('../../../assets/icons/scan.png'),
  bowl: require('../../../assets/icons/bowl.png'),
  cup: require('../../../assets/icons/cup.png'),
  cupcake: require('../../../assets/icons/cupcake.png'),
  coins: require('../../../assets/icons/coins.png'),
  leaf: require('../../../assets/icons/leaf.png'),
  eye: require('../../../assets/icons/eye.png'),
  'eye-off': require('../../../assets/icons/eye-off.png'),
  share: require('../../../assets/icons/share.png'),
  'chevron-down': require('../../../assets/icons/chevron-down.png'),
  'chevron-up': require('../../../assets/icons/chevron-up.png'),
  users: require('../../../assets/icons/users.png'),
  'heart-filled': require('../../../assets/icons/heart-filled.png'),
  'star-filled': require('../../../assets/icons/star-filled.png'),
} as const;

export type IconName = keyof typeof iconSources;
interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  style?: ImageStyle;
  accessibilityLabel?: string;
}

export function Icon({
  name,
  size = 20,
  color = '#5B467D',
  style,
  accessibilityLabel,
}: IconProps): React.JSX.Element {
  return (
    <Image
      source={iconSources[name]}
      resizeMode="contain"
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
      style={[styles.icon, { width: size, height: size, tintColor: color }, style]}
    />
  );
}

const styles = StyleSheet.create({ icon: { flexShrink: 0 } });
