// =============================================================================
// PropertiesApp — the Poe Properties workspace, mounted by BOTH apps
// =============================================================================
// Darrell, 2026-08-26: "keep that as another Module/s so we can use the PoeTech
// App or the Poe Properties App for management ... 1099 workers and tenants and
// their families will use the Poe Properties App ... Both Apps should be able to
// work together or separate ... keeping both with latest Synced data."
//
// So this is ONE component with no door-specific branch: the PoeTech shell mounts
// it at ?view=properties, and the Poe Properties door mounts it at /properties/app/.
// Same module, same tables, same RLS — the two faces cannot drift because there is
// nothing to drift FROM.
//
// WHAT RENDERS IS DERIVED FROM WHAT THE PERSON REALLY HOLDS (DR-0061/DR-0076):
// the face comes from their claimed role + their actual capability grants; a tab
// they were not granted renders LOCKED with the reason, never silently missing;
// an empty spine says it is empty rather than showing a painted example.
// =============================================================================
import RingMyPhone from './RingMyPhone.jsx'; import AcademyLink from './AcademyLink.jsx';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { recordView } from '../../lib/usage-events.js';
import {
  resolveFace, buildHistory, newestFirst, forThisTenancy, tenancyHasTenant, buildJobDoc, buildTenancyNote, changeSummary,
  unseenByThisFace, unreadNote,
  DOC_FOLLOWUPS, FOLLOWUP_LABELS, ROLE_CEILING,
  canPostToBooks, rentRecordToBookEntry, unpostedRent, alreadyInBooks, coLivingTag } from './model.js';
import {
  claimPropertyAccess, loadMyDoors, loadMyGrants, loadMyHousehold, loadDoorRecord,
  fileWorkOrder, setWorkOrderStatus, assignWorkOrder, postMessage, postNote,
  postJobDoc, recordRent, confirmRent, markRentPosted, loadUnpostedRent, inviteToProperties, createTenancy, loadInvites, loadRecordEvents,
  revokeInvite, loadDoorMoney, doorOfMyTenancy,
} from './cloud.js';
import { moneyByDoor, moneyLine } from './door-money.js';
import { DoorMoneyCard, RecordPayment } from './DoorMoney.jsx';
import { StayDesk } from './Booking.jsx';
import { peopleOnDoor, namesByUserId } from './people.js'; import PeopleTabWithAccounts from './PeopleTabWithAccounts.jsx'; import PeopleTab from './PeopleTab.jsx'; import { giveAccessBack, setPropertyRole } from './people-cloud.js';
import { MAINTENANCE_TRANSITIONS, PRIORITY, buildMaintenanceRequest } from '../../lib/tenant-portal.js';
import { smsHref, telHref } from '../../lib/dispatch.js';
import { workerRoster, someoneElse, dispatchText, dispatchRecord, myJobs, dispatchable } from './dispatch-roster.js';
import { formatPhone } from '../../lib/member-contact.js';
import { DoorCamerasTab, TenantCamerasTab } from './DoorCameras.jsx';
import DoorPictures from './DoorPictures.jsx';
import AccessMatrix from './AccessMatrix.jsx'; import MessageWords from '../../components/MessageWords.jsx';
import { pickPreviewDoor, previewScope, previewDoorData, previewSeesPhoto } from './preview.js';
import { setDoorCameraGrant } from './door-cameras.js';
import { stageFromRecord, confirmDraft, tenancyRowFromDraft, vacantUnitRow } from './staging.js';
import DocumentsDesk from './DocumentsDesk.jsx'; import MyInformation from './MyInformation.jsx'; import HowToReachMe from './HowToReachMe.jsx'; import EverythingISent from './EverythingISent.jsx';
import ApplicationsTab from './ApplicationsTab.jsx'; import PlacePeople from './PlacePeople.jsx'; import RentalsWaiting from '../../components/RentalsWaiting.jsx'; import TenantForms from './TenantForms.jsx';
import { TimelineTab, RoomsTab, DoorsBoard, GalleryTab, FilesTab, FULL_MAX_WIDTH, FULL_QUALITY } from './DoorTabs.jsx';
import { SystemsTab } from './SystemsTab.jsx';
import { EnergyTab } from './EnergyTab.jsx';
import DevelopmentTab from './DevelopmentTab.jsx';
import { GuestLinkCard } from './GuestReport.jsx';
import { PayRent, PayeeCard } from './RentPay.jsx';
import { PapersPanel } from './DocSigning.jsx';
import { StayWallDesk, StayWallMine, LifeWall } from './StayWall.jsx';
import { compressImageFile, isLikelyImageFile } from '../../lib/image.js';
import { PROOF_OPTIONS, proofNotice, proofState } from './proof.js';
import { loadJobVideo, setWorkOrderProof } from './cloud.js';
import { loadMyLandlordSeat, addRental } from './cloud.js';
import { seatIsOwner } from './own-space.js';
import { isReviewerStranger, reviewerLensLine } from '../../lib/reviewer-lens.js';
import { rentLine } from './rent-pay.js';
import { ReadinessTab } from './ReadinessTab.jsx';
import { readinessBoardSlug } from './readiness.js';
import { toTimelineEvents } from './systems.js';
import { archiveOf } from './apartment.js';
import { arrangePhotos } from './picture-order-cloud.js';
import EveryProperty from './EveryProperty.jsx';
import BringRecords from './BringRecords.jsx';
import ManagerHomes, { ClosedHomes } from './ManagerHomes.jsx'; import { DeleteTenant } from './OwnerDeletes.jsx'; import { openHome } from './manager-homes-cloud.js';
import { runReminders } from './every-property-cloud.js'; import { keepWhoLivesHere } from './keep-who-lives-here.js';
import { homeName, isOwnHome, offerRefusal } from './homes.js';
import { moveDoor, showFirst, doorPickerOptions } from './showcase.js';
import { VacancyCard } from './Storefront.jsx';
import { vacancyUnits } from './vacancy-unit.js';
import LiveCalendar from '../../components/calendar/LiveCalendar.jsx';
import { notChurch, onlyHomes } from '../../lib/live-calendar.js';
import {
  loadRooms, addRoom, patchRoom, loadDoorPhotos, loadDoorPhotoSources, loadSiblingPhotos, loadBuildingPool, placeBuildingPhoto, unplaceBuildingPhoto, loadDoorTenancies,
  loadMyRentals, updateTenancy, updateRental, loadAllPhotos, loadDoorPhotoOrders, saveDoorPhotoOrder, loadDoorAreas, loadDoorArchives,
  loadPhotoImages, loadPhotoThumbs,
  addPhoto, patchPhoto, loadDocuments, addDocument, patchDocument,
  loadPublicVacancies,
  loadSystems, loadSystemEvents, addSystem, patchSystem, addSystemEvent, loadDoorNotes,
} from './cloud.js';
import { announceRentalChange } from '../../lib/rental-write.js';
import { buildRoom } from './rooms.js';
import { tenancyRowForDoor, tenancyForTenantInvite, advertisedPriceFollows } from './staging.js';
import { areaKeyFor, describeAddress, linkToAddress } from './addressing.js';
import { addressNow, useAddress } from './use-address.js';
import supabase from '../../lib/supabase.js';
import MyWorkOrders, { showsMyWork } from './MyWorkOrders.jsx'; import JobFacts from './JobFacts.jsx'; import JobCrew from './JobCrew.jsx'; import { MyPayYear } from './WorkerYear.jsx'; import { MyWorkInfo } from './WorkerInfo.jsx'; import WhoLivesHere from './WhoLivesHere.jsx'; import { PaymentRecord } from './OnlineRent.jsx'; import { loadUnpostedPay, markPayPosted, payAlreadyInBooks, payToBookEntry } from './job-crew.js'; import TellTheTenant, { LastTold } from './TellTheTenant.jsx'; import { addToJob, crewText, partOf } from './job-crew.js';
import { loadMyAssignedWork, openAssigned, jobDoorId } from '../../lib/assigned-work.js';
import PortfolioTab from './PortfolioTab.jsx';
import WhoFixedWhat from './WhoFixedWhat.jsx';
import TeamActivity from './TeamActivity.jsx'; import MyHomeAsk from './MyHomeAsk.jsx'; import YourApplications from './YourApplications.jsx'; import { PeopleWhoWrote } from './WhoIsIn.jsx'; import HowWeTalk, { MarkMessage, ReadItOnceMore, useMyMarks } from './HowWeTalk.jsx';
import { isRentedDoor } from '../../lib/door-occupancy.js';
import { boundedRead, deadlineIn, READ_TIMEOUT_MS, OPTIONAL_TIMEOUT_MS as CLAIM_TIMEOUT_MS } from '../../lib/bounded-read.js';
import { LAUNCH_PLAN, OPPORTUNITIES, CONSTRAINTS } from './config.js';
import { placeDoorsOnTheMap } from './place-on-map.js';
import { holdTheRecords } from './hold-the-record.js';
import { doorKey, earlierOnDoor, recordOnDoor, failedRecord, workKey } from './door-scope.js';
import { PROPERTY_CHANNELS } from '../../lib/nas-photos.js';
import DoorMapButton, { doorMapGroup } from '../../components/shell/DoorMapButton.jsx';
import { newestFirst as latestFirst } from '../../lib/newest-first.js';

const ACCENT = '#2F5D50';
// The books sweep (DR-1211) posts at most this many rent records a pass.
const POST_SWEEP_MAX = 60;

// THE TWO WAYS A TILE GETS ITS BYTES (DR-0955). Both by id, both bounded, both
// only when something is actually on screen asking. The list carries neither.
// Named once here rather than written out at each of the four surfaces that
// pass them down, so the two roads cannot drift apart.
const oneImage = async (id) => { const r = await loadPhotoImages([id]); return r.ok ? r.images[id] || null : null; };
const oneThumb = async (id) => { const r = await loadPhotoThumbs([id]); return r.ok ? r.thumbs[id] || null : null; };

/**
 * The tabs whose content belongs to ONE property. Everything here reads the
 * selected door, so every one of them owes the reader its name.
 */
const DOOR_SCOPED = new Set([
  'timeline', 'rooms', 'gallery', 'files', 'systems', 'documents', 'door', 'history', 'rent', 'thread', 'stays',
  'readiness', 'pictures',
  // The work is an option of the door (DR-0837): the board, the dispatch, the
  // worker's jobs and the documentation all read ONE door's requests, so they
  // carry the door's header and its open-work count like every other tab here.
  'work', 'board', 'jobs', 'document', 'dispatch',
  'cameras',
  // The Life wall reads one door's shared pictures (DR-1010).
  'wall',
]);

/**
 * The property you are in, with its details and what each tab actually holds
 * for it. Darrell, 2026-08-28: "I want to see the details of that property
 * after the initial selection... the other tabs should populate information
 * about the property I selected... make sense?"
 *
 * It made sense, and both halves were real. The tabs DID read the selected
 * door — they simply never said which, and never showed that they had anything.
 * So this is not decoration: the counts are read from the SAME doorData the
 * tabs render, so a number here that disagrees with the tab beneath it is
 * impossible. A door with three rooms and no pictures says exactly that, and
 * tapping the count is how you get there.
 *
 * Deliberately in ONE place above every door-scoped tab rather than a heading
 * inside each: in the same spot every time, it becomes something you stop
 * having to look for.
 */
