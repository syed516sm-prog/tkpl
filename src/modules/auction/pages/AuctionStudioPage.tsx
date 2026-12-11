import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { AuctionProvider } from '../context/AuctionContext';
import { OperatorDesk } from '../components/OperatorDesk';
import { ProjectorScreen } from '../components/ProjectorScreen';
import { MobileOwnerView } from '../components/MobileOwnerView';
import { ObsOverlayView } from '../components/ObsOverlayView';
import { SquadsExportView } from '../components/SquadsExportView';
import type { AuctionPlayer } from '../types/auction';

export type AuctionViewMode = 'operator' | 'projector' | 'mobile' | 'obs' | 'squads';

export const AuctionStudioPage: React.FC<{
  initialPlayersOverride?: AuctionPlayer[];
}> = ({ initialPlayersOverride }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawView = (searchParams.get('view') || 'operator').toLowerCase();
  const activeView: AuctionViewMode = ['operator', 'projector', 'mobile', 'obs', 'squads'].includes(
    rawView
  )
    ? (rawView as AuctionViewMode)
    : 'operator';

  const handleSwitchView = (nextView: AuctionViewMode) => {
    setSearchParams({ view: nextView });
  };

  return (
    <AuctionProvider initialPlayersOverride={initialPlayersOverride}>
      {activeView === 'projector' && <ProjectorScreen onSwitchView={handleSwitchView} />}
      {activeView === 'mobile' && <MobileOwnerView onSwitchView={handleSwitchView} />}
      {activeView === 'obs' && <ObsOverlayView />}
      {activeView === 'squads' && <SquadsExportView onSwitchView={handleSwitchView} />}
      {activeView === 'operator' && <OperatorDesk onSwitchView={handleSwitchView} />}
    </AuctionProvider>
  );
};
