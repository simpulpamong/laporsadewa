import { useApp } from '@/features/core/AppContext';
import AlertModal from './modals/AlertModal';
import ConfirmModal from './modals/ConfirmModal';
import LightboxViewer from './modals/LightboxViewer';
import LoadingOverlay from './modals/LoadingOverlay';
import MapModal from './modals/MapModal';

export default function Modals() {
  const {
    alertConfig, closeAlert,
    confirmConfig, closeConfirm,
    photos, viewerIdx, closeViewer, navigateViewer,
    loading,
  } = useApp();

  return (
    <>
      <AlertModal config={alertConfig} onClose={closeAlert} />
      <ConfirmModal config={confirmConfig} onClose={closeConfirm} />
      <LightboxViewer
        photos={photos}
        index={viewerIdx}
        onClose={closeViewer}
        onNavigate={navigateViewer}
      />
      <LoadingOverlay state={loading} />
      <MapModal />
    </>
  );
}
