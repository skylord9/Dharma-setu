import React, { Suspense } from 'react';
import { useModal } from '../contexts/ModalContext';
import {
  Language,
  DarshanBookingDetails,
  PoojaBookingDetails,
  DonationOption,
  TempleSubmissionData,
  YatraBookingDetails,
  YatraQuoteRequest,
  Task,
  Category,
  I18nContent,
} from '../types';

// Eagerly loaded modals (commonly opened)
import { LoginModal } from './LoginModal';
import { ConfirmationModal } from './ConfirmationModal';
import { BookingConfirmationModal } from './BookingConfirmationModal';

// Lazy-loaded modals (opened on demand)
const UploadTempleModal = React.lazy(() => import('./UploadTempleModal').then(m => ({ default: m.UploadTempleModal })));
const ChangeTempleImageModal = React.lazy(() => import('./ChangeTempleImageModal').then(m => ({ default: m.ChangeTempleImageModal })));
const YatraDetailModal = React.lazy(() => import('./YatraDetailModal').then(m => ({ default: m.YatraDetailModal })));
const LiveDarshanModal = React.lazy(() => import('./LiveDarshanModal').then(m => ({ default: m.LiveDarshanModal })));
const VRDarshanModal = React.lazy(() => import('./VRDarshanModal').then(m => ({ default: m.VRDarshanModal })));
const EcoInnovationModal = React.lazy(() => import('./EcoInnovationModal').then(m => ({ default: m.EcoInnovationModal })));
const DarshanBookingModal = React.lazy(() => import('./DarshanBookingModal').then(m => ({ default: m.DarshanBookingModal })));
const PoojaBookingModal = React.lazy(() => import('./PoojaBookingModal').then(m => ({ default: m.PoojaBookingModal })));
const PanditBookingModal = React.lazy(() => import('./PanditBookingModal').then(m => ({ default: m.PanditBookingModal })));
const DonationModal = React.lazy(() => import('./DonationModal').then(m => ({ default: m.DonationModal })));
const CrowdAlertModal = React.lazy(() => import('./CrowdAlertModal').then(m => ({ default: m.CrowdAlertModal })));
const PanditModal = React.lazy(() => import('./PanditModal').then(m => ({ default: m.PanditModal })));
const BookModal = React.lazy(() => import('./BookModal').then(m => ({ default: m.BookModal })));
const EventModal = React.lazy(() => import('./EventModal').then(m => ({ default: m.EventModal })));
const FestivalModal = React.lazy(() => import('./FestivalModal').then(m => ({ default: m.FestivalModal })));
const ImageDetailModal = React.lazy(() => import('./ImageDetailModal').then(m => ({ default: m.ImageDetailModal })));
const PoojaModal = React.lazy(() => import('./PoojaModal').then(m => ({ default: m.PoojaModal })));
const YatraModal = React.lazy(() => import('./YatraModal').then(m => ({ default: m.YatraModal })));
const UserModal = React.lazy(() => import('./UserModal').then(m => ({ default: m.UserModal })));
const ManageTemplePoojasModal = React.lazy(() => import('./ManageTemplePoojasModal').then(m => ({ default: m.ManageTemplePoojasModal })));
const MeditationModal = React.lazy(() => import('./MeditationModal').then(m => ({ default: m.MeditationModal })));
const YatraBookingModal = React.lazy(() => import('./YatraBookingModal').then(m => ({ default: m.YatraBookingModal })));
const AIGuruModal = React.lazy(() => import('./AIGuruModal').then(m => ({ default: m.AIGuruModal })));
const YatraQuoteModal = React.lazy(() => import('./YatraQuoteModal').then(m => ({ default: m.YatraQuoteModal })));
const UserProfileModal = React.lazy(() => import('./UserProfileModal').then(m => ({ default: m.UserProfileModal })));
const YatraPlannerModal = React.lazy(() => import('./YatraPlannerModal').then(m => ({ default: m.YatraPlannerModal })));
const PostCreationModal = React.lazy(() => import('./PostCreationModal').then(m => ({ default: m.PostCreationModal })));
const PanditRegistrationModal = React.lazy(() => import('./PanditRegistrationModal').then(m => ({ default: m.PanditRegistrationModal })));
const TaskModal = React.lazy(() => import('./ReminderModal').then(m => ({ default: m.TaskModal })));
const CategoryModal = React.lazy(() => import('./CategoryModal').then(m => ({ default: m.CategoryModal })));
const AIShopper = React.lazy(() => import('./AIShopper').then(m => ({ default: m.AIShopper })));
const SatvikTraceModal = React.lazy(() => import('./SatvikTraceModal').then(m => ({ default: m.SatvikTraceModal })));
const PanchangModal = React.lazy(() => import('./PanchangModal').then(m => ({ default: m.PanchangModal })));
const CommandPaletteModal = React.lazy(() => import('./CommandPaletteModal').then(m => ({ default: m.CommandPaletteModal })));

