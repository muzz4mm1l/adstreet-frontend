import React from 'react';
import { setHomeMenuOpen, useHomeMenuOpen } from '@/store/homeMenu';
import { HomeMenu } from './HomeMenu';
import type { HomeMenuHandlers } from './HomeScreenView';

/**
 * Shell-level side menu (outside the Android blur target). It owns the only subscription to the
 * open state, so opening the drawer re-renders just this component.
 */
export const HomeMenuHost: React.FC<{ handlersRef: React.RefObject<HomeMenuHandlers | null> }> = ({
  handlersRef,
}) => {
  const visible = useHomeMenuOpen();
  return (
    <HomeMenu
      visible={visible}
      onClose={() => setHomeMenuOpen(false)}
      onSelectCategory={(id) => handlersRef.current?.onSelectCategory(id)}
      onOpenAdsListing={() => handlersRef.current?.onOpenAdsListing()}
      onSelectItem={(item) => handlersRef.current?.onSelectItem(item)}
      onLogout={() => handlersRef.current?.onLogout()}
    />
  );
};
