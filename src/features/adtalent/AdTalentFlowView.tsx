import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AdTalentApplyView } from './AdTalentApplyView';
import { AdTalentHubView } from './AdTalentHubView';
import { AdTalentJobDetailView } from './AdTalentJobDetailView';
import { ADTALENT_JOBS, AdTalentJob } from './adTalentData';
import { markJobApplied, toggleSavedJob, useAdTalentJobState } from './adTalentStore';

interface Props {
  onBack: (source?: 'hardware' | 'button' | 'gesture', slid?: boolean) => void;
  onOpenNotifications?: () => void;
  /** Opens straight on this job's details (used by My Jobs). */
  initialJobId?: string;
  renderPreviousScreen?: () => React.ReactNode;
}

/** AdTalent module: Jobs hub -> Job details -> Apply. Detail and Apply slide in over the hub. */
export const AdTalentFlowView: React.FC<Props> = ({ onBack, onOpenNotifications, initialJobId, renderPreviousScreen }) => {
  const [job, setJob] = useState<AdTalentJob | null>(
    () => ADTALENT_JOBS.find((j) => j.id === initialJobId) ?? null,
  );
  const [applyOpen, setApplyOpen] = useState(false);
  const { saved: savedIds, applied: appliedIds } = useAdTalentJobState();
  const toggleSave = toggleSavedJob;

  return (
    <View style={styles.root}>
      <AdTalentHubView
        onBack={onBack}
        backEnabled={!job}
        onOpenJob={setJob}
        savedIds={savedIds}
        appliedIds={appliedIds}
        onToggleSave={toggleSave}
        onOpenNotifications={onOpenNotifications}
        renderPreviousScreen={renderPreviousScreen}
      />

      {job ? (
        <View style={StyleSheet.absoluteFill}>
          <AdTalentJobDetailView
            job={job}
            saved={savedIds.has(job.id)}
            applied={appliedIds.has(job.id)}
            onBack={() => {
              setApplyOpen(false);
              setJob(null);
            }}
            onToggleSave={() => toggleSave(job.id)}
            onApply={() => setApplyOpen(true)}
            renderPreviousScreen={() => null}
          />
        </View>
      ) : null}

      {job && applyOpen ? (
        <View style={StyleSheet.absoluteFill}>
          <AdTalentApplyView
            job={job}
            onBack={() => setApplyOpen(false)}
            onSubmitted={() => markJobApplied(job.id)}
            onDone={() => {
              setApplyOpen(false);
              setJob(null);
            }}
          />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
});