interface ModalRendererProps {
  t: I18nContent;
  language: Language;
  categories: Category[];
  onDarshanBooking: (details: DarshanBookingDetails) => Promise<void>;
  onPoojaBooking: (details: PoojaBookingDetails) => Promise<void>;
  onYatraBooking: (details: YatraBookingDetails) => Promise<void>;
  onYatraQuoteRequest: (details: YatraQuoteRequest) => Promise<void>;
  onPanditBooking: (details: { date: Date; timeSlot: string }) => Promise<void>;
  onDonation: (amount: number, purpose: DonationOption) => Promise<void>;
  onTempleSubmission: (data: TempleSubmissionData) => Promise<void>;
  onUpdatePoojaAssociations: (templeId: number, selectedPoojaIds: number[]) => Promise<void>;
  onCompleteMeditation: () => Promise<void>;
  onSetTask: (taskData: Omit<Task, 'id'>) => Promise<void>;
  onAddCategory: (category: Omit<Category, 'id'>) => void;
  onUpdateCategory: (category: Category) => void;
}

export const ModalRenderer = ({
  t,
  language,
  categories,
  onDarshanBooking,
  onPoojaBooking,
  onYatraBooking,
  onYatraQuoteRequest,
  onPanditBooking,
  onDonation,
  onTempleSubmission,
  onUpdatePoojaAssociations,
  onCompleteMeditation,
  onSetTask,
  onAddCategory,
  onUpdateCategory,
}: ModalRendererProps) => {
  const { modalType, modalProps, openModal, closeModal } = useModal();

  return (
    <Suspense fallback={null}>
      {modalType === 'login' && <LoginModal onClose={closeModal} t={t} />}
      {modalType === 'uploadTemple' && <UploadTempleModal {...modalProps} onClose={closeModal} onSubmit={modalProps.onSubmit || onTempleSubmission} />}
      {modalType === 'changeTempleImage' && modalProps.temple && <ChangeTempleImageModal temple={modalProps.temple} onClose={closeModal} onSuccess={modalProps.onSuccess} />}
      {modalType === 'changePoojaImage' && modalProps.pooja && <ChangeTempleImageModal pooja={modalProps.pooja} itemType="pooja" onClose={closeModal} onSuccess={modalProps.onSuccess} />}
      {modalType === 'changeYatraImage' && modalProps.yatra && <ChangeTempleImageModal yatra={modalProps.yatra} itemType="yatra" onClose={closeModal} onSuccess={modalProps.onSuccess} />}
      {modalType === 'yatraDetail' && modalProps.yatra && <YatraDetailModal yatra={modalProps.yatra} t={t} onClose={closeModal} onBook={() => openModal('yatraBooking', { yatra: modalProps.yatra })} />}
      {modalType === 'liveDarshan' && <LiveDarshanModal onClose={closeModal} />}
      {modalType === 'vrDarshan' && <VRDarshanModal onClose={closeModal} />}
      {modalType === 'darshanBooking' && modalProps.temple && <DarshanBookingModal temple={modalProps.temple} t={t} onClose={closeModal} onConfirm={onDarshanBooking} />}
      {modalType === 'poojaBooking' && modalProps.pooja && <PoojaBookingModal pooja={modalProps.pooja} temple={modalProps.temple} t={t} onClose={closeModal} onConfirm={onPoojaBooking} />}
      {modalType === 'yatraBooking' && modalProps.yatra && <YatraBookingModal yatra={modalProps.yatra} t={t} onClose={closeModal} onConfirm={onYatraBooking} />}
      {modalType === 'panditBooking' && modalProps.pandit && modalProps.event && <PanditBookingModal pandit={modalProps.pandit} event={modalProps.event} t={t} onClose={closeModal} onConfirm={onPanditBooking} />}
      {modalType === 'donation' && <DonationModal temple={modalProps.temple} t={t} onClose={closeModal} onConfirm={onDonation} />}
      {modalType === 'crowdAlert' && modalProps.originalTemple && modalProps.alternativeTemple && <CrowdAlertModal {...modalProps} t={t} isOpen={modalType === 'crowdAlert'} onClose={closeModal} />}
      {modalType === 'panditAdmin' && <PanditModal {...modalProps} t={t} onClose={closeModal} />}
      {modalType === 'bookAdmin' && <BookModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'eventAdmin' && <EventModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'festivalAdmin' && <FestivalModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'poojaAdmin' && <PoojaModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'yatraAdmin' && <YatraModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'userAdmin' && modalProps.initialData && <UserModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'confirmation' && modalProps.onConfirm && <ConfirmationModal {...modalProps} isOpen={modalType === 'confirmation'} onClose={closeModal} />}
      {modalType === 'imageDetail' && modalProps.imageUrl && <ImageDetailModal imageUrl={modalProps.imageUrl} altText={modalProps.altText || 'Image'} onClose={closeModal} />}
      {modalType === 'manageTemplePoojas' && modalProps.temple && <ManageTemplePoojasModal temple={modalProps.temple} t={t} onClose={closeModal} onConfirm={onUpdatePoojaAssociations} />}
      {modalType === 'meditation' && <MeditationModal t={t} onClose={closeModal} onComplete={onCompleteMeditation} />}
      {modalType === 'bookingConfirmation' && modalProps.details && <BookingConfirmationModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'aiGuruChat' && <AIGuruModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'yatraQuote' && modalProps.details && <YatraQuoteModal {...modalProps} onClose={closeModal} onSubmit={onYatraQuoteRequest} t={t} />}
      {modalType === 'userProfile' && modalProps.user && <UserProfileModal user={modalProps.user} onClose={closeModal} t={t} />}
      {modalType === 'yatraPlan' && modalProps.plan && <YatraPlannerModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'postCreation' && <PostCreationModal {...modalProps} onClose={closeModal} t={t} />}
      {modalType === 'panditRegistration' && <PanditRegistrationModal onClose={closeModal} t={t} />}
      {modalType === 'task' && modalProps.item && <TaskModal {...modalProps} categories={categories} onClose={closeModal} onConfirm={onSetTask} />}
      {modalType === 'category' && <CategoryModal {...modalProps} onClose={closeModal} onSubmit={'id' in (modalProps.initialData || {}) ? onUpdateCategory : onAddCategory} />}
      {modalType === 'aiShopper' && <AIShopper onClose={closeModal} />}
      {modalType === 'satvikTrace' && <SatvikTraceModal onClose={closeModal} />}
      {modalType === 'ecoInnovation' && <EcoInnovationModal onClose={closeModal} t={t} />}
      {modalType === 'panchang' && <PanchangModal language={language} onClose={closeModal} t={t} />}
      {modalType === 'commandPalette' && <CommandPaletteModal onClose={closeModal} language={language} />}
    </Suspense>
  );
};
