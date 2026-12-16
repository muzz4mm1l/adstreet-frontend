import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AdProCategory } from '@/constants/adproCategories';
import { AdProServicesScreen } from './AdProServicesScreen';
import { AdProApplyScreen } from './AdProApplyScreen';

export interface AdProFlowViewProps {
  onBack: (source?: 'hardware' | 'button' | 'gesture', slid?: boolean) => void;
  onOpenNotifications?: () => void;
  onOpenSearch?: () => void;
  renderPreviousScreen?: () => React.ReactNode;
}

/** Coordinates AdPro Services directory and its Apply Now form overlay. */
export const AdProFlowView: React.FC<AdProFlowViewProps> = ({
  onBack,
  onOpenNotifications,
  onOpenSearch,
  renderPreviousScreen,
}) => {
  const [applyOpen, setApplyOpen] = useState(false);
  const [applyCategory, setApplyCategory] = useState<AdProCategory | undefined>(undefined);

  return (
    <View style={styles.root}>
      <AdProServicesScreen
        onBack={onBack}
        backEnabled={!applyOpen}
        onOpenNotifications={onOpenNotifications}
        onOpenSearch={onOpenSearch}
        renderPreviousScreen={renderPreviousScreen}
        onApply={(cat) => {
          setApplyCategory(cat);
          setApplyOpen(true);
        }}
      />

      {applyOpen ? (
        <AdProApplyScreen
          initialCategory={applyCategory}
          onBack={() => setApplyOpen(false)}
          onSubmitted={() => setApplyOpen(false)}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
