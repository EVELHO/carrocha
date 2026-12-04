import { NativeTabs } from 'expo-router/native-tabs';

import { useTheme } from '@/constants/theme';

// Real platform tab bar on iOS and Android.
export default function AppTabs() {
  const t = useTheme();
  return (
    <NativeTabs tintColor={t.ink} labelStyle={{ selected: { color: t.ink } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Escolher</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'slider.horizontal.3', selected: 'slider.horizontal.3' }} md="tune" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="usados">
        <NativeTabs.Trigger.Label>Usados</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'car', selected: 'car.fill' }} md="directions_car" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="guia">
        <NativeTabs.Trigger.Label>Guia</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'lightbulb', selected: 'lightbulb.fill' }} md="lightbulb" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="ver">
        <NativeTabs.Trigger.Label>Ver carro</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'person.2', selected: 'person.2.fill' }} md="handshake" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