function DoorContext({ rental, tenancy, data = {}, open = [], onChange, onGo, tabs = [], activeTab, canPick = true, money = null }) {
  const label = homeName(rental) || tenancy?.property_label || null;
  const where = rental
    ? [rental.address, rental.unit, rental.city, rental.state].filter(Boolean).join(', ')
    : [tenancy?.property_label, tenancy?.unit_label].filter(Boolean).join(' \u00b7 ');

  if (!label) {
    return (
      <div className="border-l-2 border-[#B8860B] bg-white px-3 py-2 mb-3">
        <p className="text-[0.8125rem] text-[#1A1815] leading-relaxed">
          <strong>No property selected.</strong> What is below is not empty — it is not pointed at
          anything yet.
          {canPick && ' Choose a door and this page fills in.'}
        </p>
        {canPick && (
          <button
            type="button"
            onClick={onChange}
            className="mt-1 text-[0.625rem] uppercase tracking-wider underline text-[#2F5D50] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
          >Pick a property</button>
        )}
      </div>
    );
  }

  const live = (data.rooms || []).filter((r) => !r.archived_at);
  const shots = (data.photos || []).filter((p) => !p.archived_at);
  const papers = (data.documents || []).filter((d) => !d.archived_at);
  const kit = (data.systems || []).filter((x) => !x.archived_at);
  const active = (data.tenancies || []).find((t) => t.status === 'active') || tenancy || null;

  // Counted from the rows the tabs themselves render, never stored beside them.
  const workTab = tabs.find((t) => ['board', 'work', 'jobs'].includes(t.id));
  const counts = [
    ...(workTab ? [{ id: workTab.id, n: (open || []).length, one: 'open work order', many: 'open work orders' }] : []),
    { id: 'rooms', n: live.length, one: 'room', many: 'rooms' },
    { id: 'gallery', n: shots.length, one: 'picture', many: 'pictures' },
    { id: 'files', n: papers.length, one: 'file', many: 'files' },
    { id: 'systems', n: kit.length, one: 'system', many: 'systems' },
  ].filter((c) => tabs.some((t) => t.id === c.id && !t.locked));

  // The door's own figure before the frozen advertised copy — see DoorTabs for
  // the measurement. The header said $750 while the form held 1000.
  const rent = Number(active?.monthly_rent) || Number(rental?.monthly_rent) || Number(rental?.listed_rent) || 0;
  // A CO-LIVING DOOR SAYS SO (DR-0968). Derived from rentable_level and from
  // whether the door actually has a sibling at its apartment number -- never
  // a checkbox, because "make sure this happens each time we co-live a place"
  // is not answered by something somebody has to remember to tick.
  // `data.sharedDoors` is already here from DR-0963 -- the other doors found
  // at this apartment number. No new prop, and no new read.
  const coLiving = coLivingTag(rental, (data.sharedDoors || []).length);
  const facts = [
    coLiving,
    rental?.property_type ? String(rental.property_type).replace(/-/g, ' ') : null,
    // A 'pending' record with nobody named is the unit's own record, made so
    // work and messages can be kept before anyone moves in (DR-0870). It is
    // not a rental: saying "Rented" there told Darrell Apt 2 was taken
    // (2026-10-10 screenshot) when nobody lives in it.
    active && active.status === 'pending' && !active.tenant_name && !active.tenant_user_id && !isRentedDoor(rental, active)
      ? 'Empty \u2014 nobody living here yet'
      : active && active.status === 'pending' && active.tenant_name ? `Moving in \u2014 ${active.tenant_name}`
        : active ? `Rented \u2014 ${active.tenant_name || 'household not named'}` : (rental ? (isRentedDoor(rental) ? `Rented \u2014 ${rental.tenant_name || 'tenant not written down yet'}` : 'No tenancy on this door') : null),
    rent > 0 ? `$${rent.toFixed(0)}/mo` : 'no rent on record',
    // What this asset has accumulated, tenant or no tenant (DR-0903). The
    // family's face only; unknown says so, never $0.
    money ? moneyLine(money) : null,
  ].filter(Boolean);

  return (
    <div className="border-l-2 bg-white px-3 py-2 mb-3" style={{ borderColor: ACCENT }}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="min-w-0">
          <span className="text-[0.5625rem] uppercase tracking-[0.2em] text-[#6B665E] block">You are in</span>
          <span className="text-[0.9375rem] text-[#1A1815]">{label}</span>
          {where && where !== label && (
            <span className="text-[0.75rem] text-[#5A5751] block leading-snug">{where}</span>
          )}
        </span>
        {canPick && (
          <button
            type="button"
            onClick={onChange}
            className="text-[0.625rem] uppercase tracking-wider underline shrink-0 text-[#2F5D50] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
          >Change property</button>
        )}
      </div>

      <div className="text-[0.75rem] text-[#5A5751] mt-1">{facts.join(' \u00b7 ')}</div>

      {counts.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {counts.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onGo?.(c.id)}
              className={`text-[0.6875rem] px-2 py-1 border ${
                activeTab === c.id ? 'bg-[#2F5D50] text-white border-[#2F5D50]'
                  : 'bg-white text-[#1A1815] border-[#E8E4DC] hover:border-[#1A1815]'}`}
            >
              {/* Zero is said out loud. "no pictures" is a fact about this
                  property; a hidden chip reads as a broken tab. */}
              {c.n === 0 ? `no ${c.many}` : `${c.n} ${c.n === 1 ? c.one : c.many}`}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const serif = { fontFamily: '"Fraunces", serif' };

const Btn = ({ children, onClick, tone = 'ghost', disabled, ...rest }) => (
  <button
    type="button" onClick={onClick} disabled={disabled}
    className={`text-[0.625rem] uppercase tracking-wider px-3 py-2 min-h-[36px] border focus:outline focus:outline-2 focus:outline-[#2F5D50] disabled:opacity-40 ${
      tone === 'primary' ? 'bg-[#2F5D50] text-white border-[#2F5D50] hover:bg-[#1A1815] hover:border-[#1A1815]'
        : 'bg-white text-[#1A1815] border-[#E8E4DC] hover:border-[#1A1815]'}`}
    {...rest}
  >{children}</button>
);

const Card = ({ title, children, right }) => (
  <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3">
    {(title || right) && (
      <div className="flex items-baseline justify-between gap-3 mb-2">
        {title && <h3 className="text-[0.625rem] uppercase tracking-[0.25em] font-semibold text-[#2F5D50]">{title}</h3>}
        {right}
      </div>
    )}
    {children}
  </section>
);

const Empty = ({ children }) => (
  <p className="text-xs text-[#5A5751]" style={serif}>{children}</p>
);

const when = (iso, undated) => {
  if (undated || !iso) return 'undated';
  try { return new Date(iso).toLocaleString(); } catch { return iso; }
};

const KIND_LABEL = {
  'work-order': 'Work order', 'work-order-closed': 'Closed', message: 'Message',
  note: 'Note', 'job-doc': 'Job documentation', rent: 'Payment', notice: 'Notice',
  'property-note': 'Landlord note', change: 'Change',
};

/**
 * @param {object}   props
 * @param {'door'|'poetech'} props.surface  which app mounted us (labels only)
 * @param {object=}  props.books            { postEntry(entry) } — present ONLY in
 *                   the PoeTech shell, where the family's books actually live.
 *                   Absent in the Poe Properties door: the money river runs
 *                   books-side by design (0150's posting trigger enforces it).
 */
// THE OWNER SEES WHAT HIS PEOPLE SEE (Darrell, 2026-10-21: "I want the
// landlords to get the same or almost the same experience as tenants...
// Because then they will already know their tenants experience before they
// send them into the Poe Properties App"). `viewAs` renders this workspace with
// that role's face and tabs (PREVIEW_ROLES) over the doors the owner already
// reads. Only the FACE changes: anything sent from a preview is still recorded
// as the person really signed in (realRole), never as the tenant.
export const PREVIEW_ROLES = Object.freeze(['tenant', 'household', 'field_worker', 'manager']);
export default function PropertiesApp({ surface = 'poetech', books = null, records = [], renderCameras = null, onFeedback = null, viewAs = null, addEvent = null, stranger = null }) {
  // THE LENS HAS TWO MODES (DR-1240). 'self' changes nothing here: the steward
  // reviewing as himself with privileges hidden still reads his own seat and
  // doors through RLS as him, and the banner says so. 'stranger' — "as a new
  // user" — is this flag: the module never reads the signed-in person's own
  // seat, doors, grants, household, properties, invites or pictures, and
  // boots as a person with no invite. The shell hands it in; a mount that
  // does not (the Poe Properties App) asks the one flag read itself.
  const lens = stranger == null ? isReviewerStranger() : !!stranger;
  const [loading, setLoading] = useState(true);
  const [rawDoors, setDoors] = useState([]);
  const [rawGrants, setGrants] = useState([]);
  const [rawHousehold, setHousehold] = useState([]);
  const [claim, setClaim] = useState(null);
  // THE PAGE THE LINK ASKED FOR (DR-0901). A deep link lands here: the tab and
  // the door come out of the URL on the first render rather than being
  // defaulted and then corrected, so a person following a link never sees the
  // landing tab flash past on the way to the page they were sent to.
  const opened = useRef(addressNow()).current;
  const [activeId, setActiveId] = useState(opened.door || '');
  const [rawRecord, setRecord] = useState({ requests: [], messages: [], notes: [], docs: [], rent: [], notices: [] });
  const [tab, setTabOnly] = useState(opened.tab || '');
  // EVERY PROPERTY (DR-2310): the first choice in the property list. It belongs to
  // no one home, so choosing a home or a tab leaves it.
  const [every, setEvery] = useState(false);
  const setTab = useCallback((t) => { setEvery(false); setTabOnly(t); }, []);
  // A RELOAD IS A NUMBER, NOT A BUSY FLAG (DR-0934 finding). Until 2026-10-10
  // refresh() wrote a timestamp into `busy`, nothing ever cleared it, and five
  // tabs read Boolean(busy): after the first save that refreshed (a payment, a
  // work-order move, an edit), every Edit, arrange and listing button on the
  // board stayed greyed out until the page was reloaded. The end-to-end
  // journeys found it; the-door-keeps-its-money pins it.
  const [reloadKey, setReloadKey] = useState(0);
  // The 1099 workers invited to this instance (the landlord reads them all; a
  // worker reads their own), and who is signed in, so a worker's jobs are
  // THEIRS and a dispatch is assigned to a real user id (DR-0837).
  const [invites, setInvites] = useState([]);
  const [me, setMe] = useState(null);
  const [assigned, setAssigned] = useState({ state: 'loading', jobs: [] }); // the jobs sent to me, on every door (DR-1594)
  // Drafts the caller read from the family's own records (Drive/Gmail). The
  // module never fetches them itself — the shell hands them in, so this surface
  // has no opinion about WHERE a record lives, only about not asserting it.
  const [staged, setStaged] = useState(() => records.map((r) => stageFromRecord(r)).filter(Boolean));
  const [rawRentals, setRentals] = useState([]);
  // THE LANDLORD SEAT (DR-1007, 0207's resolver): the space the doors live
  // in, and the proof of the owner's face before the first door exists.
  const [seat, setSeat] = useState(null);
  // Every photo this person may see, for the board's cover thumbnails. RLS
  // scopes it, so a tenant's copy holds only their own tenancy's pictures.
  const [rawDoorPhotos, setDoorPhotos] = useState([]);
  // Each door's own order of the apartment pictures it borrows (DR-0984).
  const [rawPhotoOrders, setPhotoOrders] = useState({});
  // The public listings anyone can see with no account (column-safe: no tenant
  // names, no mortgage — cloud.js). Shown when this person holds neither a
  // tenancy nor an owned door, so the front door is never a blank space.
  const [vacancies, setVacancies] = useState([]);
  // Each door's picture archive on the NAS and when its address was held (0284, DR-0999).
  const [archives, setArchives] = useState({ channels: {}, heldAt: {} });
  const [notice, setNotice] = useState('');
  // Did the spine reads actually come back? An empty portfolio and an unreachable
  // one look IDENTICAL in the rows ([] either way) and must never look identical
  // on the page — see the render gate below (DR-0076).
  const [unreached, setUnreached] = useState(false);
  // Which reads failed and what each one said, so the card can name the cause
  // instead of guessing at it.
  const [unreachedWhy, setUnreachedWhy] = useState([]);

  // THE PREVIEW IS ONE DOOR, THROUGH THAT PERSON'S WALL (DR-1199). `viewAs`
  // renders a role's face over the owner's doors; until 2026-10-21 only the
  // face changed and the data stayed the owner's — every door, every picture.
  // Now the preview stands on ONE door (chosen in the bar, else the first
  // door somebody lives on) and the lists below are cut to what that role
  // would read there, by the database's own rules (preview.js). The raw
  // state above is what the OWNER read, and is what realRole and every
  // write still use: anything sent from a preview is recorded as the owner.
  const previewing = Boolean(viewAs && PREVIEW_ROLES.includes(viewAs));
  const [previewDoor, setPreviewDoor] = useState('');
  const preview = useMemo(() => {
    if (!previewing) return null;
    const rental = pickPreviewDoor(viewAs, previewDoor, rawRentals, rawDoors);
    return previewScope(viewAs, rental, { doors: rawDoors, rentals: rawRentals, household: rawHousehold, photos: rawDoorPhotos, photoOrders: rawPhotoOrders });
  }, [previewing, viewAs, previewDoor, rawRentals, rawDoors, rawHousehold, rawDoorPhotos, rawPhotoOrders]);
  const doors = preview ? preview.doors : rawDoors;
  const rentals = preview ? preview.rentals : rawRentals;
  // (The household list is only read by realRole, which reads the raw one; the
  //  preview's household membership is carried by preview.household for tests.)
  const grants = rawGrants; // the preview's ceiling is applied where the face resolves (ROLE_CEILING)
  const doorPhotos = preview ? preview.photos : rawDoorPhotos;
  const photoOrders = preview ? preview.photoOrders : rawPhotoOrders;
  const previewActive = preview ? preview.activeId : null;
  useEffect(() => { if (previewActive != null) setActiveId(previewActive); }, [previewActive]);

  // 1. Claim any waiting invitation, THEN read. Claiming is idempotent, so this
  //    is safe on every open and is what turns "invited" into "recognized".
  //
  //    EVERY await here is BOUNDED (boundedRead). Unbounded, a single frozen
  //    poetech.us tab holding supabase-js's cross-tab auth lock left this
  //    function suspended forever with setLoading(false) unreachable, and the
  //    tab sat on "Opening your properties..." until it was closed — nothing
  //    rendered to tap, so nothing in the app could recover it (2026-09-01).
  // A RELOAD NEVER BLANKS THE PAGE (DR-1199). Only the FIRST boot shows
  // "Opening your properties…". Every later boot — after a save, after the
  // background placement finishes (DR-0998), after a picture is filed —
  // refreshes the lists IN PLACE. It used to set loading every time, which
  // unmounted the whole page for a beat: the door-journeys leg caught a
  // half-typed payment wiped that way on 2026-10-21 (the amount gone, the
  // rest kept), and a person typing into any form here would lose it the
  // same way whenever the board reloaded behind them. "Try again" on the
  // could-not-be-reached card still shows it, because there the person asked.
  const booted = useRef(false);
  const boot = useCallback(async (opts) => {
    if (!booted.current || (opts && opts.show === true)) setLoading(true);
    // EACH STAGE GETS ITS OWN CEILING. The first version spent ONE 6s budget
    // across all three stages, to avoid stacking 3 x 6s. That traded a slow
    // freeze for something worse: STARVATION. claimPropertyAccess() runs first
    // and drank from the same budget, so when it stalled ~5s on supabase-js's
    // auth-lock acquire (lockAcquireTimeout is 5000ms in 2.106), the four spine
    // reads inherited ~1s and reported 'not-reached' — reads that would have
    // answered fine given room. Four identical 'not-reached' lines is that
    // signature exactly, and it is what Darrell's card showed on 2026-09-01
    // while site-health measured poetech.us/sb/auth/v1/health at 200 from the
    // public internet in the same window. A bound must not become the thing
    // that fails the read.
    //
    // The claim gets a SHORT ceiling of its own: it is an optional courtesy
    // (turning "invited" into "recognized") and must never spend the reads'
    // time. The reads then start from a full, untouched deadline.
    if (lens) {
      // A STRANGER UNDER THE LENS (DR-1240): no claim, no seat, no doors, no
      // grants, no household, no rentals, no invites, no pictures. Only what
      // a person with no invite is shown — the public vacancies — and who is
      // signed in (the lens keeps the reviewer signed in as themselves).
      setClaim(null); setSeat(null); setDoors([]); setGrants([]); setHousehold([]); setRentals([]);
      setPhotoOrders({}); setArchives({ channels: {}, heldAt: {} }); setInvites([]); setDoorPhotos([]);
      const open = deadlineIn();
      const [vac, sess] = await Promise.all([
        boundedRead(loadPublicVacancies(), open()),
        boundedRead(Promise.resolve().then(() => supabase.auth.getSession()).then((r) => (r && r.data && r.data.session) || null).catch(() => null), open(), null),
      ]);
      setVacancies(vac.ok ? vac.vacancies : []);
      setMe(sess && sess.user ? sess.user.id : null);
      setUnreachedWhy([]); setUnreached(false); setLoading(false); booted.current = true;
      return;
    }
    const claimed = await boundedRead(claimPropertyAccess(), CLAIM_TIMEOUT_MS);
    setClaim(claimed);
    const spine = deadlineIn();
    const [d, g, h, r, st] = await Promise.all([
      boundedRead(loadMyDoors(), spine()), boundedRead(loadMyGrants(), spine()),
      boundedRead(loadMyHousehold(), spine()), boundedRead(loadMyRentals(), spine()),
      // The seat rides beside the four; it is not one of them: a landlord
      // with no seat is the ordinary family case, never an unreached read.
      boundedRead(loadMyLandlordSeat(), spine(), { ok: false }),
    ]);
    setSeat(st.ok ? st.seat : null);
    setDoors(d.ok ? d.doors : []);
    setGrants(g.ok ? g.grants : []);
    setHousehold(h.ok ? h.memberships : []);
    // The doors he OWNS, which outlive any tenancy on them. Reading a rentals
    // row is itself proof of instance membership (rentals_select USING
    // user_in_instance) — so this is also what tells us he is the landlord.
    setRentals(r.ok ? r.rentals : []);
    // Its own deadline too, for the same reason: the cover thumbnails and the
    // public listings must not be starved by whatever the spine reads cost.
    const extras = deadlineIn();
    const [ph, vac, inv, sess, po, ar] = await Promise.all([
      boundedRead(loadAllPhotos(), extras()), boundedRead(loadPublicVacancies(), extras()),
      boundedRead(loadInvites(), extras(), { ok: false }),
      boundedRead(Promise.resolve().then(() => supabase.auth.getSession()).then((r) => (r && r.data && r.data.session) || null).catch(() => null), extras(), null),
      boundedRead(loadDoorPhotoOrders(), extras(), { ok: false }),
      boundedRead(loadDoorArchives(), extras(), { ok: false }),
    ]);
    setPhotoOrders(po && po.ok ? po.orders : {});
    setArchives(ar && ar.ok ? { channels: ar.channels, heldAt: ar.heldAt } : { channels: {}, heldAt: {} });
    if (inv && inv.ok) setInvites(inv.invites); else if (!booted.current) setInvites([]); // a slow read never empties a list already shown
    setMe(sess && sess.user ? sess.user.id : null);
    // NO PICTURE IS FETCHED AT BOOT — NOT ONE (DR-0955). The list is metadata
    // now, and every cover tile asks for its own thumbnail when it comes into
    // view. There used to be a second bounded read here, hydrating the covers,
    // which on its own cost 2.5 s of boot before the board could draw and
    // returned nothing useful once thumb_path left the list.
    //
    // Choosing which picture is a door's cover was always a decision about
    // metadata — kind, sort_order, taken_at — and never needed a single byte,
    // so DoorsBoard makes it itself from this list (pickCovers, memoised on
    // the photos it is given). Nothing is left for this function to prepare.
    setDoorPhotos(ph.ok ? ph.photos : []);
    setVacancies(vac.ok ? vac.vacancies : []);
    // WHAT the database actually said, kept and shown. The first version of
    // this card guessed a cause in its copy ("close your other tabs — a frozen
    // tab holds the sign-in lock"). The guess was wrong, and because it read as
    // confident advice it sent Darrell chasing tabs for 90 minutes while the
    // real answer — 28 migrations, 0150-0161 among them, never replayed to the
    // sovereign database, so rental_tenancies does not exist and rentals has no
    // showcase_order column — was sitting in the error the read already
    // returned and this surface threw away. A surface that invents a cause is
    // worse than one that admits it does not know: show the reason, name the
    // read, and let it be diagnosable (DR-0076 §8, provenance).
    const failures = [
      ['doors', d], ['grants', g], ['household', h], ['properties', r],
    ].filter(([, x]) => !x.ok)
     .map(([what, x]) => ({ what, reason: x.reason || 'unknown', detail: x.error || '' }));
    setUnreachedWhy(failures);
    // The four spine reads decide WHICH face renders. `claim` is excluded on
    // purpose: claim_property_access legitimately answers 'not-enabled-yet'
    // before 0150 applies, and that is not a failure to reach anything.
    setUnreached([d, g, h, r].some((x) => !x.ok));
    setLoading(false);
    booted.current = true;

    // A SLOW ROAD IS NOT A DEAD ONE — ONE RETRY, IN THE BACKGROUND (DR-0950).
    //
    // Darrell, 2026-10-11 00:20: "Properties tab in PoeTech App is frozen!!!"
    // His card showed all four spine reads 'not-reached' while site-health
    // measured poetech.us at 200 and the backend at 200 from a runner in the
    // same minute, and a read of the live database counted all 67 of his
    // photographs. Nothing was wrong with the data or the server: his phone
    // could not finish four round trips inside 6s. With Pages Functions dark
    // (#2057) the app is on the absolute Funnel URL, which throttles
    // cross-origin, and he had just pushed forty photographs through it in
    // ten minutes. Minutes later it came back on its own.
    //
    // THE FIRST VERSION OF THIS RETRY WAS WRONG AND A GATE CAUGHT IT. I
    // awaited it inline, which turned a 6-second wait into an 18-second one —
    // and properties-never-hangs exists precisely to stop this surface
    // sitting on "Opening your properties…". A fix that lengthens the freeze
    // is not a fix. So the page still resolves on time and says the honest
    // thing; the retry runs AFTER, and quietly replaces that answer if the
    // road was merely slow. boundedRead never cancels the request — "a late
    // answer is simply ignored" — so this is asking again for something that
    // was probably already on its way.
    //
    // ALL FOUR, which is the whole condition: one or two failing is about
    // DATA or permissions and must be shown honestly, never retried away.
    // Once only, with room, and never on a healthy boot.
    if (!d.ok && !g.ok && !h.ok && !r.ok) {
      const again = deadlineIn(READ_TIMEOUT_MS * 2);
      const [d2, g2, h2, r2] = await Promise.all([
        boundedRead(loadMyDoors(), again()), boundedRead(loadMyGrants(), again()),
        boundedRead(loadMyHousehold(), again()), boundedRead(loadMyRentals(), again()),
      ]);
      if (d2.ok || g2.ok || h2.ok || r2.ok) {
        if (d2.ok) setDoors(d2.doors);
        if (g2.ok) setGrants(g2.grants);
        if (h2.ok) setHousehold(h2.memberships);
        if (r2.ok) setRentals(r2.rentals);
        setUnreachedWhy([
          ['doors', d2], ['grants', g2], ['household', h2], ['properties', r2],
        ].filter(([, x]) => !x.ok)
         .map(([what, x]) => ({ what, reason: x.reason || 'unknown', detail: x.error || '' })));
        setUnreached([d2, g2, h2, r2].some((x) => !x.ok));
      }
    }
  }, [lens]);
  useEffect(() => { boot(); }, [boot]);

  // The TENANCY on the door in hand, or none. A door picked by its rentals id is
  // a door with nobody in it (DoorsBoard passes the tenancy id when one exists),
  // so it has NO tenancy. It used to fall back to doors[0] here, which would have
  // shown, and filed work against, some other door's tenant (DR-0897).
  // A DOOR PICKED BY ITS PROPERTY IS ITS CURRENT RECORD (Darrell, 2026-10-10,
  // after a message sent on Apt 2 "Didn't stay" / "Message Didn't save"). The
  // message DID save — on the unit record the send created ('pending', nobody
  // named; DR-0870). But the Doors board hands back the rentals id for any
  // door without an ACTIVE tenancy, and this resolved that to "no tenancy", so
  // the door came back without its record and its thread read empty. Now a
  // property picked by its rentals id resolves to the tenancy on that door:
  // the active one, else the pending one. Never another door's (the doors[0]
  // fallback stays gone for a property pick).
  const activeDoor = useMemo(() => {
    const byId = doors.find((x) => x.id === activeId);
    if (byId) return byId;
    const picked = activeId ? rentals.find((r) => r.id === activeId) : null;
    if (picked) {
      // A DOOR'S OWN TENANCY IS NOT ANOTHER DOOR'S (DR-0904). Darrell,
      // 2026-10-10: "Messages didn't stay either".
      //
      // This returned null flat. The guarantee it was added for is right — a
      // vacant door must never borrow doors[0]'s tenancy, which once filed a
      // work order against an entirely different property — but it threw away
      // THIS door's own tenancy along with the stranger's.
      //
      // That is where the messages went. A vacant unit has no tenancy until
      // ensureDoor() mints one on the first message; from then on the door DOES
      // have a tenancy, and picking the unit from the board still resolved to
      // null, because the board picks a RENTAL and no tenancy carries a
      // rental's id. tenancyId stayed null, loadDoorRecord skips
      // tenant_messages entirely without one (the table has no rental_id —
      // 0260 added that column to work orders, documentation and notes and to
      // nothing else), and so every message ever sent on that door became
      // unreadable. Written correctly, kept correctly, never looked for.
      //
      // The link was always there and was simply never followed:
      // rental_tenancies.rental_ref is the rentals SLUG (text, measured
      // 2026-08-27 — the same key confusion that once emptied Rooms and
      // Photos). Match on it, and accept the id too, because vacantUnitRow
      // falls back to the id when a rental has no slug.
      // Of this door's own records, the live one first (#2096: an active
      // tenancy, else its own pending unit record), so its saved thread and
      // its tenant come back together.
      const onDoor = doors.filter((d) => d.rental_ref
        && (d.rental_ref === picked.slug || d.rental_ref === picked.id));
      return onDoor.find((d) => d.status === 'active')
        || onDoor.find((d) => d.status === 'pending')
        || onDoor[0] || null;
    }
    return doors[0] || null;
  }, [doors, activeId, rentals]);

  // The DOOR's own records, which outlive any one tenancy.
  //
  // TWO KEYS, AND THEY ARE NOT INTERCHANGEABLE (measured from the live catalog
  // 2026-08-27, after passing the wrong one to both):
  //   rental_tenancies.rental_ref  is TEXT  — the rentals SLUG
  //   property_rooms.rental_ref    is UUID  — the rentals ID
  //   property_photos.rental_ref   is UUID  — the rentals ID
  // Handing the slug to the uuid columns matched nothing, so Rooms and Photos
  // were silently empty on every door. Resolve the rentals row once, then give
  // each loader the key its own column actually holds.
  const [rawDoorData, setDoorData] = useState({ rooms: [], photos: [], tenancies: [], documents: [], systems: [], systemEvents: [], propertyNotes: [] });
  const doorData = useMemo(() => (preview ? previewDoorData(viewAs, preview, rawDoorData) : rawDoorData), [preview, viewAs, rawDoorData]);
  const activeRental = useMemo(
    () => rentals.find((r) => r.slug && r.slug === activeDoor?.rental_ref)
      || rentals.find((r) => r.id === activeId)
      || null,
    [rentals, activeDoor, activeId],
  );
  const rentalId = activeRental?.id || null;          // uuid — rooms, photos
  const doorChoices = useMemo(() => (rentals.length > 0
    ? doorPickerOptions(rentals)
    : doors.map((d) => ({ id: d.id, label: [d.property_label, d.unit_label].filter(Boolean).join(' · ') || d.rental_ref }))),
  [rentals, doors]);
  const doorChoiceValue = rentals.length > 0 ? (activeRental?.id || '') : (activeDoor?.id || '');
  const rentalRef = activeDoor?.rental_ref || activeRental?.slug || null; // text — tenancies
  const doorAsked = useRef('');
  const loadDoorData = useCallback(async () => {
    const asked = doorKey({ rentalId, rentalRef }); doorAsked.current = asked;
    if (!rentalId && !rentalRef) {
      setDoorData({ rooms: [], photos: [], tenancies: [], documents: [], systems: [], systemEvents: [], propertyNotes: [], unreadable: [], nasFiled: null });
      return;
    }
    // property_notes is SLUG-keyed (rentalRef), the rest UUID-keyed (rentalId).
    // RLS returns [] to anyone who is not owner/admin/member, so a tenant or a
    // field worker gets nothing here without this file deciding anything.
    const [rm, ph, sp, tn, dc, sy, se, pn, ns, bp] = await Promise.all([
      loadRooms(rentalId), loadDoorPhotos(rentalId),
      // THE REST OF THE APARTMENT (DR-0963). A bed or a room in a shared home
      // borrows nothing on this screen without it, which is how Bed B read
      // "No pictures on this property yet" while Bed A held thirty-nine of
      // the same kitchen.
      loadSiblingPhotos(rentalId),
      loadDoorTenancies(rentalRef), loadDocuments(rentalId),
      loadSystems(rentalId), loadSystemEvents(rentalId), loadDoorNotes(rentalRef),
      // Which NAS pictures this door already filed (DR-1002); its own read.
      loadDoorPhotoSources(rentalId),
      // THE BUILDING'S PICTURE POOL (DR-1290): the other apartments of this
      // door's building, and which of their pictures this door uses.
      loadBuildingPool(rentalId),
    ]);
    // A READ THAT FAILED IS NOT A DOOR THAT IS EMPTY (DR-0946).
    //
    // Darrell, 2026-10-10: "What happened to the pictures in Apartment 2?!"
    //
    // Every one of these seven used to collapse `ok === false` into `[]`, and
    // the surface then said "No pictures on this property yet." — a sentence
    // the app INVENTED about somebody's move-out evidence. That is DR-0876's
    // exact failure: an absence manufactured and presented as fact.
    //
    // It is not hypothetical here. The photo list carries thumb_path, which is
    // a base64 data URL, so a twenty-picture gallery is about a megabyte in
    // one response — and with Pages Functions dark (#2057) the app is on the
    // absolute Funnel URL, which throttles cross-origin. Small reads pass;
    // that one does not have to. The rows are untouched on the NAS and the
    // screen says they do not exist.
    //
    // The comment above is right that RLS withholds by returning [] — and that
    // is precisely why a FAILURE must be told apart from it. One is "you may
    // not see these", the other is "I could not ask". Neither is "there are
    // none", and only the third is what the surface was saying.
    const unreadable = [
      !rm.ok && 'rooms', !ph.ok && 'photos', !tn.ok && 'tenancies', !dc.ok && 'documents',
      !sy.ok && 'systems', !se.ok && 'system history', !pn.ok && 'notes',
      !sp.ok && 'the rest of the apartment',
      !bp.ok && 'the rest of the building',
    ].filter(Boolean);
    if (doorAsked.current !== asked) return; // an older home's answer, arriving late (DR-2577)
    setDoorData({
      for: asked,
      rooms: rm.ok ? rm.rooms : [],
      // Metadata only (DR-0955). Each tile fetches its own thumbnail when it
      // scrolls into view, so opening a door with 39 pictures no longer waits
      // on ~2.1 MB of base64 before it will draw anything.
      photos: ph.ok ? ph.photos : [],
      // {source: photo id}, or null = unknown (never "none"), DR-1002.
      nasFiled: ns && ns.ok ? ns.sources : null,
      // Flagged, never merged into `photos`: these rows live on another door
      // and the gallery must say so rather than quietly implying Bed B owns
      // them. A failed read is NOT "no shared pictures" (DR-0946), so it
      // joins `unreadable` below rather than collapsing to [].
      sharedPhotos: sp.ok ? sp.photos : [],
      sharedDoors: sp.ok ? sp.siblings : [],
      sharedOrder: sp.ok ? (sp.order || {}) : {},
      // A failed read joins `unreadable`, never "no building pictures" (DR-0946).
      buildingPhotos: bp.ok ? bp.photos : [],
      buildingDoors: bp.ok ? bp.doors : [],
      buildingPlaced: bp.ok ? (bp.placed || {}) : {},
      tenancies: tn.ok ? tn.tenancies : [],
      documents: dc.ok ? dc.documents : [],
      systems: sy.ok ? sy.systems : [],
      systemEvents: se.ok ? se.events : [],
      propertyNotes: pn.ok ? pn.notes : [],
      unreadable,
    });
  }, [rentalId, rentalRef]);
  useEffect(() => { loadDoorData(); }, [loadDoorData]);

  // WHERE WORK IS FILED (DR-0897). A job is on a DOOR: through its tenancy when
  // somebody lives there, on the door itself when nobody does — a vacant unit
  // between tenants, a short stay, the family's own home. The database used to
  // require a tenancy, so on every door on this account (none has one) the
  // Work Board's File it was dead. 0260 lets a row name the door instead.
  const workDoor = useMemo(() => {
    if (activeDoor) return { instanceId: activeDoor.instance_id, tenancyId: activeDoor.id, rentalId: activeRental?.id || null };
    if (activeRental) return { instanceId: activeRental.instance_id, tenancyId: null, rentalId: activeRental.id };
    return null;
  }, [activeDoor, activeRental]);
  // Shown only on the home it was read for, never the last one opened (DR-2577).
  const record = useMemo(() => recordOnDoor(rawRecord, workDoor), [rawRecord, workDoor]);


  // EVERY CHANGE, TO THE INSTANT (DR-0899). The door_events of the rent
  // records and work orders on this door, read under the reader's own RLS.
  const [changes, setChanges] = useState([]);
  useEffect(() => {
    let live = true;
    const ids = [...(record.requests || []), ...(record.rent || [])].map((x) => x.id);
    boundedRead(loadRecordEvents(ids), 8000, { ok: false }).then((r) => { if (live) setChanges(r.ok ? r.events : []); });
    return () => { live = false; };
  }, [record]);

  // WHAT EACH DOOR HAS BROUGHT IN (DR-0903, 0265). One read of
  // door_money_months under this person's RLS, re-read whenever the door's
  // record is (a payment recorded anywhere moves the totals everywhere).
  const [moneyRows, setMoneyRows] = useState([]);
  useEffect(() => {
    let live = true;
    boundedRead(loadDoorMoney(), 8000, { ok: false }).then((r) => { if (live && r.ok) setMoneyRows(r.months); });
    return () => { live = false; };
  }, [record, rentals]);
  const money = useMemo(() => moneyByDoor(moneyRows), [moneyRows]);

  // THE DOOR'S ID FOR A FACE THAT CANNOT READ RENTALS (DR-0938): a tenant or
  // household member asks for that door's cameras by its id, learned through
  // door_of_my_tenancy() for a tenancy they are on and nothing else.
  const [askDoorId, setAskDoorId] = useState(null);
  useEffect(() => {
    let live = true;
    if (activeRental?.id) { setAskDoorId(activeRental.id); return () => { live = false; }; }
    if (!activeDoor?.id) { setAskDoorId(null); return () => { live = false; }; }
    boundedRead(doorOfMyTenancy(activeDoor.id), 8000, { ok: false }).then((r) => { if (live) setAskDoorId(r.ok ? r.rentalId : null); });
    return () => { live = false; };
  }, [activeRental, activeDoor]);

  // 2. The role. Derived from what the database actually returned for THIS person:
  //    a household membership, a capability grant, or (the family's own session)
  //    the fact that they can see doors with no delegated grant at all.
  const realRole = useMemo(() => {
    // THE RAW LISTS, ON PURPOSE: who is really signed in never changes with a
    // preview (DR-1199); a work order filed from the tenant's view is still
    // the landlord's.
    if (rawHousehold.some((m) => m.tenancy_id === activeDoor?.id)) return 'household';
    if (rawGrants.includes('request.manage') || rawGrants.includes('rentroll.view')) return 'manager';
    if (rawGrants.includes('docs.add') || rawGrants.includes('property.history')) return 'field_worker';
    if (assigned.jobs.length > 0 && !rawRentals.length && !seatIsOwner(seat)) return 'field_worker'; // sent a job, no grant (DR-1594)
    if (!rawRentals.length && !activeDoor && !seatIsOwner(seat) && invites.some((i) => i && i.role_label === 'field_worker' && !i.revoked && i.claimed_by && i.claimed_by === me)) return 'field_worker'; // on call, nothing sent yet (DR-2289)
    // A LANDLORD IS A LANDLORD BEFORE HE HAS A TENANT (fixed 2026-08-27). This
    // branch used to require `activeDoor`, i.e. an existing TENANCY — so an
    // owner with 12 properties and no tenancy rows fell through to 'tenant' and
    // met an empty screen built for somebody else. Being able to read `rentals`
    // is the membership proof (RLS: user_in_instance), and it is true from the
    // moment he owns a door, which is the moment he needs the app.
    if (rawRentals.length > 0 && !rawGrants.length && rawHousehold.length === 0) return 'owner';
    // A LANDLORD WITH NO DOOR YET IS STILL THE LANDLORD (DR-1007). The seat
    // on a landlord-type space (owner or admin) is the same membership proof
    // RLS reads; it is true from the moment the space exists, which is the
    // moment the first door needs adding.
    if (seatIsOwner(seat) && !rawGrants.length && rawHousehold.length === 0) return 'owner';
    if (activeDoor && !rawGrants.length && rawHousehold.length === 0) {
      return surface === 'poetech' ? 'owner' : 'tenant';
    }
    return 'tenant';
  }, [rawGrants, rawHousehold, activeDoor, surface, rawRentals, seat, assigned, invites, me]);
  const role = previewing ? viewAs : realRole;

  // The landlord's faces read every tenancy this door has had (DR-1167); the
  // ids join as one string key so a re-read happens only when the set moves.
  const landlordSees = realRole === 'owner' || realRole === 'manager';
  const doorTenancyKey = earlierOnDoor(rawDoorData, { rentalId, rentalRef }).join(','); // this home's own (DR-2577)
  const doorTenancyIds = useMemo(() => (doorTenancyKey ? doorTenancyKey.split(',') : []), [doorTenancyKey]);
  useEffect(() => {
    if (!workDoor) { setRecord({ requests: [], messages: [], notes: [], docs: [], rent: [], notices: [] }); return; }
    let live = true;
    loadDoorRecord(workDoor.tenancyId, { rentalId: workDoor.rentalId, earlierTenancyIds: landlordSees ? doorTenancyIds : [] })
      .then((r) => { if (live) setRecord(r.ok ? { ...r, for: workKey(workDoor) } : failedRecord(workDoor)); });
    return () => { live = false; };
  }, [workDoor, reloadKey, landlordSees, doorTenancyIds]);

  const face = useMemo(() => resolveFace(role, previewing ? (ROLE_CEILING[role] || []) : grants), [role, grants, previewing]);

  // EVERY DOOR WITH AN ADDRESS IS ON THE MAP, BY DEFAULT (DR-0998). Once a
  // session, in the background, for the family only: each building with a
  // door not yet on the map is looked up once and its doors saved with the
  // rounded area and what is nearby, so every public card shows "What's
  // nearby" without a visitor's phone looking anything up. Bounded (a few
  // lookups, one a second); a door already on the map is never touched.
  const placing = useRef(false);
  useEffect(() => {
    if (realRole !== 'owner' || !rentals.length || placing.current) return;
    placing.current = true;
    (async () => {
      const save = (id, patch, summary) => updateRental(id, patch, { summary });
      // THE RECORD HELD WHOLE, ONCE (DR-0999), FIRST: the address in its parts
      // and the archive named on the row, through the same edit path, with
      // the same trace. The placement below then reads the repaired address,
      // never the one-line one. Both doors then read one row.
      const known = await boundedRead(loadDoorArchives(), 8000, { ok: false });
      const held = known && known.ok
        ? await holdTheRecords(rentals, { heldAt: known.heldAt, channels: known.channels }, save)
        : { done: [], rentals };
      const a = await boundedRead(loadDoorAreas(), 8000, { ok: false });
      const r = a && a.ok ? await placeDoorsOnTheMap({ rentals: held.rentals, placed: a.placed, save }) : { placed: [] };
      if (r.placed.length || held.done.length) boot();
    })().catch(() => {});
  }, [realRole, rentals, boot]);
  // THE FIRST SCREEN IS THE DOORS. The landing tab used to be "the first tab
  // that is not locked", which put the landlord on his Doors only BECAUSE the
  // Work board above it was wrongly locked (model.js, 2026-09-08). With the
  // owner's tabs unlocked, "first unlocked" would land him on an empty work
  // board. A person with doors lands on them; everyone else lands on the first
  // tab they can open.
  const activeTab = tab
    || face.tabs.find((t) => t.id === 'doors' && !t.locked)?.id
    || face.tabs.find((t) => !t.locked)?.id
    || face.tabs[0]?.id || '';
  // Which screen was opened, counted here as in every other app (DR-2534): this one never said, and read as 0.
  useEffect(() => { if (surface === 'door' && !preview && activeTab) recordView(`properties/${activeTab}`); }, [surface, preview, activeTab]);

  // THE URL FOLLOWS THE PAGE (DR-0901). Every page in this module is now
  // addressable, which is what makes "linked to as the page with said issue"
  // possible at all -- and it buys a reload that keeps your place and a back
  // gesture that steps a tab instead of leaving the app. All of it is written
  // through use-address.js so this file holds no history calls.
  //
  // `activeTab` is passed, not `tab`: the URL should name the page the person
  // is LOOKING AT, not the empty string that means "wherever the default put
  // me". A link to the landing tab has to say which tab that was, or it is
  // not a link to a page.
  const address = useMemo(
    () => ({ tab: activeTab, door: activeId || null, area: null }),
    [activeTab, activeId],
  );
  useAddress(address, useCallback((at) => {
    // The back gesture moved the URL; move the app to match it. Guarded so a
    // forged or stale link can only ever land on a page this face HAS --
    // addressing.js has already dropped anything that is not a real surface,
    // and this drops the ones this person is not shown.
    if (at.tab && face.tabs.some((t) => t.id === at.tab)) setTab(at.tab);
    if (at.door) setActiveId(at.door);
  }, [face.tabs, setTab]));

  // The page, in words, for a report: "Guest ready, on 805 N Prospect Apt 2".
  const activeDoorName = useMemo(() => {
    const d = doors.find((x) => x.id === activeId) || null;
    const r = rentals.find((x) => x.id === activeId) || null;
    return [d?.property_label || r?.property_label, d?.unit_label || r?.unit_label]
      .filter(Boolean).join(' · ') || '';
  }, [doors, rentals, activeId]);

  // The door's own notes join the chronology, and they join it whether or not a
  // TENANCY exists — a landlord's note about the building predates his tenant
  // and outlives them. `record` empties when there is no active tenancy; the
  // notes must not empty with it, which is why they are spread in here rather
  // than loaded into `record`.
  // Who said what, by name (DR-0871) — joined from the invite rows, which
  // hold both the name and the user id once the person has signed in.
  const speakerNames = useMemo(() => namesByUserId(invites), [invites]);
  // A TENANT SEES THEIR OWN TENANCY (DR-1167). The tenant and household faces,
  // real or previewed, read this tenancy's rows from the day it became theirs
  // and never the landlord's own door notes; every other face reads the door.
  const tenantFace = role === 'tenant' || role === 'household';
  const seen = useMemo(() => {
    const held = tenantFace ? forThisTenancy(record, activeDoor) : record;
    // A preview shows what that face is given: never the family's own notes (0357).
    return role === 'owner' ? held : { ...held, notes: (held.notes || []).filter((n) => !n.family_only) };
  }, [tenantFace, record, activeDoor, role]);
  const seenChanges = useMemo(() => {
    if (!tenantFace) return changes;
    const ids = new Set([...seen.requests, ...seen.rent].map((x) => x.id));
    return changes.filter((e) => ids.has(e.subject_id));
  }, [tenantFace, seen, changes]);
  const doorNotes = useMemo(() => (role === 'owner' ? doorData.propertyNotes || [] : []), [role, doorData.propertyNotes]);
  const history = useMemo(
    () => newestFirst(buildHistory({ ...seen, propertyNotes: doorNotes, changes: seenChanges, names: speakerNames })),
    [seen, doorNotes, seenChanges, speakerNames],
  );
  const openWork = useMemo(
    () => (seen.requests || []).filter((r) => !['resolved', 'declined', 'cancelled'].includes(r.status)),
    [seen.requests]
  );

  // A SAVE SHOWS AT ONCE (DR-2600). The people are read when the app opens, and this only read the door again, so a name, an invitation or
  // access taken away stayed the old way until the app was opened fresh. They are read again here; a read that fails keeps what is shown.
  const peopleRead = useRef(0);
  const refresh = async () => {
    setReloadKey((k) => k + 1);
    if (lens) return;
    const turn = (peopleRead.current += 1);
    const inv = await boundedRead(loadInvites(), READ_TIMEOUT_MS, { ok: false });
    if (inv && inv.ok && turn === peopleRead.current) setInvites(inv.invites);
  };
  useEffect(() => { let live = true; loadMyAssignedWork(supabase).then((r) => { if (live) setAssigned((p) => (r.ok ? { state: 'ok', jobs: r.jobs } : { state: r.reason, jobs: p.jobs })); }); return () => { live = false; }; }, [reloadKey, me]);
  const workers = useMemo(() => workerRoster(invites, { instanceId: workDoor?.instanceId || null }), [invites, workDoor]);
  // The name this worker was invited under, so a job assigned by name before
  // they ever signed in is still theirs.
  const myLabel = useMemo(() => {
    const own = invites.find((i) => i && ['field_worker', 'manager'].includes(i.role_label) && (!me || !i.claimed_by || i.claimed_by === me));
    return own && own.display_name ? own.display_name : null;
  }, [invites, me]);
  // Who applied, who got it, who lived there, above the home's own history (DR-2274).
  const homePeople = (role === 'owner' || role === 'manager') && activeRental && <PlacePeople rental={activeRental} rentals={rentals} tenancies={[...(doorData.tenancies || []), ...doors]} owner={role === 'owner'} record={role === 'owner' ? moneyLine(money.doors.get(activeRental.id) || doorMoneyNone) : null} />;
  const say = (m) => { setNotice(m); setTimeout(() => setNotice(''), 6000); };

  // ---- actions -------------------------------------------------------------

  // THE DOOR IN HAND, CREATED IF THE UNIT IS EMPTY (DR-0870). Work orders,
  // invitations, messages and rent all hang off a tenancy row, and a vacant
  // unit has none — which is why Darrell's "Add a microwave and cabinet with
  // exhaust fan" could not be filed and his invitation could not be written on
  // 2026-10-10. A landlord working on an empty unit is not an edge case, it is
  // the normal case, so the unit record is made on demand and he is told it
  // happened. See staging.js vacantUnitRow for the full trace.
  const ensureDoor = useCallback(async () => {
    if (activeDoor) return { ok: true, door: activeDoor, created: false };
    // THE FAMILY'S OWN HOME NEVER GETS A TENANCY (0156 / homes.js). Caught by
    // a peer session reviewing this change, and it is a real hole: isOwnHome
    // already guards offering and listing a home (two call sites below), and
    // this new path had no such guard. Filing work on the house the family
    // LIVES IN would have minted a placeholder tenancy row for it — putting
    // their own home in the tenancy table, where every rent roll, door list
    // and tenancy report would then count it as a rental. A home is not a
    // door, and the refusal it already has is the right answer here too.
    if (isOwnHome(activeRental)) return { ok: false, reason: 'own-home' };
    const instanceId = activeRental?.instance_id || null;
    const built = vacantUnitRow({ instanceId, rental: activeRental });
    if (!built.ok) return { ok: false, reason: built.reason };
    const res = await createTenancy(built.row);
    if (!res.ok) return { ok: false, reason: res.reason };
    setDoors((prev) => [...prev, res.row]);
    setActiveId(res.row.id);
    return { ok: true, door: res.row, created: true };
  }, [activeDoor, activeRental]);

  // A TENANT IS INVITED ONTO A TENANCY THAT IS THEIRS (DR-1167). Never onto
  // an ended tenancy or someone else's: the new tenant's history starts with
  // them (staging.js tenancyForTenantInvite says which row, this writes it).
  const doorForTenant = async (invitee) => {
    if (isOwnHome(activeRental)) return { ok: false, reason: 'own-home' };
    const plan = tenancyForTenantInvite({ door: activeDoor, rental: activeRental, instanceId: activeRental?.instance_id || null, invitee });
    if (!plan.ok) return plan;
    if (plan.action === 'use') return { ok: true, door: plan.door };
    if (plan.action === 'hold') {
      const res = await updateTenancy(plan.door.id, plan.patch, { summary: `Unit record is now ${plan.patch.tenant_name || 'the invited tenant'}'s tenancy; their history starts here.`, instanceId: plan.door.instance_id });
      return res.ok ? { ok: true, door: res.row || plan.door } : { ok: false, reason: res.reason };
    }
    const res = await createTenancy(plan.row);
    if (!res.ok) return { ok: false, reason: res.reason };
    setDoors((prev) => [...prev, res.row]);
    return { ok: true, door: res.row };
  };

  const NOT_SENT = 'Not sent yet: there is no signal. It is kept on this phone and goes by itself when the signal is back. If someone is in danger, call for help now.';
  const WHY_NO_DOOR = {
    'no-instance': 'This property is not attached to an instance yet, so there is nowhere to file it.',
    'no-door': 'Pick one of your properties first.',
    'own-home': 'This is your own home, not a rental door — it is kept out of tenancies, rent and the doors board on purpose.',
  };

  const submitWorkOrder = async (form) => {
    // Never a silent return: a dead control that says nothing is the
    // defect Darrell met on this very tab (DR-0870).
    if (!workDoor) { say(WHY_NO_DOOR['no-door']); return; }
    const built = buildMaintenanceRequest({ ...form, tenancyId: workDoor.tenancyId, byRole: realRole });
    const res = await fileWorkOrder({
      instance_id: workDoor.instanceId, tenancy_id: workDoor.tenancyId, rental_id: workDoor.rentalId,
      created_by_role: realRole === 'owner' ? 'landlord' : realRole === 'field_worker' ? 'worker' : realRole,
      title: built.title || form.title, detail: built.detail || form.detail || null,
      area: form.area || null, priority: built.priority || 'normal', status: 'submitted',
    });
    // No placeholder tenancy is minted any more: 0260 lets the row name the
    // DOOR, so a vacant unit files directly (DR-0897 superseding DR-0870's
    // app-side workaround for this path). A picture filed with the report
    // rides as the job's first documentation.
    // Several pictures at once (Darrell: "Multiple photo upload options"):
    // each is its own documentation row, in the order chosen.
    const pics = form.pictures || [];
    let saved = 0;
    if (res.ok && res.row && res.row.id) {
      for (const f of pics) { const a = await attachPicture(res.row.id, f, ''); if (a && a.ok) saved += 1; }
      for (const f of form.videos || []) await attachVideo(res.row.id, f, '');
    }
    say(res.waits ? NOT_SENT : res.ok ? `Work order filed${saved ? ` with ${saved} picture${saved === 1 ? '' : 's'}` : ''}.` : `Could not file it: ${res.reason}`);
    refresh();
  };

  // A PICTURE ON A JOB (Darrell, 2026-10-10: "Make sure tenants can upload
  // receipts etc to share with us... pictures for documentation... For
  // workorders"). Anyone who can document the job — the tenant on their own
  // request, the worker on a door he was granted, the family — adds a picture
  // with a line about it. It is a request_documentation row with no outcome
  // (0075 allows the tenant's insert; 0260 takes its scope from the request),
  // shrunk on the phone before it is sent, stamped by the server.
  const attachPicture = async (requestId, file, note) => {
    if (!workDoor || !requestId || !file) return { ok: false, reason: 'nothing to attach' };
    if (!isLikelyImageFile(file)) { say('That is not a picture. Use a photo, or file a document under Documents.'); return { ok: false }; }
    let image;
    try { image = await compressImageFile(file, FULL_MAX_WIDTH, FULL_QUALITY); } catch { say('That picture could not be read.'); return { ok: false }; }
    const res = await postJobDoc({
      instance_id: workDoor.instanceId, request_id: requestId, tenancy_id: workDoor.tenancyId, rental_id: workDoor.rentalId,
      outcome: null, followup: null, note: String(note || '').trim() || null, image_data: image,
    });
    if (!res.ok) say(`Picture not saved: ${res.reason}`);
    return res;
  };

  // A VIDEO ON A JOB (DR-0937: "video when necessary"). A short clip, read as
  // it is (no re-encoding on a phone), capped so a single upload cannot
  // swamp the record; 0264 checks it is a video and keeps its bytes off the
  // board's list.
  const VIDEO_MAX_BYTES = 25 * 1024 * 1024;
  const attachVideo = async (requestId, file, note) => {
    if (!workDoor || !requestId || !file) return { ok: false };
    if (!/^video\//.test(file.type || '')) { say('That is not a video.'); return { ok: false }; }
    if (file.size > VIDEO_MAX_BYTES) { say('That video is over 25 MB. Record a shorter clip, about 30 seconds.'); return { ok: false }; }
    const video = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
    if (!video) { say('That video could not be read.'); return { ok: false }; }
    const res = await postJobDoc({
      instance_id: workDoor.instanceId, request_id: requestId, tenancy_id: workDoor.tenancyId, rental_id: workDoor.rentalId,
      outcome: null, followup: null, note: String(note || '').trim() || null, video_data: video,
    });
    if (!res.ok) say(`Video not saved: ${res.reason}`);
    return res;
  };

  // THE DISPATCH IS A RECORD (DR-0837). Tapping Text it opens the messaging
  // app, as before; it ALSO assigns the job to the worker (their user id when
  // they have signed in, their name always), marks it scheduled, and writes a
  // note on the door's record naming who was sent and when. The text is the
  // worker's copy; the record is the family's.
  const dispatchJob = async (request, worker, byText = '') => {
    if (!workDoor || !request || !worker) return;
    const rec = dispatchRecord({ request, worker });
    if (!rec) { say('That work order is closed; nothing to send.'); return; }
    const a = await assignWorkOrder(request.id, rec.assign);
    if (!a || !a.ok) { say(`Not recorded: ${(a && a.reason) || 'the assignment did not save'}`); return; }
    if (rec.status && rec.status !== request.status) await setWorkOrderStatus(request.id, rec.status);
    await postNote(buildTenancyNote({ instanceId: workDoor.instanceId, tenancyId: workDoor.tenancyId, rentalId: workDoor.rentalId, requestId: request.id, authorRole: realRole, body: rec.note }));
    say(`${request.title}: sent to ${worker.name}, and the record says so.`);
    // The text opens with the link to the job itself: pictures, video, what was done before (DR-2293).
    const on = await addToJob({ requestId: request.id, name: worker.name, phone: worker.phone, userId: worker.userId, part: 'lead', sees: partOf('lead').sees });
    if (byText) window.location.href = smsHref(worker.phone, on.ok ? `${byText}\n${crewText({ part: 'lead', token: on.data?.token }).split('\n').pop()}` : byText);
    refresh();
  };

  // EVERY MESSAGE LANDS IN THE TIMELINE (DR-0871). buildHistory already folds
  // tenant_messages into the door's history (model.js:254) — but this returned
  // silently when the unit had no tenancy row, so on a vacant door the message
  // was never written and the history had nothing to fold. Darrell, 2026-10-10:
  // "Messages... don't work appropriately... we need to be able to make sure
  // every text is in the historical timeline."
  const sendMessage = async (body) => {
    if (!body.trim()) return;
    const d = await ensureDoor();
    if (!d.ok) { say(WHY_NO_DOOR[d.reason] || `Not sent: ${d.reason}`); return; }
    const res = await postMessage({
      instanceId: d.door.instance_id, tenancyId: d.door.id, body: body.trim(),
      fromRole: realRole === 'owner' ? 'landlord' : realRole === 'field_worker' ? 'worker' : realRole,
    });
    // "Sent" only when somebody on the other side can open it (DR-2497).
    const alone = (realRole === 'owner' || realRole === 'manager') && !d.door.tenant_user_id;
    say(res.waits ? NOT_SENT : !res.ok ? `Not sent: ${res.reason}` : alone ? `Saved, and not read yet: ${d.door.tenant_name || 'the tenant'} is not in the app. Text them too. They will read this when they come in.` : 'Sent, and on the record.');
    refresh();
  };

  const addNote = async (body, familyOnly = false) => {
    if (!body.trim()) return;
    if (!workDoor) { say(WHY_NO_DOOR['no-door']); return; }
    const res = await postNote(buildTenancyNote({
      instanceId: workDoor.instanceId, tenancyId: workDoor.tenancyId, rentalId: workDoor.rentalId, authorRole: realRole, body, familyOnly,
    }));
    say(res.waits ? NOT_SENT : res.ok ? (familyOnly ? 'Note added. Only the family sees it.' : 'Note added to the record.') : `Not saved: ${res.reason}`);
    refresh();
  };

  // One job or one note, on one home, for the page that does every home (DR-2310).
  // The same two writes the home's own tabs make.
  const seesEvery = !preview && (role === 'owner' || role === 'manager' || role === 'field_worker');
  const everyInstance = activeRental?.instance_id || activeDoor?.instance_id || rentals[0]?.instance_id || doors[0]?.instance_id || null;
  // WHO OPENED WHICH HOME, AND WHY (DR-2315): written when somebody we let in opens
  // one. The database says the reason; the family's own opening is not written.
  const opener = !preview && (role === 'manager' || role === 'field_worker');
  useEffect(() => { if (opener && rentalId && !every) openHome(rentalId); }, [opener, rentalId, every]);
  const onEveryHome = {
    where: (rentalId) => {
      const home = rentals.find((x) => x.id === rentalId);
      const lives = doors.find((d) => d.status === 'active' && d.instance_id === home?.instance_id && (d.rental_ref === home?.slug || d.rental_ref === home?.id));
      return { instanceId: home?.instance_id, tenancyId: lives?.id || null, rentalId };
    },
    job: async (id, form) => {
      const w = onEveryHome.where(id);
      const built = buildMaintenanceRequest({ ...form, tenancyId: w.tenancyId });
      return fileWorkOrder({ instance_id: w.instanceId, tenancy_id: w.tenancyId, rental_id: w.rentalId, created_by_role: realRole === 'owner' ? 'landlord' : 'manager', title: built.title, detail: built.detail || null, area: null, priority: built.priority, status: 'submitted' });
    },
    note: async (id, { body, familyOnly }) => {
      const w = onEveryHome.where(id);
      return postNote(buildTenancyNote({ instanceId: w.instanceId, tenancyId: w.tenancyId, rentalId: w.rentalId, authorRole: realRole, body, familyOnly }));
    },
  };
  useEffect(() => { if (everyInstance && (realRole === 'owner' || realRole === 'manager')) runReminders(everyInstance); }, [realRole, everyInstance]);
  // What we already know about a tenant is kept, without a press (DR-2323). An owner's own screen only.
  useEffect(() => { if (realRole === 'owner' && !preview && rentals.length && doors.length) keepWhoLivesHere({ rentals, doors, invites }).then((k) => { if (k.length) { boot(); refresh(); } }); }, [realRole, preview, rentals.length, doors.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const documentJob = async (requestId, outcome, followup, note) => {
    if (!workDoor) return;
    const res = await postJobDoc(buildJobDoc({
      instanceId: workDoor.instanceId, requestId, tenancyId: workDoor.tenancyId, rentalId: workDoor.rentalId, outcome, followup, note,
    }));
    if (res.ok && outcome === 'fixed') await setWorkOrderStatus(requestId, 'resolved');
    say(res.waits ? NOT_SENT : res.ok ? 'Documented.' : `Not saved: ${res.reason}`);
    refresh();
  };

  const confirmStaged = async (draft, rentalRef) => {
    const door = doors.find((d) => (d.rental_ref || d.id) === rentalRef);
    const built = tenancyRowFromDraft(confirmDraft(draft), {
      instanceId: door?.instance_id || activeDoor?.instance_id,
      rentalRef, propertyLabel: door?.property_label, unitLabel: door?.unit_label, confirmed: true,
    });
    if (!built.ok) { say(`Not saved: ${built.reason}`); return; }
    const res = await createTenancy(built.row);
    if (res.ok) setStaged((prev) => prev.filter((s) => s !== draft));
    say(res.ok ? `${built.row.tenant_name} is on the door now.` : `Not saved: ${res.reason}`);
    if (res.ok) boot();
    refresh();
  };

  // Put a tenant on a door. Whatever is known goes in; every field is editable
  // afterwards (EDITABLE-EVERYWHERE), so a blank is never a reason to refuse.
  const startTenancy = async (input) => {
    const r = input?.rental;
    // THE THIRD REFUSAL. The board does not offer this on a home, the database
    // will not publish one (0156), and this is the layer between them — so a
    // future caller that forgets the filter is told why instead of quietly
    // putting a tenant in the family's own house.
    if (isOwnHome(r)) { say(offerRefusal(r)); return; }
    const built = tenancyRowForDoor({
      instanceId: r?.instance_id,
      rentalRef: r?.slug,                 // TEXT — what rental_tenancies holds
      propertyLabel: r?.display_name || r?.address,
      unitLabel: r?.unit || null,
      tenantName: input.tenantName,
      tenantEmail: input.tenantEmail,
      tenantPhone: input.tenantPhone,
      leaseStart: input.leaseStart,
      monthlyRent: input.monthlyRent,
      subsidised: input.subsidised,
    });
    if (!built.ok) { say(`Not saved: ${built.reason}`); return; }
    const res = await createTenancy(built.row);
    if (!res.ok) { say(`Not saved: ${res.reason}`); return; }
    // A door that is now occupied stops advertising itself — "occupied when
    // they are" (Darrell), made structural instead of remembered.
    if (r?.listed_at) await updateRental(r.id, { listed_at: null }, { summary: 'tenancy started; listing withdrawn' });
    say(built.row.tenant_name
      ? `${built.row.tenant_name} is on ${built.row.property_label}.`
      : `Tenancy started on ${built.row.property_label}. Add the household name whenever you have it.`);
    boot();
    refresh();
  };

  // Advertise a door, or stop. The asking rent defaults to the door's own
  // figure — real data, not a guess — and is editable on the door.
  /**
   * Apply an arrangement the landlord made on the board. The model returns the
   * PATCHES — usually one row for "show first", two for a nudge — and this
   * writes exactly those. Nothing is reordered client-side and re-saved: the
   * order lives in the database (the showcase_order column) because the public
   * storefront reads it too. Reordering is not an audit-worthy edit, so it
   * writes NO note — otherwise every nudge stacked a "showcase order" line on
   * the door's notes (Darrell 2026-08-28).
   */
  const arrangeDoor = async (intent) => {
    const { patches } = intent?.first
      ? showFirst(rentals, intent.first)
      : moveDoor(rentals, intent?.move, intent?.dir);
    if (!patches.length) return;
    for (const p of patches) await updateRental(p.id, p.patch);
    boot();
  };

  const setListing = async (rental, on) => {
    if (on && isOwnHome(rental)) { say(offerRefusal(rental)); return; }
    const res = await updateRental(rental.id, {
      listed_at: on ? new Date().toISOString() : null,
      listed_rent: on ? (Number(rental.monthly_rent) || Number(rental.listed_rent) || 0) : rental.listed_rent,
    }, { summary: on ? 'advertised' : 'listing withdrawn' });
    say(res.ok
      ? (on ? 'This door is advertised now.' : 'No longer advertised.')
      : `Not saved: ${res.reason}`);
    boot();
  };

  const editTenancy = async (id, patch, summary) => {
    const res = await updateTenancy(id, patch, { summary, instanceId: activeDoor?.instance_id });
    say(res.ok ? 'Saved.' : `Not saved: ${res.reason}`);
    boot();
    refresh();
  };

  // A NEW DOOR ON THE ACCOUNT (DR-1007). Into the landlord space when there
  // is a seat, else beside the doors already read; never into nothing.
  const addDoor = async (fields) => {
    const instanceId = seat?.instance_id || rentals[0]?.instance_id || null;
    const res = await addRental({ instanceId, ...fields });
    say(res.ok ? 'Saved.' : `Not saved: ${res.reason}`);
    if (res.ok) {
      announceRentalChange({ slug: res.row?.slug || null, uuid: res.row?.id || null, patch: fields });
      setActiveId(res.row?.id || ''); // the home just added is the one in hand, and the picker says so
      boot();
    }
    return res;
  };

  // THEIR OWN RECORDS, BROUGHT IN (DR-2316): the first thing beside "add a home" for
  // somebody new, and a tab of Every property after that.
  const bringRecords = role === 'owner' && !preview ? (
    <BringRecords instanceId={seat?.instance_id || rentals[0]?.instance_id || null} rentals={rawRentals} tenancies={doors} onDone={() => { boot(); refresh(); }} />
  ) : null;

  const editRental = async (id, patch, summary) => {
    // The advertised price follows the rent (staging.js advertisedPriceFollows).
    // Applied HERE, at the single save, rather than in the form that happens to
    // be open — every door edit goes through this one door.
    const door = rentals.find((r) => r.id === id) || null;
    const written = advertisedPriceFollows(door, patch);
    const res = await updateRental(id, written, { summary });
    say(res.ok ? 'Saved.' : `Not saved: ${res.reason}`);
    // TELL THE OTHER TAB (2026-08-28). Darrell: "I edited the addresses in
    // property and they did not update Real Estate.... fix it! perpetually."
    // This tab writes the Postgres row; the Real Estate tab reads its own
    // device list and had no way to hear that anything happened, so the same
    // door showed two different addresses depending on which tab you opened.
    // Announced only on a REAL success — telling the other tab about a write
    // that did not land is how the two stores would drift the other way.
    // The OTHER tab hears what was actually written, advertised price and all —
    // announcing the form's patch would hand it the same stale figure.
    if (res.ok) announceRentalChange({ slug: door?.slug || null, uuid: id, patch: written });
    boot();
  };

  // The books entry for one rent record, named by ITS door (not whichever door
  // is open), with that door's owning business (DR-1211).
  const bookEntryFor = (rentRow) => {
    const door = (rawRentals || []).find((r) => r && r.id === rentRow.rental_id) || null;
    return rentRecordToBookEntry(rentRow, {
      propertyLabel: door ? (door.display_name || door.address) : activeDoor?.property_label,
      unitLabel: door ? door.unit : activeDoor?.unit_label,
      entitySlug: door ? door.entity_slug : null,
    });
  };

  const postRentToBooks = async (rentRow) => {
    const gate = canPostToBooks(rentRow);
    if (!gate.ok) { say(`Not posted: ${gate.reason}`); return; }
    if (!books || typeof books.postEntry !== 'function') {
      say('Posting to the books happens in the PoeTech app, where the books live.');
      return;
    }
    const entry = bookEntryFor(rentRow);
    books.postEntry(entry);
    const res = await markRentPosted(rentRow.id, entry.id);
    say(res.ok ? 'Posted to the books.' : `The books entry was made but the record could not be stamped: ${res.reason}`);
    refresh();
  };

  // MONEY ADDED HERE GOES TO THE BOOKS, BY ITSELF (DR-1211). Darrell,
  // 2026-10-22: "Money added to this tab needs to also go to books for each
  // asset." A confirmed payment used to wait for a "Post to books" press that
  // nothing prompted, so the books missed it. Inside the PoeTech app (where
  // the books live), the owner's Properties posts every confirmed, unposted
  // rent record across all doors ONCE: the stable id (rent-<record>) and the
  // posted_tx_id stamp make a second pass a no-op. Bounded: one pass per
  // load of the doors, at most POST_SWEEP_MAX records.
  const sweeping = useRef(false);
  useEffect(() => {
    if (realRole !== 'owner' || preview || !books || typeof books.postEntry !== 'function' || sweeping.current) return;
    sweeping.current = true;
    (async () => {
      const r = await boundedRead(loadUnpostedRent(), 8000, { ok: false });
      if (!r || !r.ok) { sweeping.current = false; return; }
      let posted = 0;
      for (const row of (r.records || []).slice(0, POST_SWEEP_MAX)) {
        if (!canPostToBooks(row).ok) continue;
        const entry = bookEntryFor(row);
        // Entered on Real Estate's ledger already: the same money, never twice.
        if (alreadyInBooks(books.transactions, { rentalId: entry.linkedToId, amount: entry.amount, date: entry.date })) continue;
        books.postEntry(entry);
        const res = await markRentPosted(row.id, entry.id);
        if (res && res.ok) posted += 1;
      }
      // What we paid for a job takes the same road (0372, DR-2303). Already there from the bank: tied to it, never added again.
      const paid = await boundedRead(loadUnpostedPay(), 8000, { ok: false });
      for (const row of ((paid && paid.ok && paid.data) || []).slice(0, POST_SWEEP_MAX)) {
        const home = (rawRentals || []).find((x) => x && x.id === row.rental_id) || null;
        const there = payAlreadyInBooks(books.transactions, row);
        const entry = payToBookEntry(row, { place: home ? home.display_name || home.address : '', entitySlug: home ? home.entity_slug : null });
        if (!there) books.postEntry(entry);
        const res = await markPayPosted(row.id, there || entry.id);
        if (res && res.ok && res.data) posted += 1;
      }
      if (posted) refresh();
    })().catch(() => { sweeping.current = false; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [realRole, preview, books, rawRentals]);

  // ---- render --------------------------------------------------------------
  if (loading) return <div className="p-4 text-xs text-[#5A5751]" style={serif}>Opening your properties…</div>;

  // The front door is NEVER a blank space (Darrell 2026-08-27: "No one, not even
  // a non-user, should see an empty space"). A person with a tenancy drops into
  // their door below. A LANDLORD with owned doors but no tenancy falls THROUGH to
  // the tabbed view, where the Doors board shows his apartments (photos,
  // availability) — the whole reason the app exists (d44484d fixed the role but
  // this render still dead-ended him before his own doors). Everyone else — a
  // prospective renter, a not-yet-invited visitor — sees the places to live.
  // ...AND SO DOES A MANAGER OR A WORKER WHOSE FIRST DOOR IS NOT ASSIGNED YET.
  // Found by walking the app as each account type (2026-08-28): someone holding
  // real capability grants — request.manage, docs.add — with no tenancy row yet
  // fell through to the prospective-renter card and was told "sign in and your
  // place will be here". They ARE signed in, and they are not looking for a
  // place; they are staff waiting on an assignment. Being handed a renter's
  // greeting is the same dead-end the landlord hit on d44484d, one role over:
  // the render asked what rows they HAVE instead of what they may DO.
  // An unreachable portfolio is NOT an empty one, and must never be drawn as one.
  // Without this gate a landlord whose reads timed out fell straight through to
  // the prospective-renter card below and was told his own properties were a
  // place he might like to live. The rows are [] in both cases; only `unreached`
  // knows the difference, so only `unreached` can keep the page honest (DR-0076).
  // Shown ONLY when there is genuinely nothing to draw — a partial failure still
  // renders the real doors we did get, which beats an error page over real data.
  if (unreached && !doors.length && !rentals.length && !grants.length) {
    return (
      <div className="p-4" style={serif}>
        <div className="border-l-2 border-[#B8860B] bg-white px-3 py-2" role="status">
          <p className="text-[0.8125rem] text-[#1A1815] leading-relaxed">
            <strong>Your properties could not be reached.</strong> This is not an empty
            portfolio — it is a page that did not get an answer, so nothing below it
            would be true. Your records are untouched.
          </p>
          {unreachedWhy.length > 0 ? (
            <div className="mt-2">
              <p className="text-[0.75rem] text-[#5A5751] leading-relaxed mb-1">
                What the database said, so this can be fixed rather than guessed at:
              </p>
              <ul className="text-[0.6875rem] text-[#5A5751] leading-relaxed font-mono">
                {unreachedWhy.map((f) => (
                  <li key={f.what}>
                    <strong>{f.what}</strong>: {f.reason}{f.detail ? ` — ${f.detail}` : ''}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-1 text-[0.75rem] text-[#5A5751] leading-relaxed">
              The reads came back without saying why. Try again, and if it keeps
              happening this needs looking at from the server side.
            </p>
          )}
          {/* THE DEVICE ITSELF MAY BE THE REASON (DR-1199). On 2026-10-21 the
              TV showed this card with every read 'not-reached' while the
              footer read OFFLINE: the app had loaded from its cache and the
              device had no road to the database. Saying so here keeps a
              person from chasing the server for a cable. */}
          {typeof navigator !== 'undefined' && navigator.onLine === false && (
            <p className="mt-2 text-[0.75rem] text-[#5A5751] leading-relaxed" role="status" data-testid="properties-offline">
              This device says it is offline right now, which is why nothing answered. The page answers again when it is back on the network.
            </p>
          )}
          <button
            type="button"
            onClick={() => boot({ show: true })}
            className="mt-2 text-[0.625rem] uppercase tracking-wider underline focus:outline focus:outline-2 focus:outline-[#2F5D50] text-[#2F5D50]"
          >Try again</button>
        </div>
      </div>
    );
  }

  // ...AND A LANDLORD WHO JUST GOT THEIR OWN SPACE (DR-1007). No tenancy, no
  // door, no grant — and the owner of a landlord-type space. The places to
  // live are not theirs to be offered; the empty board with Add a door is.
  if (!doors.length && !rentals.length && !grants.length && !seatIsOwner(seat)) {
    return <>{me && !lens && <><YourApplications signedIn /><MyHomeAsk onIn={boot} /></>}<PlacesToLive vacancies={vacancies} claim={claim} reviewer={lens} /></>;
  }

  return (
    <div className="p-1">
      {notice && <div className="mb-2 px-3 py-2 border text-xs text-[#2F5D50]" style={{ ...serif, borderColor: ACCENT }} role="status">{notice}</div>}

      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className="text-[0.625rem] uppercase tracking-[0.25em] font-semibold text-[#2F5D50]">{face.label}</span>
        {/* EVERY DOOR, BY THE BOARD'S NAME (DR-0978). Darrell, 2026-10-12: a
            screenshot of this picker holding two doors under "Your doors (12)".
            It listed TENANCIES, and only two of the twelve doors have one. Whoever
            can read the doors picks from all of them, in the board's order; a
            tenant (who reads no doors) still picks among their own tenancies. */}
        {/* THEIR DOOR (DR-1199): which of the owner's doors the preview stands
            on. The picker below then shows what that person would see — one
            door, or their one tenancy — never the owner's whole board. */}
        {preview && rawRentals.length > 1 && (
          <label className="text-xs text-[#5A5751] flex items-center gap-1" style={serif}>Their door
            <select
              value={preview.rental ? preview.rental.id : ''}
              onChange={(e) => setPreviewDoor(e.target.value)}
              className="text-xs border border-[#E8E4DC] px-2 py-1 bg-white min-h-[36px] focus:outline focus:outline-2 focus:outline-[#2F5D50]"
              aria-label="Which door they are on"
              data-testid="preview-door"
            >
              {doorPickerOptions(rawRentals).map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
            </select>
          </label>
        )}
        {doorChoices.length > 1 || (seesEvery && doorChoices.length) ? (
          <select
            // STRAIGHT TO ITS PICTURES (DR-0985). Darrell, 2026-10-13, on this
            // picker: "the drop down doesn't go directly to that page... it
            // should right?" -- "Defaulting to the pictures tab" -- "A faster
            // way to get to the same thing as going down the list in the screen
            // to see the image first". A face with no Pictures tab keeps its
            // own landing tab.
            value={every ? 'every' : doorChoiceValue} onChange={(e) => {
              if (e.target.value === 'every') { setEvery(true); return; }
              setActiveId(e.target.value);
              setTab(face.tabs.some((t) => t.id === 'gallery' && !t.locked) ? 'gallery' : '');
            }}
            className="text-xs border border-[#E8E4DC] px-2 py-1 bg-white" style={serif} aria-label="Choose a door"
            data-testid="door-picker"
          >
            {/* A picker with nothing chosen shows its first line; it must not say one was. */}
            {!every && !doorChoiceValue && <option value="">Choose a home</option>}
            {seesEvery && <option value="every">Every property</option>}
            {doorChoices.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
          </select>
        ) : (
          <span className="text-xs text-[#1A1815]" style={serif}>
            {[activeDoor?.property_label, activeDoor?.unit_label].filter(Boolean).join(' · ') || activeDoor?.rental_ref}
          </span>
        )}
      </div>

      {!preview && (role === 'owner' || role === 'manager') && activeTab !== 'applications' && surface === 'door' && <RentalsWaiting everyHome onOpen={() => setTab('applications')} />}
      <div className="flex flex-wrap gap-1 mb-3">
        {/* DR-1627: this face's places as one sheet; door only, PoeTech's own menu lists Properties. */ surface === 'door' && <DoorMapButton appName="Poe Properties" groups={doorMapGroup('Poe Properties', face.tabs, activeTab, { icon: 'home' })} onGo={(it) => setTab(it.id)} />}
        {face.tabs.map((t) => (
          <Btn key={t.id} tone={!every && activeTab === t.id ? 'primary' : 'ghost'} aria-current={!every && activeTab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
            {t.label}{t.locked ? ' · locked' : ''}
          </Btn>
        ))}{!preview && <AcademyLink />}
      </div>

      {/* SOMETHING WRONG WITH *THIS PAGE* (DR-0901). Darrell, 2026-10-10:
          "Feedback? Should be inside for app issues... workorders for property
          issues... make sense?" — and then the part that makes a report
          actionable: "make sure thr fields and pages are all able to be linked
          to as the page with said issue/s".

          So this is the APP-issue channel, deliberately NOT the work-order
          channel beside it: a broken furnace is a work order, a broken Guest
          ready tab is this. It hands the feedback form the page's own area key
          and the page's own link, so the report arrives already saying where
          it came from instead of "the Poe Properties module" — which was all
          21 of these pages could say until today.

          The shell's side of this is ONE dense prop and nothing else, because
          poe-financial-mvp-v28.jsx is frozen at 5302 lines (DR-0078 cutover,
          monolith-budget-guard). The first cut of this change spread that prop
          and the modal's over four lines each with a comment, grew the shell by
          6, and the guard caught it — correctly: the freeze exists so new
          capability lands in a module, and six lines of MY comment in the
          frozen shell is exactly the drift it watches for. So the reasoning
          lives here, next to the code it explains, and the shell carries only
          the wiring.

          Shown only where the family's feedback channel actually exists. The
          Poe Properties door mounts this same module for TENANTS and 1099
          WORKERS, and that channel's writer enrols the author into the
          'poe-family' instance (lib/feedback-sync.js, ensureTenantMembership)
          — so showing it there would quietly make a tenant a member of the
          family's space to report a typo. That is a tenancy boundary, not a
          layout question, and it is left for its own decision rather than
          crossed here. re-review: 2026-10-24. */}
      {onFeedback && (
        <div className="mb-3">
          <button
            type="button"
            data-testid="properties-report-page"
            onClick={() => onFeedback(areaKeyFor(activeTab), {
              page: describeAddress(address, { doorName: activeDoorName }),
              link: linkToAddress(
                typeof window === 'undefined' ? {} : {
                  origin: window.location.origin,
                  pathname: window.location.pathname,
                  search: window.location.search,
                },
                address,
              ),
            })}
            className="text-[0.625rem] uppercase tracking-wider px-2 py-1 border border-[#E8E4DC] text-[#6B665E] hover:text-[#2F5D50] focus:outline-none focus:ring-2 focus:ring-[#2F5D50]"
            style={serif}
          >
            Something&rsquo;s wrong with this page
          </button>
          <span className="text-[0.625rem] text-[#6B665E] ml-2" style={serif} data-testid="properties-page-name">
            {describeAddress(address, { doorName: activeDoorName })}
          </span>
        </div>
      )}

      {/* WHICH PROPERTY AM I IN? (Darrell, 2026-08-28: "I can't see which
          property I'm in after selecting a door... it doesn't tie into the
          other tabs or maybe it does.")

          It DID tie in — Rooms, Pictures, Files, Systems and Door history have
          been reading the selected door all along. Nothing on screen ever said
          so, which is the same failure either way: a surface that is right and
          cannot be trusted is not usable. Worse, with nothing named, a landlord
          with eleven doors cannot tell whether he is filing a photograph to
          1003 Koehn or to 805 Prospect — and a wrongly-filed condition photo is
          exactly the evidence a deposit argument turns on.

          So every door-scoped tab now carries the door's name, and says plainly
          when none is chosen instead of rendering an empty surface that looks
          like a property with no rooms. */}
      {!preview && (role === 'owner' || role === 'manager') && <PeopleWhoWrote instanceId={everyInstance} owner={role === 'owner'} onChanged={() => { boot(); refresh(); }} />}
      {!preview && role === 'manager' && <ClosedHomes instanceId={everyInstance} onOpened={(id) => { setActiveId(id); refresh(); }} />}
      {every && seesEvery && (
        <EveryProperty
          instanceId={everyInstance} role={role} me={me}
          homes={rentals.filter((x) => !isOwnHome(x) && x.instance_id === everyInstance).map((x) => ({ id: x.id, home: homeName(x) }))}
          onJob={onEveryHome.job} onNote={onEveryHome.note} onPapers={() => setTab('documents')} invites={invites}
          records={role === 'owner' ? bringRecords : null}
        />
      )}
      {!every && DOOR_SCOPED.has(activeTab) && (
        <DoorContext
          rental={activeRental}
          tenancy={activeDoor}
          data={doorData}
          open={openWork}
          onChange={() => setTab('doors')}
          onGo={(id) => setTab(id)}
          tabs={face.tabs}
          activeTab={activeTab}
          canPick={face.tabs.some((t) => t.id === 'doors')}
          money={role === 'owner' || role === 'manager' ? (activeRental ? money.doors.get(activeRental.id) || { known: false } : null) : null}
        />
      )}

      {tenantFace && seen.vacant && (
        // NOBODY LIVES HERE YET (DR-1167): on a door with no tenant on its
        // record, the tenant's face is empty on every tab, and says why, so
        // the landlord's preview never passes off his own record as theirs.
        <div className="border-l-4 border-[#2F5D50] bg-white p-2 mb-3 text-xs text-[#1A1815]" role="status" data-testid="tenant-face-vacant" style={serif}>
          <strong>Nobody lives at this door yet.</strong> A tenant who moves in starts here with their own lease, messages, payments and work orders, from the day the tenancy becomes theirs. Nothing from before them, and none of your own notes, is part of what they see.
        </div>
      )}

      {(realRole === 'field_worker' || (realRole === 'manager' && activeTab === 'jobs')) && showsMyWork(activeTab, face.tabs.find((t) => t.id === activeTab)?.locked) && (
        <MyWorkOrders jobs={openAssigned(assigned.jobs)} state={assigned.state} canOpen={(j) => [...doors, ...rentals].some((d) => d.id === jobDoorId(j))}
          onOpen={(j) => { setActiveId(jobDoorId(j)); setTab('jobs'); }} post={postJobDoc} onDone={refresh} />
      )}
      {!preview && (realRole === 'field_worker' || (realRole === 'manager' && activeTab === 'jobs')) && showsMyWork(activeTab, face.tabs.find((t) => t.id === activeTab)?.locked) && <><MyWorkInfo instanceId={seat?.instance_id || activeDoor?.instance_id || null} /><MyPayYear /></>}
      {!every && (role === 'owner' || role === 'manager') && ['rent', 'documents', 'people'].includes(activeTab) && activeRental && !isOwnHome(activeRental) && <WhoLivesHere key={activeRental.id} tenancy={activeDoor} rental={activeRental} owner={role === 'owner' && !preview} go={(t) => face.tabs.some((x) => x.id === t && !x.locked) && setTab(t)} onChanged={() => { boot(); refresh(); }} />}
      {!every && activeTab === 'rent' && activeDoor?.id && ['owner', 'manager', 'tenant'].includes(role) && <PaymentRecord key={activeDoor.id} tenancyId={activeDoor.id} landed={typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('rent_payment')} />}
      {(() => {
        if (every && seesEvery) return null; // it is drawn above, and nothing of one home with it
        const current = face.tabs.find((t) => t.id === activeTab);
        if (current?.locked) {
          return <Card title={current.label}><Empty>{current.lockReason}</Empty></Card>;
        }
        switch (activeTab) {
          case 'door': return <><DoorCard door={tenantFace && seen.vacant ? null : activeDoor} vacant={tenantFace && seen.vacant} since={tenantFace ? seen.since : null} />{role === 'tenant' && !seen.vacant && activeDoor && <MyInformation key={activeDoor.id} tenancy={activeDoor} look={previewing} onChanged={boot} />}{role === 'household' && !seen.vacant && activeDoor && <HowToReachMe key={activeDoor.id} tenancyId={activeDoor.id} look={previewing} />}{tenantFace && !previewing && !seen.vacant && activeDoor && <EverythingISent key={`sent-${activeDoor.id}`} tenancyId={activeDoor.id} />}</>;
          // THE PICTURES OF THIS PLACE (DR-1199). The tenant reads no rentals
          // row, so the door's id comes from door_of_my_tenancy (askDoorId),
          // the same lookup the cameras and the wall use; the pictures and
          // rooms are then exactly what 0309 lets this person read.
          case 'pictures': return <DoorPictures rentalId={askDoorId} loadThumb={oneThumb} loadImage={oneImage} allow={preview ? (p) => previewSeesPhoto(viewAs, preview, p) : null} />;
          // The readiness list is keyed by the rental's UUID where there is one
          // (a slug can be renamed; the row's id cannot), and its bedroom groups
          // are the door's REAL rooms — see readiness.js for the full trace.
          case 'readiness': return (
            <ReadinessTab
              boardSlug={readinessBoardSlug(rentalId || rentalRef)}
              boardTitle={homeName(activeRental) || rentalRef || 'This door'}
              rooms={doorData.rooms}
              door={{ id: rentalId, instance_id: activeRental?.instance_id || activeDoor?.instance_id }}
              onAddRoom={role === 'owner' || role === 'manager'
                ? async (row) => { await addRoom(row); loadDoorData(); }
                : null}
            />
          );
          case 'timeline': return (<>{homePeople}
            <TimelineTab
              // The mechanical record joins the door's chronology rather than
              // living off to one side: a furnace replaced between two tenants
              // is part of the same story as the move-out photos around it.
              tenancies={doorData.tenancies}
              events={[...history, ...toTimelineEvents(doorData.systemEvents, doorData.systems)]}
              photos={doorData.photos}
              // The ledger is this tenancy's, against its rent; the door's whole
              // money (every tenant, and none) is on the Rent tab (DR-0903).
              rent={activeDoor ? record.rent.filter((r) => r.tenancy_id === activeDoor.id) : []}
              expectedRent={activeDoor?.monthly_rent ?? null}
              afterChapter={role === 'owner' && !preview ? (id) => <DeleteTenant tenancy={doorData.tenancies.find((t) => t.id === id)} onGone={() => { boot(); refresh(); loadDoorData(); }} /> : null}
            /></>
          );
          case 'gallery': return (
            <GalleryTab
              // A NEW HOME STARTS FRESH (2026-12-24): page 3 of one home was carried to a
              // home with two pages, and pictures waiting on one home to the next.
              key={rentalId || 'none'}
              door={{ id: rentalId, instance_id: activeRental?.instance_id || activeDoor?.instance_id }}
              doorLabel={homeName(activeRental) || activeDoor?.property_label || ''}
              rooms={doorData.rooms} photos={doorData.photos}
              // THE REST OF THE APARTMENT (DR-0963), kept separate so the
              // gallery can say whose they are instead of implying this door
              // owns them.
              sharedPhotos={doorData.sharedPhotos || []}
              sharedDoors={doorData.sharedDoors || []}
              // THIS DOOR'S OWN ORDER of them (DR-0984): Bed B can lead with
              // the bedroom while Bed A leads with the kitchen.
              sharedOrder={doorData.sharedOrder || {}}
              // FROM THE NAS (DR-1002): the archive on the record, the old list as
              // the fallback, and what this door has already filed from it.
              archive={archiveOf(activeRental || { id: rentalId }, rentals, (r) => archives?.channels?.[r.id] || PROPERTY_CHANNELS[r.slug] || '')}
              nasFiled={doorData.nasFiled ?? null}
              onArrangeShared={async (patches) => {
                const instanceId = activeRental?.instance_id || activeDoor?.instance_id;
                const r = await saveDoorPhotoOrder(rentalId, instanceId, patches);
                say(r.ok ? 'Saved for this listing.' : `Not saved: ${r.reason}`);
                loadDoorData(); boot();
              }}
              sharedUnread={(doorData.unreadable || []).includes('the rest of the apartment')}
              // THE BUILDING'S PICTURE POOL (DR-1290): use any picture of the
              // building on this door; 0314 refuses anything outside it.
              buildingPhotos={doorData.buildingPhotos || []}
              buildingDoors={doorData.buildingDoors || []}
              buildingPlaced={doorData.buildingPlaced || {}}
              buildingUnread={(doorData.unreadable || []).includes('the rest of the building')}
              onPlaceBuilding={async (photoId, position) => {
                const instanceId = activeRental?.instance_id || activeDoor?.instance_id;
                const r = await placeBuildingPhoto(rentalId, instanceId, photoId, position);
                say(r.ok ? 'On this door now.' : `Not saved: ${r.reason}`);
                loadDoorData();
                return r;
              }}
              onUnplaceBuilding={async (photoId) => {
                const r = await unplaceBuildingPhoto(rentalId, photoId);
                say(r.ok ? 'Off this door; it stays on its own apartment.' : `Not saved: ${r.reason}`);
                loadDoorData();
                return r;
              }}
              // "I could not read these" is never "there are none" (DR-0946).
              unread={(doorData.unreadable || []).includes('photos')}
              canManage={role === 'owner' || role === 'manager'} actAs={role === 'owner' ? 'landlord' : 'manager'}
              // A 1099 worker delegated "Add job documentation" files pictures
              // to the door he is sent to (0185); he does not arrange or archive.
              canAdd={role === 'owner' || role === 'manager' || (role === 'field_worker' && grants.includes('docs.add'))}
              // The thumbnail when a tile comes into view, the full image when it is
              // opened or needs more pixels. Never in the list (DR-0955).
              loadThumb={oneThumb}
              loadImage={oneImage}
              // RETURNS the result (DR-0907). It used to swallow it, so the
              // gallery could not tell a saved picture from a lost one and
              // cleared its queue either way.
              // SAVE ONLY. The refresh used to live here and ran per picture
              // — twelve bootstraps during one twelve-photo set (DR-0947).
              onAdd={async (row) => {
                const r = await addPhoto(row);
                if (!r.ok) say(`Not saved: ${r.reason}`);
                return r;
              }}
              // Once, when the whole set has been through.
              onDone={async () => { await loadDoorData(); boot(); }}
              onPatch={async (id, patch, { more = false } = {}) => { const r = await patchPhoto(id, patch); if (more && r.ok) return r; say(r.ok ? 'Saved.' : `Not saved: ${r.reason}`); loadDoorData(); boot(); return r; }}
              // One write, one reload, for a whole order of pictures (DR-2308).
              onArrangePhotos={async (ids, start) => { const r = await arrangePhotos(rentalId, ids, start); if (r.ok) { await loadDoorData(); boot(); } return r; }}
              // A room can be made from INSIDE the picture form, so a dropdown
              // with nothing in it is never a dead end (2026-08-28). Same
              // builder and same table as the Rooms tab — one way to make a
              // room, reachable from two places.
              onAddRoom={async (name) => {
                try {
                  const row = buildRoom({
                    instanceId: activeRental?.instance_id || activeDoor?.instance_id,
                    rentalRef: rentalId, name,
                  }, doorData.rooms);
                  const r = await addRoom(row);
                  say(r.ok ? 'Room added.' : `Not saved: ${r.reason}`);
                  loadDoorData();
                  return r.ok ? r.room : null;
                } catch (e) { say(e.message); return null; }
              }}
            />
          );
          case 'files': return (
            <>
            <FilesTab
              door={{ id: rentalId, instance_id: activeRental?.instance_id || activeDoor?.instance_id }}
              tenancies={doorData.tenancies} documents={doorData.documents}
              canManage={role === 'owner' || role === 'manager'} canRemove={role === 'owner'}
              onAdd={async (row) => { const r = await addDocument(row); say(r.ok ? 'Saved.' : `Not saved: ${r.reason}`); loadDoorData(); }}
              onPatch={async (id, patch) => { const r = await patchDocument(id, patch); say(r.ok ? 'Saved.' : `Not saved: ${r.reason}`); loadDoorData(); }}
            />
            {/* Send a paper for signature, countersign it, and see every
                signature with its time (DR-0936). Tenants' own uploads carry
                only their tenancy, so the door's tenancies are read too. */}
            {(role === 'owner' || role === 'manager') && (
              <PapersPanel seat="landlord" rentalId={rentalId} tenancyIds={(doorData.tenancies || []).map((t) => t.id)}
                instanceId={activeRental?.instance_id || activeDoor?.instance_id || null} addEvent={addEvent}
                everyTenant={doors.filter((t) => t.status === 'active' && tenancyHasTenant(t) && t.instance_id === (activeRental?.instance_id || activeDoor?.instance_id))} />
            )}
            </>
          );
          case 'development':
            // BUILDING FROM THE GROUND UP (DR-1166). The projects live in the
            // landlord instance behind the books' wall (0305): the owner's.
            return role === 'owner'
              ? <DevelopmentTab rentals={rawRentals} />
              : (
                <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3">
                  <p className="text-[0.875rem] text-[#1A1815]">Development projects belong to the owner and are not shared with a delegated manager.</p>
                </section>
              );
          case 'energy':
            // THE METER (DR-1098). The owner's record only: a delegated manager
            // is not an instance member, so RLS would hand them an empty list
            // that reads like "no readings". Saying so is the honest state.
            return role === 'owner'
              ? <EnergyTab door={{ id: rentalId, instance_id: activeRental?.instance_id || activeDoor?.instance_id }}
                  canManage canTakeBack
                  doorLabel={homeName(activeRental) || activeDoor?.property_label || ''} />
              : (
                <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3">
                  <p className="text-[0.875rem] text-[#1A1815]">This door{'\u2019'}s meter record belongs to its owner and is not shared with a delegated manager.</p>
                </section>
              );
          case 'systems': return (
            <SystemsTab
              door={{ id: rentalId, instance_id: activeRental?.instance_id || activeDoor?.instance_id }}
              systems={doorData.systems} events={doorData.systemEvents} rooms={doorData.rooms}
              propertyType={activeRental?.property_type === 'multi-family' ? 'apartment'
                : activeRental?.property_type === 'commercial' ? 'commercial' : 'house'}
             
              canManage={role === 'owner' || role === 'manager'}
              onAdd={async (row) => { const r = await addSystem(row); say(r.ok ? 'Saved.' : `Not saved: ${r.reason}`); loadDoorData(); }}
              onPatch={async (id, patch) => { const r = await patchSystem(id, patch); say(r.ok ? 'Saved.' : `Not saved: ${r.reason}`); loadDoorData(); }}
              onEvent={async (row) => { const r = await addSystemEvent(row); say(r.ok ? 'Recorded.' : `Not saved: ${r.reason}`); loadDoorData(); }}
              onSeed={async (rows) => { for (const row of rows) await addSystem(row); say(`Added ${rows.length}.`); loadDoorData(); }}
              photos={doorData.photos}
              doorLabel={homeName(activeRental) || activeDoor?.property_label || ''}
              loadThumb={oneThumb}
              loadImage={oneImage}
              onAddPictures={async (rows) => {
                let bad = null;
                for (const row of rows) { const r = await addPhoto(row); if (!r.ok) { bad = r; break; } }
                loadDoorData();
                return bad || { ok: true };
              }}
            />
          );
          case 'rooms': return (
            <RoomsTab
              door={{ id: rentalId, instance_id: activeRental?.instance_id || activeDoor?.instance_id }}
              rooms={doorData.rooms} photos={doorData.photos}
              canManage={role === 'owner' || role === 'manager'} canRemove={role === 'owner'}
              onAdd={async (row) => { const r = await addRoom(row); loadDoorData(); return r; }}
              onPatch={async (id, patch) => { const r = await patchRoom(id, patch); loadDoorData(); return r; }}
            />
          );
          case 'overview': return <PortfolioTab rentals={role === 'owner' ? rentals : rentals.filter((r) => !isOwnHome(r))} tenancies={doors} strict={Boolean(preview)} onOpen={(id, to) => { setActiveId(id); setTab(face.tabs.some((t) => t.id === to && !t.locked) ? to : 'history'); }} />; // every door at once (DR-1530)
          case 'doors': return (
            <>
              <DoorsBoard
                rentals={rentals} tenancies={doors}
                knownBuildings={rentals} archives={archives.channels}
                canManage={role === 'owner' || role === 'manager'} canRemove={role === 'owner'}
                money={role === 'owner' || role === 'manager' ? money : null}
                loadThumb={oneThumb}
                loadImage={oneImage}
                // A tenancy id opens the relationship record; a rentals id (a
                // door with nobody in it, which is every door on this account
                // today) opens the door's own chronology, which is the surface
                // that actually has something to show for it.
                onPick={(id) => { setActiveId(id); setTab(doors.some((d) => d.id === id) ? 'history' : 'timeline'); }}
                photos={doorPhotos}
                photoOrders={photoOrders}
                onStart={startTenancy}
                onListing={setListing}
                onListingSaved={(rental, patch) => { announceRentalChange({ slug: rental.slug || null, uuid: rental.id, patch }); boot(); }}
                onEditTenancy={editTenancy}
                onEditRental={editRental}
                onAddRental={role === 'owner' ? addDoor : null}
                onArrange={arrangeDoor}
              />
              {rentals.length === 0 && bringRecords}
              {/* The tenancy list and the staged drafts are the landlord's
                  desk; a worker sees the doors above and nothing of the leases. */}
              {(role === 'owner' || role === 'manager') && (
                <DoorsTab
                  doors={doors} staged={staged}
                  onPick={(id) => { setActiveId(id); setTab('history'); }}
                  onConfirmDraft={confirmStaged}
                />
              )}
            </>
          );
          case 'work': case 'jobs': case 'board':
            // A 1099 worker walking a door files what he sees (a short stay
            // between guests, the fan, the stain) on a door he was granted
            // (0260's door arm). On a tenancy he documents; he does not file.
            return (
              <>
              <WorkTab
                door={workDoor} place={workDoor} requests={seen.requests} open={openWork} docs={seen.docs} role={role}
                mine={role === 'field_worker' || activeTab === 'jobs' ? myJobs(openWork, { userId: me, label: myLabel }) : null}
                workers={workers} notes={seen.notes} onTold={refresh}
                canFile={role !== 'field_worker' || Boolean(workDoor && workDoor.rentalId)} canManage={role === 'owner' || role === 'manager'}
                onFile={submitWorkOrder} onStatus={async (id, s) => { await setWorkOrderStatus(id, s); refresh(); }}
                onAssign={async (id, label) => {
                  const w = workers.find((x) => x.name === label);
                  await assignWorkOrder(id, { assignedTo: w ? w.userId : null, assignedToLabel: label });
                  refresh();
                }}
                onDocument={documentJob}
                onPicture={async (id, files, note) => {
                  let n = 0;
                  for (const f of [].concat(files || [])) { const r = await attachPicture(id, f, note); if (r && r.ok) n += 1; }
                  if (n) { say(`${n} picture${n === 1 ? '' : 's'} added to the job.`); refresh(); }
                }}
                onVideo={async (id, file, note) => { const r = await attachVideo(id, file, note); if (r.ok) { say('Video added to the job.'); refresh(); } }}
                onProof={async (id, proof) => { const r = await setWorkOrderProof(id, proof); say(r.ok ? 'Proof requirement saved.' : `Not saved: ${r.reason}`); refresh(); }}
              />
              {/* The guest card (DR-0898): the family opens it per door, so a
                  guest in a short stay can report a problem with no account. */}
              {role === 'owner' && activeRental ? <GuestLinkCard rental={activeRental} /> : null}
              {(role === 'owner' || role === 'manager') && !preview ? <WhoFixedWhat rentals={rentals} /> : null}
              </>
            );
          case 'document':
            return <DocumentTab requests={openWork} onDocument={documentJob} />;
          case 'dispatch':
            return <DispatchTab door={activeDoor} rental={activeRental} open={openWork} workers={workers} onDispatch={dispatchJob} />;
          case 'thread':
            return <ThreadTab messages={seen.messages} notIn={(role === 'owner' || role === 'manager') && activeDoor && !activeDoor.tenant_user_id && activeDoor.tenant_name ? activeDoor.tenant_name : ''} names={speakerNames} me={preview ? null : me} toTeam={role === 'field_worker'} tenant={role === 'tenant'} onSend={role === 'field_worker' ? addNote : sendMessage}
              unread={unreadNote(record.unreadable)} />;
          case 'history':
            return <>{homePeople}<HistoryTab history={history} onNote={addNote} family={role === 'owner'}
              unread={unreadNote(record.unreadable)} unseen={unseenByThisFace(role, grants, { since: seen.since })} /></>;
          case 'rent':
            return (
              <RentTab
                rent={seen.rent} door={activeDoor} role={role} face={face} booksAvailable={!!books}
                changes={changes} instanceId={workDoor?.instanceId || null}
                money={activeRental ? money.doors.get(activeRental.id) || doorMoneyNone : null}
                doorLabel={homeName(activeRental) || activeDoor?.property_label || 'this door'}
                onRecordReceived={workDoor ? async (row) => {
                  // "How to add payments to the historical events?" (DR-0903):
                  // money the family received, on the door, tenant or not, on
                  // the day it came. Confirmed as written — they would confirm it.
                  const tenantOnDoor = activeDoor && (activeDoor.tenant_name || activeDoor.tenant_user_id) ? activeDoor.id : null;
                  const res = await recordRent({
                    instanceId: workDoor.instanceId, tenancyId: tenantOnDoor, rentalId: workDoor.rentalId,
                    amount: row.amount, forPeriod: row.for_period, method: row.method, memo: row.memo,
                    paidOn: row.paid_on, role: realRole === 'owner' ? 'landlord' : 'manager', status: 'confirmed',
                  });
                  refresh();
                  return res;
                } : null}
                onReport={async (row) => {
                  // "I'm paying" (DR-0899): the record, with what was due, what
                  // remains, the promise and this device's clock, is written
                  // BEFORE the tenant is handed to Cash App / Venmo.
                  if (!activeDoor) return { ok: false, reason: 'no door' };
                  const res = await recordRent({
                    instanceId: activeDoor.instance_id, tenancyId: activeDoor.id, amount: row.amount, forPeriod: row.for_period,
                    method: row.method, memo: row.memo, role: 'tenant', status: 'reported', part: row,
                  });
                  refresh();
                  return res;
                }}
                onConfirm={async (id) => { await confirmRent(id); refresh(); }}
                onPost={postRentToBooks}
              />
            );
          case 'notices':
            return (
              <Card title="Notices">
                {seen.notices.length === 0 ? <Empty>Nothing posted.</Empty> : seen.notices.map((n) => (
                  <div key={n.id} className="border-b border-[#F0EDE6] py-2">
                    <div className="text-sm text-[#1A1815]" style={serif}>{n.title}</div>
                    {n.body && <div className="text-xs text-[#5A5751]" style={serif}>{n.body}</div>}
                    <div className="text-[0.625rem] text-[#6B665E]">{when(n.posted_at)}</div>
                  </div>
                ))}
              </Card>
            );
          case 'documents':
            return <>{role === 'owner' && <div className="mb-3 text-sm" data-testid="documents-to-applications">Looking for an application, or a form to send? <button type="button" className="underline min-h-[44px] text-[#2F5D50] focus:outline focus:outline-2" onClick={() => setTab('applications')}>Open Applications</button></div>}<DocumentsDesk key={rentalId || activeDoor?.id || 'none'} rental={activeRental} rentals={rentals} tenancy={activeDoor} workers={workers} requests={seen.requests} canEditLease={role === 'owner' && !preview} onFiled={(m) => { say(m); loadDoorData(); boot(); }} /></>;
          case 'papers':
            return <PapersPanel seat="tenant" tenancyId={tenancyHasTenant(activeDoor) ? activeDoor.id : null} instanceId={activeDoor?.instance_id || null} />;
          case 'wall':
            // THE LIFE WALL (DR-1010): the family's desk for this door; for a
            // tenant or household member, the share form and what they shared
            // (the door's id comes from door_of_my_tenancy).
            return (role === 'owner' || role === 'manager')
              ? <StayWallDesk rentalId={rentalId} instanceId={activeRental?.instance_id || activeDoor?.instance_id || null} canAttest={role === 'owner'} />
              : <StayWallMine rentalId={askDoorId} />;
          case 'plan':
            return <PlanTab />;
          case 'stays':
            return <StayDesk instanceId={(activeRental || activeDoor)?.instance_id || null} rentalId={activeRental?.id || null} />;
          case 'cameras':
            // THE CAMERAS AT THIS DOOR (DR-0841): the landlord shares, the
            // household watches, on a grant the NAS minted for this door.
            return (role === 'owner' || role === 'manager')
              ? <DoorCamerasTab door={activeDoor} place={activeDoor || activeRental} role={role}
                people={peopleOnDoor(invites, { instanceId: (activeDoor || activeRental)?.instance_id || null, tenancyId: activeDoor?.id || null, scopeRef: activeDoor?.rental_ref || activeRental?.slug || null }).people}
                rentalId={activeRental?.id || null} instanceId={(activeRental || activeDoor)?.instance_id || null}
                onChange={async (patch) => {
                  // The porch camera of a vacant unit is still shareable — make
                  // the unit record first if it is missing (DR-0870).
                  const d = await ensureDoor();
                  if (!d.ok) return { ok: false, reason: WHY_NO_DOOR[d.reason] || d.reason };
                  const w = await setDoorCameraGrant(d.door.id, patch);
                  if (w.ok) { boot(); refresh(); }
                  return w;
                }} />
              : <TenantCamerasTab door={activeDoor} renderCameras={renderCameras}
                  rentalId={askDoorId} instanceId={(activeRental || activeDoor)?.instance_id || null}
                  me={me} myName={role === 'tenant' ? activeDoor?.tenant_name || '' : ''} role={role} />;
          case 'calendar': return <LiveCalendar id="properties" title="Homes calendar" only={onlyHomes} placeOk={notChurch} area="properties" />; // DR-2618
          case 'applications': return (<><ApplicationsTab rentals={rentals} instanceId={seat?.instance_id || null} tenancies={doors} canBringIn={role === 'owner'} onMovedIn={() => { boot(); refresh(); }} />{(role === 'owner' || (role === 'manager' && grants.includes('notice.post'))) && <TenantForms owner={role === 'owner'} rentals={rentals} doors={doors} invites={invites} onChanged={refresh} />}</>); // DR-2119, DR-2246
          case 'people':
            return (<>
              <PeopleTabWithAccounts owner={role === 'owner'} instanceId={(activeDoor || activeRental)?.instance_id || seat?.instance_id || null} say={say} refresh={refresh} door={activeDoor} place={activeDoor || activeRental} invites={invites}
              onInvite={async (payload) => {
                // A vacant unit can have a 1099 worker on it long before it has
                // a tenant — make the unit record if it is missing (DR-0870).
                if (payload.everywhere) { // a manager of every rental needs no door (DR-2473)
                  const at = (activeDoor || activeRental)?.instance_id || seat?.instance_id;
                  const all = await inviteToProperties({ ...payload, instanceId: at, tenancyId: null, scopeRef: '*' });
                  say(all.ok ? `${payload.displayName} is on every rental, the moment they sign in with that number or email.` : `Not saved: ${/duplicate|unique/i.test(String(all.error || '')) ? 'they are on the list already' : all.reason}`);
                  if (all.ok) refresh();
                  return;
                }
                const d = payload.roleLabel === 'tenant' ? await doorForTenant(payload) : await ensureDoor();
                if (!d.ok) { say(WHY_NO_DOOR[d.reason] || `Not written: ${d.reason}`); return; }
                const res = await inviteToProperties({
                  ...payload, instanceId: d.door.instance_id,
                  tenancyId: d.door.id, scopeRef: d.door.rental_ref,
                });
                // Name the PERSON, and the contact they were actually invited
                // by. This said "Invitation written for ." on every phone
                // invite — payload.email is empty on that path.
                const who = payload.displayName || payload.email || formatPhone(payload.phone) || 'them';
                const howIn = payload.phone ? 'with that cell number' : `to ${payload.email}`;
                say(res.ok ? `${who} is on this door. They get access the moment they sign in ${howIn}.` : `Not written: ${res.reason === 'no-capabilities' ? 'check at least one thing they may do' : res.reason}`);
                if (res.ok) refresh();
              }}
              onRevoke={role !== 'owner' ? null : async (person) => {
                const res = await revokeInvite(person.ids);
                say(res.ok ? `${person.name} no longer has access to this door. If you gave them cameras, take those back on the Cameras tab.` : `Not removed: ${res.reason}`);
                if (res.ok) refresh();
              }}
              onRestore={role !== 'owner' ? null : async (person) => {
                const res = await giveAccessBack(person.ids);
                say(res.ok ? `${person.name} has their access back.` : `Not given back: ${res.reason}`);
                if (res.ok) refresh();
              }}
              onCapabilities={role !== 'owner' ? null : async (person, caps, { role: as = person.roleLabel, name = '' } = {}) => {
                const res = await setPropertyRole(person.roleIds, as, caps, name);
                say(res.ok ? `Saved: what ${name || person.name} may do${person.everywhere ? ' on every rental' : ' on this door'}.` : `Not saved: ${res.reason === 'no-capabilities' ? 'check at least one thing, or take away their access' : res.reason}`);
                if (res.ok) refresh();
                return res;
              }} />
              {/* WHO SEES WHAT (DR-1198): the evaluated matrix, read where
                  people are invited, one face at a time. */}
              {role === 'owner' && !preview && <TeamActivity invites={invites} />} {role === 'owner' && !preview && <ManagerHomes instanceId={everyInstance} invites={invites} />} {role === 'owner' && !preview && <HowWeTalk invites={invites} />}
              {(role === 'owner' || role === 'manager') && <AccessMatrix />}
            </>);
          default:
            return null;
        }
      })()}
    </div>
  );
}

// --- tabs -------------------------------------------------------------------

// The front-door listing shown to anyone who holds neither a tenancy nor an
// owned door — the "places to live," never a blank space (Darrell 2026-08-27).
// Address, unit, rent, and availability only; the public RPC is column-safe (no
// tenant name, no mortgage), so it is safe for a prospective renter and a
// non-user alike, and the street address is handed over by a person, not here.
function PlacesToLive({ vacancies = [], claim, onSignIn = null, reviewer = false }) {
  // ==========================================================================
  // THE STOREFRONT. Darrell, 2026-08-28: "It should have the Apartments shown
  // in the Properties Tab... like the MooreDivahs App has except this is places
  // to live... without an account!!!!!!!!!"
  //
  // So: a browsable catalogue with PICTURES, the way a shop shows its goods —
  // not the text list this was. Someone looking for a place should be able to
  // look at the place.
  //
  // WITHOUT AN ACCOUNT IS THE WHOLE POINT and nothing here weakens it. Every
  // row comes from public_vacancies(), which anon may execute and which returns
  // no street address, no tenant, no mortgage. The photographs come from
  // public_vacancy_photos() (0154), which returns ONLY kind='listing' and only
  // for a door that is advertised and free — a move-out condition set of
  // somebody's home cannot come through it whatever it is asked for. Applying
  // still needs no account either (0152). The account is for taking the place,
  // never for looking at it.
  // ==========================================================================
  const notEnabled = claim && claim.ok === false && claim.reason === 'not-enabled-yet';
  // ONE READING OF THE ROW FOR EVERY DOOR (DR-1236): this tab, the branded
  // door and the PoeTech front door all read vacancyUnits(); the third copy
  // of this mapping was the one that never named rentalId, so its cards
  // never asked for their pictures.
  const rows = vacancyUnits(vacancies);

  return (
    <div className="p-1">
      <Card title="Poe Properties — Places to Live">
        {/* THE HONEST LINE (DR-1240): the steward reviewing as a user is never
            left thinking a stranger sees his doors. His are hidden; this is
            the face a person with no invite gets. */}
        {reviewer && (
          <p className="text-[0.75rem] text-[#5A5751] mb-2" style={serif} role="status" data-testid="properties-reviewer-lens">
            {reviewerLensLine('doors')}
          </p>
        )}
        {rows.length > 0 ? (
          <>
            <p className="text-sm text-[#1A1815] mb-1" style={serif}>
              {rows.length} {rows.length === 1 ? 'place' : 'places'} available. No account needed to look.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-2">
              {rows.map((r) => <VacancyCard key={r.id} unit={r} preview={Boolean(reviewer)} />)}
            </ul>
            {/* LIFE AT 805 (DR-1010): the building's wall under its cards. */}
            <LifeWall shelfIds={rows.map((r) => r.rentalId || r.id)} />
            {/* The blanket claim is gone. It was false on every door (display_name
                IS the street), and it is now a per-card fact the database
                enforces, printed on the cards that actually hold it back. */}
            <p className="text-[0.625rem] text-[#6B665E] mt-3" style={serif}>
              Each card says whether its address is shown or shared when you apply.
            </p>
            <SignInInvite onSignIn={onSignIn} />
          </>
        ) : (
          <>
            <p className="text-sm text-[#1A1815] mb-2" style={serif}>Places to live, coming to this door.</p>
            <Empty>
              {notEnabled
                ? 'Listings turn on once this database is switched on. Nothing is missing on your end.'
                : 'Openings are posted here as they come available. If a landlord invited you by your email or cell number, sign in and your place will be here.'}
            </Empty>
            <SignInInvite onSignIn={onSignIn} />
          </>
        )}
      </Card>
    </div>
  );
}

/**
 * "login to create an account... so a login button so they know they can... no
 * need just to look through the possibilities" (Darrell, 2026-08-28).
 *
 * Two things at once, and the order matters. Looking is free and stays free —
 * nothing above this line asked anybody who they were. But a person who has
 * decided they want one of these places should not have to guess whether an
 * account is even possible; an invisible option is the same as no option. So
 * the way in is on the page, plainly, and plainly OPTIONAL.
 *
 * Renders nothing at all when there is no sign-in handler (inside PoeTech the
 * reader is already signed in, and a login button there is just noise).
 */
function SignInInvite({ onSignIn }) {
  if (!onSignIn) return null;
  return (
    <div className="mt-3 border-t border-[#F0EDE6] pt-3">
      <p className="text-[0.8125rem] text-[#1A1815] leading-relaxed" style={serif}>
        <strong>Looking is free — no account needed.</strong> You only need one to apply for a lease
        or a short stay, or to see your own place if you already live in one of ours.
      </p>
      <button
        type="button"
        onClick={onSignIn}
        className="mt-2 text-[0.625rem] uppercase tracking-wider px-3 py-2 min-h-[36px] border bg-white text-[#2F5D50]"
        style={{ borderColor: ACCENT }}
      >Sign in or create an account</button>
    </div>
  );
}


function DoorCard({ door, vacant = false, since = null }) {
  if (vacant) return <Card title="My place"><Empty>No tenancy on this door yet, so there is no lease to show. The tenant who moves in sees their own lease dates, rent and papers here.</Empty></Card>;
  if (!door) return null;
  return (
    <Card title="My place">
      {since && <Empty>{`Your tenancy's record begins ${String(since).slice(0, 10)}. Your lease and every paper filed to it are under Documents.`}</Empty>}
      <dl className="text-xs" style={serif}>
        <div className="flex justify-between border-b border-[#F0EDE6] py-1"><dt className="text-[#5A5751]">Address</dt><dd className="text-[#1A1815]">{[door.property_label, door.unit_label].filter(Boolean).join(' · ')}</dd></div>
        <div className="flex justify-between border-b border-[#F0EDE6] py-1"><dt className="text-[#5A5751]">Lease</dt><dd className="text-[#1A1815]">{door.lease_start || '—'} → {door.lease_end || '—'}</dd></div>
        <div className="flex justify-between border-b border-[#F0EDE6] py-1"><dt className="text-[#5A5751]">Monthly rent</dt><dd className="text-[#1A1815]">${Number(door.monthly_rent || 0).toFixed(2)}</dd></div>
        <div className="flex justify-between py-1"><dt className="text-[#5A5751]">Status</dt><dd className="text-[#1A1815]">{door.status}</dd></div>
      </dl>
    </Card>
  );
}

/**
 * Drafts read from the family's OWN records, waiting on a human. Every value
 * shows where it came from, and nothing here has been written: confirming is
 * what writes a tenancy (staging.js refuses an unconfirmed draft outright).
 */
function StagedDrafts({ staged, doors, onConfirm }) {
  const [chosen, setChosen] = useState({});
  if (!staged || !staged.length) return null;
  return (
    <Card title={`From your records (${staged.length})`}>
      <Empty>Read from your own files — nothing is saved until you confirm it, and a blank field means the record did not say.</Empty>
      {staged.map((s, i) => (
        <div key={`${s.draft.tenantName}-${i}`} className="border-b border-[#F0EDE6] py-2">
          <div className="text-sm text-[#1A1815]" style={serif}>{s.draft.tenantName}</div>
          <div className="text-xs text-[#5A5751]" style={serif}>
            {s.draft.leaseStart || 'no start date'} → {s.draft.leaseEnd || 'no end date'}
            {s.draft.monthlyRent ? ` · $${s.draft.monthlyRent}/mo` : ' · rent not stated'}
          </div>
          {s.missing.length > 0 && (
            <div className="text-[0.625rem] text-[#6B665E]">Not in the record: {s.missing.join(', ')}</div>
          )}
          {s.notes.map((n, j) => (
            <div key={j} className="text-[0.625rem] text-[#6B665E]">{n}</div>
          ))}
          <div className="flex flex-wrap items-center gap-1 mt-2">
            <select
              value={chosen[i] || ''} onChange={(e) => setChosen((p) => ({ ...p, [i]: e.target.value }))}
              aria-label={`Which door is ${s.draft.tenantName}'s?`}
              className="text-xs border border-[#E8E4DC] px-2 py-1 bg-white" style={serif}
            >
              <option value="">Which door?</option>
              {doors.map((d) => (
                <option key={d.id} value={d.rental_ref || d.id}>{[d.property_label, d.unit_label].filter(Boolean).join(' · ') || d.rental_ref}</option>
              ))}
            </select>
            <Btn tone="primary" disabled={!chosen[i]} onClick={() => onConfirm(s, chosen[i])}>Confirm</Btn>
          </div>
        </div>
      ))}
    </Card>
  );
}

function DoorsTab({ doors, onPick, staged, onConfirmDraft }) {
  return (
    <>
    <StagedDrafts staged={staged} doors={doors} onConfirm={onConfirmDraft} />
    <Card title={`Doors (${doors.length})`}>
      {doors.map((d) => (
        <button key={d.id} type="button" onClick={() => onPick(d.id)}
          className="w-full text-left border-b border-[#F0EDE6] py-2 hover:bg-[#FAF8F4]">
          <div className="text-sm text-[#1A1815]" style={serif}>{[d.property_label, d.unit_label].filter(Boolean).join(' · ')}</div>
          <div className="text-xs text-[#5A5751]" style={serif}>{d.tenant_name || 'No tenant on record'} · ${Number(d.monthly_rent || 0).toFixed(0)}/mo · {d.status}</div>
        </button>
      ))}
    </Card>
    </>
  );
}

/** A job's video, fetched only when someone opens it (the list never carries the bytes). */
function JobVideo({ docId }) {
  const [src, setSrc] = useState(null);
  const [state, setState] = useState('');
  if (src) return <video src={src} controls playsInline className="block mt-1 max-h-64 max-w-full border border-[#E8E4DC]" />;
  return (
    <button type="button" className="block mt-1 text-[0.625rem] uppercase tracking-wider underline text-[#2F5D50] focus:outline focus:outline-2 focus:outline-[#2F5D50]"
      onClick={async () => { setState('Loading…'); const r = await loadJobVideo(docId); if (r.ok && r.video) setSrc(r.video); else setState('The video could not be loaded.'); }}>
      {state || 'Play the video'}
    </button>
  );
}

/** The family's proof setting on one job (DR-0937). */
function ProofSetting({ request, onProof }) {
  const [note, setNote] = useState(request.proof_note || '');
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <select value={request.proof_required || 'none'} aria-label={`Proof for ${request.title}`}
        onChange={(e) => onProof(request.id, { proofRequired: e.target.value, proofNote: note })}
        className="text-xs border border-[#E8E4DC] px-2 py-1 bg-white" style={serif}>
        {PROOF_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
      {(request.proof_required || 'none') !== 'none' && (
        <>
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="What to show (optional)" aria-label={`What to show for ${request.title}`}
            className="text-xs border border-[#E8E4DC] px-2 py-1 w-48" style={serif} />
          <Btn onClick={() => onProof(request.id, { proofRequired: request.proof_required, proofNote: note })}>Save</Btn>
        </>
      )}
    </span>
  );
}

function WorkTab({ door, place, requests, open, docs, role, canFile, canManage, onFile, onStatus, onAssign, onDocument, onPicture, onVideo, onProof, onTold, notes = [], workers = [], mine = null }) {
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [priority, setPriority] = useState('normal');
  const [pictures, setPictures] = useState([]);
  const [videos, setVideos] = useState([]);
  const addPics = (e) => { const fs = Array.from((e.target.files) || []); if (fs.length) setPictures((p) => [...p, ...fs]); e.target.value = ''; };
  const docsFor = (id) => (docs || []).filter((d) => d.request_id === id);
  // A worker sees THEIR jobs on this door (assigned by user id or by the name
  // they were invited under), and is told how many others exist unassigned.
  const list = mine || open;
  const others = mine ? Math.max(0, open.length - mine.length) : 0;
  return (
    <>
      {canFile && (
        <Card title="Report something">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What is wrong?" aria-label="What is wrong"
            className="w-full text-sm border border-[#E8E4DC] px-2 py-2 mb-2" style={serif} />
          <textarea value={detail} onChange={(e) => setDetail(e.target.value)} rows={2} placeholder="Anything that helps (optional)" aria-label="Detail"
            className="w-full text-sm border border-[#E8E4DC] px-2 py-2 mb-2" style={serif} />
          <div className="flex flex-wrap items-center gap-2">
            <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="How urgent"
              className="text-xs border border-[#E8E4DC] px-2 py-1 bg-white" style={serif}>
              {PRIORITY.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
            <label className="text-[0.625rem] uppercase tracking-wider px-3 py-2 min-h-[36px] border border-[#E8E4DC] bg-white text-[#1A1815] cursor-pointer inline-flex items-center">
              Take a picture
              <input type="file" accept="image/*" capture="environment" className="sr-only" aria-label="Add a picture to this report" onChange={addPics} />
            </label>
            <label className="text-[0.625rem] uppercase tracking-wider px-3 py-2 min-h-[36px] border border-[#E8E4DC] bg-white text-[#1A1815] cursor-pointer inline-flex items-center">
              Choose pictures
              <input type="file" accept="image/*" multiple className="sr-only" aria-label="Choose pictures for this report" onChange={addPics} />
            </label>
            <label className="text-[0.625rem] uppercase tracking-wider px-3 py-2 min-h-[36px] border border-[#E8E4DC] bg-white text-[#1A1815] cursor-pointer inline-flex items-center">
              {videos.length ? 'Video ready' : 'Add a video'}
              <input type="file" accept="video/*" className="sr-only" aria-label="Add a video to this report" onChange={(e) => { const v = e.target.files && e.target.files[0]; if (v) setVideos([v]); e.target.value = ''; }} />
            </label>
            {pictures.length > 0 && (
              <span className="text-xs text-[#5A5751]" style={serif} data-testid="report-pictures">
                {pictures.length} picture{pictures.length === 1 ? '' : 's'} ready
                <button type="button" className="ml-1 underline focus:outline focus:outline-2 focus:outline-[#2F5D50]" onClick={() => setPictures([])}>clear</button>
              </span>
            )}
            <Btn tone="primary" disabled={!title.trim() || !(door || place)}
              onClick={() => { onFile({ title, detail, priority, pictures, videos }); setVideos([]); setTitle(''); setDetail(''); setPriority('normal'); setPictures([]); }}>
              File it
            </Btn>
          </div>
          {/* A dead button that does not say why is the defect Darrell met on
              2026-10-10 — a filled-in work order and nothing happening. */}
          {(!title.trim() || !place) && (
            <p className="text-xs text-[#8A6510] mt-2" style={serif} data-testid="file-blocked">
              {!place ? 'Pick one of your properties first.' : 'Say what is wrong, and this will send.'}
            </p>
          )}
        </Card>
      )}
      <Card title={mine ? `My jobs (${list.length})` : `Open (${list.length})`}>
        {mine && others > 0 ? <Empty>{others} other open work order{others === 1 ? '' : 's'} on this door {others === 1 ? 'is' : 'are'} not assigned to you.</Empty> : null}
        {list.length === 0 ? <Empty>{mine ? 'Nothing assigned to you on this door right now.' : 'Nothing open right now.'}</Empty> : list.map((r) => (
          <div key={r.id} className="border-b border-[#F0EDE6] py-2">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm text-[#1A1815]" style={serif}>{r.title}</span>
              <span className="text-[0.625rem] uppercase tracking-wider text-[#5A5751]">{r.status}</span>
            </div>
            {r.detail && <div className="text-xs text-[#5A5751]" style={serif}>{r.detail}</div>}
            {proofNotice(r) && (
              <div className="text-xs text-[#1A1815] border-l-2 border-[#2F5D50] pl-2 mt-1" style={serif} data-testid="proof-notice">{proofNotice(r)}</div>
            )}
            {proofState(r, docs).line && (
              <div className={`text-[0.6875rem] mt-1 ${proofState(r, docs).payable ? 'text-[#2F5D50] font-semibold' : 'text-[#5A5751]'}`} style={serif} data-testid="proof-state">
                {proofState(r, docs).line}
              </div>
            )}
            <div className="text-[0.625rem] text-[#6B665E]">{when(r.created_at)}{r.assigned_to_label ? ` · assigned to ${r.assigned_to_label}` : ''}</div>
            {docsFor(r.id).map((d) => (
              <div key={d.id} className="text-xs text-[#5A5751] pl-2 border-l-2 border-[#E8E4DC] mt-1" style={serif} data-testid="job-doc">
                {d.outcome === 'fixed' ? 'Fixed' : d.outcome === 'not_fixed' ? `Not fixed — ${FOLLOWUP_LABELS[d.followup] || 'follow-up'}` : d.has_video ? 'Video' : 'Picture'}{d.note ? `: ${d.note}` : ''}
                {d.created_at ? ` · ${when(d.created_at)}` : ''}
                {d.image_data && (
                  <a href={d.image_data} target="_blank" rel="noopener noreferrer" className="block mt-1">
                    <img src={d.image_data} alt={d.note || `Picture on ${r.title}`} className="max-h-32 border border-[#E8E4DC]" loading="lazy" />
                  </a>
                )}
                {d.has_video && <JobVideo docId={d.id} />}
              </div>
            ))}
            {onPicture && (
              <>
                <label className="inline-flex mt-1 text-[0.625rem] uppercase tracking-wider px-2 py-1 border border-[#E8E4DC] bg-white text-[#1A1815] cursor-pointer">
                  Take a picture
                  <input type="file" accept="image/*" capture="environment" className="sr-only" aria-label={`Add a picture to ${r.title}`}
                    onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) onPicture(r.id, [f], ''); e.target.value = ''; }} />
                </label>
                <label className="inline-flex mt-1 ml-1 text-[0.625rem] uppercase tracking-wider px-2 py-1 border border-[#E8E4DC] bg-white text-[#1A1815] cursor-pointer">
                  Choose pictures
                  <input type="file" accept="image/*" multiple className="sr-only" aria-label={`Choose pictures for ${r.title}`}
                    onChange={(e) => { const fs = Array.from(e.target.files || []); if (fs.length) onPicture(r.id, fs, ''); e.target.value = ''; }} />
                </label>
              </>
            )}
            {onVideo && (
              <label className="inline-flex mt-1 ml-1 text-[0.625rem] uppercase tracking-wider px-2 py-1 border border-[#E8E4DC] bg-white text-[#1A1815] cursor-pointer">
                Add a video
                <input type="file" accept="video/*" className="sr-only" aria-label={`Add a video to ${r.title}`}
                  onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) onVideo(r.id, f, ''); e.target.value = ''; }} />
              </label>
            )}
            {canManage && (
              <div className="flex flex-wrap gap-1 mt-2">
                {(MAINTENANCE_TRANSITIONS[r.status] || []).map((next) => (
                  <Btn key={next} onClick={() => onStatus(r.id, next)}>{next}</Btn>
                ))}
                <AssignRow current={r.assigned_to_label} workers={workers} onAssign={(who) => onAssign(r.id, who)} />
                {onProof && <ProofSetting request={r} onProof={onProof} />}
              </div>
            )}
            {canManage ? (r.tenancy_id ? <TellTheTenant request={r} notes={notes} onDone={onTold} /> : null) : <LastTold request={r} notes={notes} />}
            {canManage && <JobFacts request={r} />}
            {canManage && <JobCrew canPay={role === 'owner'} request={r} workers={workers} onAssign={(p) => onAssign(r.id, p.name)} />}
            {role === 'field_worker' && <DocRow requestId={r.id} onDocument={onDocument} />}
          </div>
        ))}
      </Card>
    </>
  );
}

function AssignRow({ current, onAssign, workers = [] }) {
  const [open, setOpen] = useState(false);
  const [who, setWho] = useState(current || '');
  if (!open) return <Btn onClick={() => setOpen(true)}>{current ? 'Reassign' : 'Assign'}</Btn>;
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {workers.length > 0 && (
        <select value={workers.some((w) => w.name === who) ? who : ''} onChange={(e) => setWho(e.target.value)} aria-label="Pick a worker"
          className="text-xs border border-[#E8E4DC] px-2 py-1 bg-white" style={serif}>
          <option value="">Pick a 1099 worker</option>
          {workers.map((w) => <option key={w.key} value={w.name}>{w.name}</option>)}
        </select>
      )}
      <input
        value={who} onChange={(e) => setWho(e.target.value)} autoFocus={workers.length === 0}
        placeholder={workers.length ? 'or type a name' : "Worker's name"} aria-label="Assign to which worker"
        className="text-xs border border-[#E8E4DC] px-2 py-1 w-36" style={serif}
      />
      <Btn tone="primary" disabled={!who.trim()} onClick={() => { onAssign(who.trim()); setOpen(false); }}>Save</Btn>
      <Btn onClick={() => { setWho(current || ''); setOpen(false); }}>Cancel</Btn>
    </span>
  );
}

function DocRow({ requestId, onDocument }) {
  const [followup, setFollowup] = useState('needs_parts');
  const [note, setNote] = useState('');
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1">
      <Btn tone="primary" onClick={() => onDocument(requestId, 'fixed', null, note)}>Fixed</Btn>
      <select value={followup} onChange={(e) => setFollowup(e.target.value)} aria-label="Why it is not fixed"
        className="text-xs border border-[#E8E4DC] px-2 py-1 bg-white" style={serif}>
        {DOC_FOLLOWUPS.map((f) => <option key={f} value={f}>{FOLLOWUP_LABELS[f]}</option>)}
      </select>
      <Btn onClick={() => onDocument(requestId, 'not_fixed', followup, note)}>Not fixed</Btn>
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)" aria-label="Note"
        className="text-xs border border-[#E8E4DC] px-2 py-1 flex-1 min-w-[8rem]" style={serif} />
    </div>
  );
}

function DocumentTab({ requests, onDocument }) {
  return (
    <Card title="Document a job">
      {requests.length === 0 ? <Empty>No open jobs to document.</Empty> : requests.map((r) => (
        <div key={r.id} className="border-b border-[#F0EDE6] py-2">
          <div className="text-sm text-[#1A1815]" style={serif}>{r.title}</div>
          <DocRow requestId={r.id} onDocument={onDocument} />
        </div>
      ))}
    </Card>
  );
}

function DispatchTab({ door, rental, open, workers = [], onDispatch }) {
  const [pick, setPick] = useState(() => (workers[0] && workers[0].key) || 'other');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  useEffect(() => {
    if (pick !== 'other' && !workers.some((w) => w.key === pick)) setPick((workers[0] && workers[0].key) || 'other');
  }, [workers, pick]);
  const worker = pick === 'other' ? someoneElse(phone, name) : (workers.find((w) => w.key === pick) || null);
  const can = !!(worker && worker.phone);
  const jobs = dispatchable(open);
  return (
    <>
      <Card title="Who does the work">
        {workers.length === 0 && (
          <Empty>No 1099 worker has been invited to this door yet. Invite one under People, or send to a number here.</Empty>
        )}
        <div className="flex flex-wrap items-center gap-2 mt-1">
          <select value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Which worker" data-testid="dispatch-worker"
            className="text-xs border border-[#E8E4DC] px-2 py-2 bg-white" style={serif}>
            {workers.map((w) => (
              <option key={w.key} value={w.key}>{w.name}{w.phone ? ` \u00b7 ${formatPhone(w.phone)}` : ''}{w.claimed ? '' : ' \u00b7 not signed in yet'}</option>
            ))}
            <option value="other">Someone else, by phone</option>
          </select>
          {pick === 'other' && (
            <>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Their name" aria-label="Worker's name"
                className="text-xs border border-[#E8E4DC] px-2 py-2" style={serif} />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" placeholder="Worker's phone" aria-label="Worker's phone"
                className="text-xs border border-[#E8E4DC] px-2 py-2" style={serif} />
            </>
          )}
        </div>
        <p className="text-xs text-[#5A5751] mt-2" style={serif}>
          The text opens in your own messaging app with the job already written; you press send. The moment you tap Text it,
          the work order is assigned to them, marked scheduled, and a note goes on this door’s record naming who was sent.
        </p>
      </Card>
      <Card title={`Jobs to send (${jobs.length})`}>
        {jobs.length === 0 ? <Empty>Nothing open on this door to send. File it under Work board first.</Empty> : jobs.map((r) => {
          const body = dispatchText({ door, rental, request: r });
          return (
            <div key={r.id} className="border-b border-[#F0EDE6] py-2 flex flex-wrap items-center gap-2" data-testid="dispatch-job">
              <span className="text-sm text-[#1A1815] flex-1 min-w-[8rem]" style={serif}>
                {r.title}
                <span className="block text-[0.625rem] text-[#6B665E]">
                  {r.status}{r.assigned_to_label ? ` \u00b7 assigned to ${r.assigned_to_label}` : ' \u00b7 not assigned'}{r.priority && r.priority !== 'normal' ? ` \u00b7 ${r.priority}` : ''}
                </span>
              </span>
              <a href={can ? smsHref(worker.phone, body) : undefined} onClick={(e) => { e.preventDefault(); if (can) onDispatch(r, worker, body); }} data-testid="dispatch-text"
                className={`text-[0.625rem] uppercase tracking-wider px-3 py-2 border focus:outline focus:outline-2 focus:outline-[#2F5D50] ${can ? 'bg-[#2F5D50] text-white border-[#2F5D50]' : 'pointer-events-none opacity-40 border-[#E8E4DC]'}`}>Text it</a>
              <a href={can ? telHref(worker.phone) : undefined} onClick={() => { if (can) onDispatch(r, worker); }}
                className={`text-[0.625rem] uppercase tracking-wider px-3 py-2 border focus:outline focus:outline-2 focus:outline-[#2F5D50] ${can ? 'border-[#E8E4DC] text-[#1A1815]' : 'pointer-events-none opacity-40 border-[#E8E4DC]'}`}>Call</a>
            </div>
          );
        })}
      </Card>
    </>
  );
}

/** Told early, we can work with it (DR-2301). It fills the box; the tenant reads it, changes it and sends it. */
const TELL_US_EARLY = 'My rent may be late. What happened: \nWhat I am doing about it: \nWhen I expect to pay, and how much: ';

export function ThreadTab({ notIn = '', messages, names = null, onSend, unread = null, toTeam = false, me = null, tenant = false }) {
  const [body, setBody] = useState('');
  const [marks, setMark] = useMyMarks(me);
  return (
    <Card title="Messages">
      {unread && <p className="text-xs text-[#9B2C1E] mb-2" style={serif} data-testid="thread-unread">{unread}</p>}
      {notIn && <p className="text-sm text-[#1A1815] border-l-2 border-[#B8860B] pl-2 mb-2" data-testid="thread-not-in">{notIn} is not in the app yet and cannot read this here. Go to Every property, then Tenants in the app, to bring them in.</p>}
      {tenant && me && <RingMyPhone />}
      {tenant && !body && (
        <div className="mb-2" data-testid="tell-us-early">
          <p className="text-sm text-[#1A1815] mb-1">Life has hard times, and we understand that. Tell us early and we can work on it together.</p>
          <Btn onClick={() => setBody(TELL_US_EARLY)}>Rent may be late</Btn>
        </div>
      )}
      {!toTeam && <ReadItOnceMore body={body} />}
      <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={body.includes('\n') ? 5 : 2} placeholder={toTeam ? 'What you saw and checked, and what you are not sure of' : 'Write a message'} aria-label={toTeam ? 'Tell the team' : 'Write a message'}
        className="w-full text-sm border border-[#E8E4DC] px-2 py-2 mb-2" style={serif} />
      <Btn tone="primary" disabled={!body.trim()} onClick={() => { onSend(body); setBody(''); }}>{toTeam ? 'Tell the team' : 'Send'}</Btn>
      {toTeam && <Empty>This goes to Poe Properties, not to the tenant. We find out what is true, make the plan, and tell the tenant ourselves.</Empty>}
      <div className="max-h-80 overflow-y-auto mb-2">
        {messages.length === 0 ? <Empty>No messages yet.</Empty> : latestFirst(messages).map((m) => (
          <div key={m.id} className="border-b border-[#F0EDE6] py-2">
            <div className="text-[0.625rem] uppercase tracking-wider text-[#6B665E]">
              {(names && m.sender_user_id && names.get(m.sender_user_id)) || m.from_role} · {when(m.sent_at)}
            </div>
            <div className="text-sm text-[#1A1815]" style={serif}><MessageWords text={m.body} /></div>
            {me && <MarkMessage message={m} mine={m.sender_user_id === me} marked={marks.has(m.id)} onMarked={setMark} />}
          </div>
        ))}
      </div>
    </Card>
  );
}

function HistoryTab({ history, onNote, unread = null, unseen = [], family = false }) {
  const [body, setBody] = useState('');
  const [familyOnly, setFamilyOnly] = useState(false);
  return (
    <>
      {/* HISTORICAL ACCURACY (DR-0876). This panel says "Everything that has
          happened on this door". When something could not be READ, or this
          face is not PERMITTED to see part of it, the panel says that too —
          otherwise an absence the app created reads as an absence of events,
          and a worker deduces from it. */}
      {unread && (
        <p className="text-xs text-[#9B2C1E] mb-2" style={serif} data-testid="history-unread">{unread}</p>
      )}
      {unseen.length > 0 && (
        <div className="text-xs text-[#5A5751] mb-2" style={serif} data-testid="history-unseen">
          <div className="text-[0.625rem] uppercase tracking-wider text-[#6B665E]">What this history does not include</div>
          {unseen.map((line) => <div key={line}>· {line}</div>)}
        </div>
      )}
      <Card title="Add to the record">
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={2} placeholder={familyOnly ? 'A note only the family reads' : (family ? 'A note for our team. The tenant does not read it' : 'A note for the record')} aria-label="Add a note"
          className="w-full text-sm border border-[#E8E4DC] px-2 py-2 mb-2" style={serif} />
        {family && (
          <label className="flex items-center gap-2 text-xs py-1 mb-1 min-h-[44px]" style={serif}>
            <input type="checkbox" checked={familyOnly} onChange={(e) => setFamilyOnly(e.target.checked)} data-testid="note-family-only" />
            <span>Only the family sees this (not a manager, a 1099 worker or a tenant)</span>
          </label>
        )}
        <Btn tone="primary" disabled={!body.trim()} onClick={() => { onNote(body, family && familyOnly); setBody(''); }}>Add note</Btn>
      </Card>
      <Card title={`History (${history.length})`}>
        {history.length === 0 ? <Empty>Nothing has happened on this door yet.</Empty> : history.map((e) => (
          <div key={`${e.kind}-${e.id}`} className="border-b border-[#F0EDE6] py-2">
            <div className="text-[0.625rem] uppercase tracking-wider text-[#6B665E]">
              {KIND_LABEL[e.kind] || e.kind} · {when(e.at, e.undated)}{e.who ? ` · ${e.who}` : ''}
            </div>
            <div className="text-sm text-[#1A1815]" style={serif}>{e.summary}</div>
          </div>
        ))}
      </Card>
    </>
  );
}

const doorMoneyNone = Object.freeze({ known: false, received: 0, payments: 0, awaiting: 0, awaitingCount: 0, withoutTenant: 0, years: [], months: [] });

function RentTab({ rent, door, role, face, onReport, onConfirm, onPost, booksAvailable, changes = [], instanceId = null, money = null, doorLabel = 'this door', onRecordReceived = null }) {
  const canReport = role === 'tenant';
  const canConfirm = role === 'owner' || face.canWriteRent;
  const family = role === 'owner' || role === 'manager';
  const waiting = unpostedRent(rent);
  // The tenant's balance is THIS tenancy's (an earlier tenant's money is not
  // theirs to have paid); the history below is the door's, whoever paid it.
  const mine = door ? rent.filter((r) => r.tenancy_id === door.id) : [];
  // Newest money first, by the day it came when that is known.
  const history = [...rent].sort((a, b) => String(b.paid_on || b.reported_at || '').localeCompare(String(a.paid_on || a.reported_at || '')));
  const hasTenant = !!(door && (door.tenant_name || door.tenant_user_id));
  return (
    <>
      {canReport && door && <PayRent tenancy={door} rent={mine} onReport={onReport} />}
      {family && money && <DoorMoneyCard summary={money} doorLabel={doorLabel} />}
      {family && (role === 'owner' || face.canWriteRent) && onRecordReceived && (
        <RecordPayment onRecord={onRecordReceived} hasTenancy={hasTenant} tenantName={door?.tenant_name || ''} usual={door?.monthly_rent} />
      )}
      {role === 'owner' && instanceId && <PayeeCard instanceId={instanceId} />}
      <Card title="Payment history">
        {history.length === 0 ? <Empty>No payments recorded yet.</Empty> : history.map((r) => (
          <div key={r.id} className="border-b border-[#F0EDE6] py-2 flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-sm text-[#1A1815]" style={serif}>
              {rentLine(r)}{r.memo ? ` "${r.memo}"` : ''}
              {/* Whose money it was, when it was not this tenancy's. */}
              {family && r.tenancy_id === null && r.rental_id ? ' (no tenant on record)' : family && door && r.tenancy_id && r.tenancy_id !== door.id ? ' (an earlier tenancy)' : ''}
            </span>
            <span className="text-[0.625rem] uppercase tracking-wider text-[#5A5751]">
              {r.status}{r.posted_tx_id ? ' · in the books' : ''}{r.paid_on ? ` · came ${r.paid_on}` : ''} · recorded {when(r.reported_at)}{r.confirmed_at ? ` · confirmed ${when(r.confirmed_at)}` : ''}
            </span>
            {canConfirm && r.status === 'reported' && <Btn onClick={() => onConfirm(r.id)}>Confirm received</Btn>}
            {/* Every change to this payment, to the second (door_events). */}
            {changes.filter((e) => e.subject_id === r.id && e.event !== 'reported').map((e) => (
              <div key={e.id} className="w-full text-[0.6875rem] text-[#5A5751] pl-2 border-l-2 border-[#E8E4DC]" style={serif}>
                {when(e.at)}: {changeSummary(e)}
              </div>
            ))}
          </div>
        ))}
      </Card>
      {face.canPostToBooks && (
        <Card title={`To the books (${waiting.length})`}>
          {waiting.length === 0 ? <Empty>Every confirmed payment has been posted.</Empty> : waiting.map((r) => (
            <div key={r.id} className="border-b border-[#F0EDE6] py-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm text-[#1A1815]" style={serif}>${Number(r.amount || 0).toFixed(2)}{r.for_period ? ` · ${r.for_period}` : ''}</span>
              <Btn tone="primary" onClick={() => onPost(r)}>{booksAvailable ? 'Post to books' : 'Post in PoeTech'}</Btn>
            </div>
          ))}
        </Card>
      )}
    </>
  );
}

// The rollout, read from the SAME record the repo carries (config.js) — the
// launch plan validates itself, so a phase cannot claim "built" here without
// naming the file that proves it (DR-0076/DR-0121: no painted status).
const STATE_LABEL = { built: 'Built', gated: 'Waiting on a gate', hand: 'Waiting on a hand', planned: 'Planned' };

function PlanTab() {
  return (
    <>
      <Card title="Where this app is">
        {LAUNCH_PLAN.map((p) => (
          <div key={p.id} className="border-b border-[#F0EDE6] py-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm text-[#1A1815]" style={serif}>{p.id} · {p.title}</span>
              <span className={`text-[0.625rem] uppercase tracking-wider ${p.state === 'built' ? 'text-[#2F5D50]' : 'text-[#6B665E]'}`}>{STATE_LABEL[p.state]}</span>
            </div>
            <div className="text-xs text-[#5A5751]" style={serif}>{p.detail}</div>
            <div className="text-[0.625rem] text-[#6B665E]">
              {p.evidence ? `proof: ${p.evidence}` : ''}
              {p.gate ? `gate: ${p.gate}` : ''}
              {p.whoseHand ? `whose hand: ${p.whoseHand}` : ''}
              {p.reReview ? ` · re-review ${p.reReview}` : ''}
            </div>
          </div>
        ))}
      </Card>
      <Card title="Opportunities">
        {OPPORTUNITIES.map((o) => (
          <div key={o.id} className="border-b border-[#F0EDE6] py-2">
            <div className="text-sm text-[#1A1815]" style={serif}>{o.title}</div>
            <div className="text-xs text-[#5A5751]" style={serif}>{o.detail}</div>
            <div className="text-[0.625rem] text-[#6B665E]">re-review {o.reReview}</div>
          </div>
        ))}
      </Card>
      <Card title="Constraints we have actually hit">
        {CONSTRAINTS.map((c) => (
          <div key={c.id} className="border-b border-[#F0EDE6] py-2">
            <div className="text-sm text-[#1A1815]" style={serif}>{c.title}</div>
            <div className="text-xs text-[#5A5751]" style={serif}>{c.detail}</div>
          </div>
        ))}
      </Card>
    </>
  );
}

/**
 * The paperwork, prefilled from THIS door's records (documents.js). Nothing is
 * "generated" in the sense of invented: a field the records cannot fill shows
 * as a named blank, a regulated document says which law governs it, and every
 * draft leads with the counsel-review line until an attorney signs it off.
 */
// Exported for the door-roster tests (the-people-on-a-door-have-names): the
// People tab is where a 1099 worker gets a name, and the name is the thing
// that was missing. Test-only export; nothing in the app imports it.
export { PeopleTab as __PeopleTab };
