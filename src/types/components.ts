import type {
  BottomNavigationActionProps,
  IconButtonProps,
  InputLabelProps,
  OutlinedTextFieldProps,
  TooltipProps,
} from '@mui/material'
import type Link from 'next/link'
import type {
  AriaAttributes,
  ChangeEvent,
  ComponentProps,
  ElementType,
  InputHTMLAttributes,
  KeyboardEvent,
  ReactNode,
  Ref,
} from 'react'
import type { NARROW_NAV_COOKIES } from '@/constants/sideNav'
import type { AiModels, AiService, AiState, SavedAi } from '@/types/ai'
import type {
  ApiDocsField,
  ApiDocsGroup,
  ApiDocsOperation,
} from '@/types/apiDocs'
import type { ApiKey } from '@/types/apiKeys'
import type {
  Article,
  ArticleContent,
  ArticleJump,
  ArticlePage,
  ArticleQuery,
  ArticleSummary,
  Counts,
  ShownSummary,
} from '@/types/articles'
import type { Attachment } from '@/types/attachments'
import type {
  Device,
  QrCode,
  TwoStepStatus,
  User,
  UserRole,
} from '@/types/auth'
import type {
  Category,
  CategoryChoice,
  CategoryDraft,
  CategoryFeed,
  CategoryLook,
} from '@/types/categories'
import type { CleanupSettings } from '@/types/cleanup'
import type { AppEvent, EventKind } from '@/types/events'
import type { FeatureStates, FeatureUse } from '@/types/features'
import type {
  FeedCandidate,
  LatestArticle,
  Subscription,
  SubscriptionDetails,
  SubscriptionGroup,
} from '@/types/feeds'
import type {
  Filter,
  FilterCondition,
  FilterConditionRow,
  FilterDraft,
  FilterPlaces,
} from '@/types/filters'
import type {
  NotificationEvent,
  NotificationTarget,
  TargetDraft,
  TargetFields,
  TargetKind,
  Template,
  TemplateDraft,
  TemplateOption,
  TemplateSource,
  TemplateSummary,
  TemplateValues,
  TemplateVariable,
} from '@/types/notifications'
import type { OfflineSupport } from '@/types/offline'
import type { Track } from '@/types/player'
import type {
  ActivePlugin,
  InstalledPluginInfo,
  ManagedPlugin,
  PluginPreview,
  PluginSlotName,
} from '@/types/plugins'
import type { PushSupport } from '@/types/push'
import type { SideNavContent, SideNavItem } from '@/types/sideNav'
import type {
  DayCount,
  FailingFeedInStatistics,
  FeedInStatistics,
  FeedQueue,
  FetchCounts,
  QuietFeedInStatistics,
  StorageUse,
} from '@/types/statistics'
import type {
  FeedSuggestion,
  HiddenSuggestion,
  SuggestionsOrigin,
} from '@/types/suggestions'
import type {
  Appearance,
  Corners,
  Font,
  MessagePlace,
  PrimaryColor,
  TextSize,
  ThemeMode,
} from '@/types/theme'
import type {
  ReleaseNotes,
  UpdateFailure,
  UpdateSettings,
  UpdateStatus,
} from '@/types/updates'
import type {
  ArticleAction,
  ArticleButtons,
  CornerAction,
  DateStyle,
  ListDensity,
  StepButtons,
  StepButtonsPosition,
  SwipeAction,
  TimeSettings,
  TimeStyle,
  UserSettings,
} from '@/types/userSettings'
import type { ManagedUser } from '@/types/users'

export type ChildrenProps = {
  children: ReactNode
}

export type AuthCardProps = ChildrenProps & {
  title: string
  description?: string
}

export type PasswordFieldProps = {
  name?: string
  label?: string
  value?: string
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
  autoComplete: 'current-password' | 'new-password'
  autoFocus?: boolean
  isOptional?: boolean
  error?: string
  helperText?: ReactNode
}

export type ChoosePasswordFormProps = {
  token: string
  email: string
}

export type InvitePageProps = {
  params: Promise<{ token: string }>
}

export type ManagedUserProps = {
  user: ManagedUser
}

export type UserAccessFormProps = ManagedUserProps & ChildrenProps

export type MakeAdminDialogProps = Pick<
  ConfirmDialogProps,
  'isOpen' | 'isPending' | 'onCancel' | 'onConfirm'
> & { name: string }

export type UserRowProps = ManagedUserProps & {
  isSelf: boolean
}

export type RoleFieldProps = {
  value: UserRole
  onChange: (role: UserRole) => void
}

export type CopyFieldProps = {
  label: string
  value: string
  copyLabel: string
  copiedText: string
  isCode?: boolean
}

export type FetchingTextProps = {
  text: string
}

export type CodeTextProps = {
  text: string
}

export type ApiGroupProps = {
  group: ApiDocsGroup
}

export type ApiOperationProps = {
  operation: ApiDocsOperation
}

export type ApiFieldsProps = {
  title: string
  text?: string
  fields: ApiDocsField[]
}

export type AddApiKeyFormProps = {
  email: string
}

export type DoneButtonProps = ChildrenProps & {
  href: string
}

export type NewApiKeyProps = {
  apiKey: string
}

export type EventListProps = {
  events: AppEvent[]
  isAdmin: boolean
}

export type EventSettingsProps = Pick<UserSettings, 'eventDays'> & {
  canAddTarget: boolean
}

export type EventRowProps = {
  event: AppEvent
  isAdmin: boolean
  onMark: (id: number, isRead: boolean) => void
}

export type EventIconProps = Pick<AppEvent, 'isRead'> & { kind: EventKind }

export type ApiKeyListProps = {
  apiKeys: ApiKey[]
}

export type ApiKeyRowProps = {
  apiKey: ApiKey
  isPending: boolean
  onRemove: (apiKey: ApiKey) => void
}

export type PasswordLinkProps = {
  token: string
  name: string
}

export type ProfileFormProps = {
  user: User
}

export type PasswordFormProps = {
  email: string
}

export type CodeFieldProps = Pick<
  PasswordFieldProps,
  'value' | 'onChange' | 'autoFocus' | 'error'
> & { isRecovery?: boolean }

export type TwoStepStatusProps = {
  status: TwoStepStatus | null
}

export type DetailRowProps = {
  icon: ReactNode
  title: string
  text: ReactNode
  children?: ReactNode
}

export type TwoStepProps = PasswordFormProps & TwoStepStatusProps

export type TurnOnTwoStepProps = PasswordFormProps & {
  onCodes: (codes: string[]) => void
}

export type ChangeTwoStepProps = TurnOnTwoStepProps & {
  status: TwoStepStatus
}

export type RecoveryCodesProps = {
  codes: string[]
}

export type QrCodeImageProps = {
  qrCode: QrCode
  label: string
}

export type DeviceListProps = {
  devices: Device[]
  now: number
}

export type DeviceRowProps = {
  device: Device
  now: number
  isPending: boolean
  onSignOut: (device: Device) => void
}

export type SignOutDialogProps = Pick<
  ConfirmDialogProps,
  'isOpen' | 'isPending' | 'onCancel' | 'onConfirm'
>

export type ReadAllDialogProps = Pick<
  ConfirmDialogProps,
  'isOpen' | 'onCancel' | 'onConfirm'
>

export type LoginFormProps = {
  sharedAddress: string
}

export type SignOutItemProps = {
  isNarrow: boolean
}

export type SideNavItemProps = {
  item: SideNavItem
  isCurrent: boolean
  isNarrow: boolean
}

export type PluginRowProps = {
  plugin: ManagedPlugin
}

export type PluginDetailsProps = {
  repository: string
  version: string
}

export type InstalledPluginProps = {
  name: string
  installed: InstalledPluginInfo
}

export type InstallPluginProps = {
  preview: PluginPreview
}

export type NumberSettingProps = {
  label: string
  min: number
  max: number
  value: number
  onSave: (value: number) => void
}

export type PluginsProviderProps = ChildrenProps & {
  plugins: ActivePlugin[]
}

export type PluginSlotProps = {
  name: PluginSlotName
  article: Article
  separator?: string
}

export type PluginBoundaryProps = ChildrenProps & {
  id: string
}

export type SiteLinkProps = {
  url: string
}

export type SideNavLayoutProps = SideNavProviderProps & {
  id: keyof typeof NARROW_NAV_COOKIES
}

export type SideNavProviderProps = ChildrenProps & SideNavContent

export type SideNavProps = {
  cookie: string
  startsNarrow: boolean
}

export type PageTitleProps = {
  title: string
}

export type NavMenuProps = {
  id: string
  menu: SideNavContent
  anchor: HTMLElement | null
  isOpen: boolean
  isCurrentSection: boolean
  onClose: () => void
}

export type AppLinkProps = Omit<
  ComponentProps<typeof Link>,
  'href' | 'onNavigate'
> & {
  href: string
}

export type PageContentProps = ChildrenProps & {
  /** Has `PageColumns`, and may be wider than other pages. */
  hasColumns?: boolean
}

export type PageColumnsProps = {
  left: ReactNode
  right: ReactNode
  /** Stays in view while the left one is scrolled. */
  isRightSticky?: boolean
}

export type PageHeaderProps = {
  title: string
  backHref?: string
  siteUrl?: string | null
  children?: ReactNode
}

export type FeedListProps = {
  groups: SubscriptionGroup[]
  categories: Category[]
  now: number
}

export type FeedSuggestionsProps = {
  suggestions: FeedSuggestion[]
  hasHidden: boolean
  origin: SuggestionsOrigin | null
}

export type HiddenSuggestionsProps = { suggestions: HiddenSuggestion[] }

export type HiddenSuggestionRowProps = {
  suggestion: HiddenSuggestion
  isDisabled: boolean
  onShowAgain: (hosts: string[]) => void
}

export type SuggestionsBoxProps = {
  title: string
  text?: string
  origin: SuggestionsOrigin
}

export type FeedSuggestionRowProps = {
  suggestion: FeedSuggestion
  isDisabled: boolean
  onHide: (suggestion: FeedSuggestion) => void
}

export type ExportFeedsProps = {
  hasFeeds: boolean
}

export type AddButtonProps = {
  href: string
  label: string
}

export type FeedsHeaderProps = {
  hasFeeds: boolean
}

export type SearchFieldProps = {
  label: string
  value: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  onKeyDown: (event: KeyboardEvent) => void
  onClear: () => void
  inputRef?: Ref<HTMLInputElement>
  maxLength?: number
  autoFocus?: boolean
  combobox?: AriaAttributes & { role: 'combobox' }
}

export type SearchBoxProps = {
  onShowHits: (search: string, article?: Article) => void
}

export type SearchDialogProps = SearchBoxProps & {
  open: boolean
  onClose: () => void
}

export type SearchHitProps = {
  id: string
  article: Article
  isActive: boolean
  onFocus: () => void
  onBlur: () => void
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void
  onClick: () => void
}

export type FeedGroupProps = {
  group: SubscriptionGroup
  title: string | null
  now: number
}

export type FeedRowProps = {
  subscription: Subscription
  now: number
}

export type FeedStatusChipProps = FeedRowProps

export type FeedSelectRowProps = FeedRowProps &
  Pick<SelectRowProps, 'isChosen' | 'onToggle'>

export type FeedSelectGroupProps = FeedGroupProps &
  Pick<SelectRowProps, 'onToggle'> & {
    chosen: number[]
    onToggleMany: (ids: number[]) => void
  }

export type FeedSelectionActionsProps = {
  hasChosen: boolean
  canPause: boolean
  canResume: boolean
  onRemove: () => void
  onMove: () => void
  onPause: () => void
  onResume: () => void
}

export type FeedIconProps = {
  src: string | null
  title: string
  size?: number
}

export type FailingFeedsProps = {
  feeds: Subscription[]
  now: number
  isAdmin: boolean
}

export type FailingFeedRowProps = {
  feed: Subscription
  now: number
  isAdmin: boolean
}

export type RefreshWhenFailingProps = {
  failingCount: number
}

export type RefreshWhileWaitingProps = {
  count: number
}

export type AddFeedPanelProps = {
  categories: Category[]
  canFetchArticles: boolean
  sharedAddress: string
}

export type AddFeedFormProps = {
  candidates: FeedCandidate[]
  categories: Category[]
  canFetchArticles: boolean
}

export type LatestArticlesProps = { articles: LatestArticle[] }

export type FeedCandidateOptionProps = {
  candidate: FeedCandidate
  isOnly: boolean
}

export type CountsProviderProps = ChildrenProps & {
  initialCounts: Counts
  showsUnreadOutside: boolean
}

export type NavIconProps = ChildrenProps & {
  count: number
  isError?: boolean
  hasDot?: boolean
  badgeRight?: number
}

export type AppNavProps = {
  hasUpdate: boolean
  hasNewSuggestions: boolean
  /** Null for those who are not signed in. */
  menus: { library: SideNavContent; settings: SideNavContent } | null
}

/** The rest comes from BottomNavigation, which adds it to its children. */
export type AppNavItemProps = Omit<
  BottomNavigationActionProps,
  'icon' | 'label'
> & {
  href: string
  label: string
  icon: ReactNode
  count: number
  countText?: 'withUnread' | 'withCount' | 'withFailing'
  isError?: boolean
  /** Shows a dot instead of the number. */
  dotText?: 'withUpdate' | 'withSuggestions' | 'withEvents' | false
  isCurrent: boolean
  menu?: SideNavContent
}

export type ArticleListProps = {
  hasFeeds: boolean
  query: ArticleQuery
  initialPage: ArticlePage
  loadedAt: number
  swipe: SwipeSettings
  buttons: ArticleButtons
  asksBeforeSummary: boolean
  initialDensity: ListDensity
  stepButtons: StepButtons
  stepButtonsPosition: StepButtonsPosition
  isSmooth: boolean
  marksReadOnScroll?: boolean
  header?: ReactNode
}

export type ArticleListMenuProps = {
  query: ArticleQuery
  density: ListDensity
  onChangeDensity: (density: ListDensity) => void
  canReadAll: boolean
  onReadAll: () => void
}

export type MenuChoiceProps = {
  icon?: ReactNode
  label: string
  isSelected: boolean
  onClick: () => void
}

export type ArticleStepButtonsProps = {
  position: StepButtonsPosition
  isTouchOnly: boolean
  hasPrevious: boolean
  hasNext: boolean
  onMove: (step: 1 | -1) => void
}

export type ArticleToolbarProps = ArticleListMenuProps & {
  jump: ArticleJump | null
  isSmooth: boolean
  header: ReactNode
  isReloading: boolean
  onReload: () => void
}

export type ArticleCategoryProps = {
  value: Article['category']
  separator: string
}

export type ArticleRowProps = {
  article: Article
  swipe: SwipeSettings
  buttons: ArticleButtons
  density: ListDensity
  isOpen: boolean
  content: ArticleContent | undefined
  summary: ShownSummary
  showsCategory: boolean
  onToggle: (article: Article) => void
  onToggleRead: (article: Article) => void
  onToggleSaved: (article: Article) => void
  onToggleSummary: SummaryButtonProps['onToggle']
}

export type ArticleLineProps = {
  article: Article
}

export type SwipeSide = { icon: ReactNode; onSwipe: () => void }

export type SwipeAreaProps = ChildrenProps & {
  left: SwipeSide | null
  right: SwipeSide | null
}

export type SwipeSettings = { left: SwipeAction; right: SwipeAction }

export type SwitchSettingProps = {
  label: string
  help?: string
  isOn: boolean
  isDisabled?: boolean
  onChange: (isOn: boolean) => void
}

export type StepButtonsSettingProps = {
  value: StepButtons
  onChange: (value: StepButtons) => void
}

export type StepButtonsPositionSettingProps = {
  value: StepButtonsPosition
  onChange: (value: StepButtonsPosition) => void
}

export type SectionHeadingProps = {
  icon: ReactNode
  iconColor?: 'primary' | 'info'
  title: string
}

export type ArticleButtonSettingsProps = {
  settings: UserSettings
  canSummarize: boolean
  onChange: (changes: Partial<UserSettings>) => void
}

export type SwipeSettingProps<T extends CornerAction> = {
  label: string
  help?: string
  actions: readonly T[]
  value: T
  onChange: (action: T) => void
}

export type SummaryButtonProps = {
  article: Article
  summary: ShownSummary
  noSummary: ArticleContent['noSummary']
  iconSize: string
  onToggle: (
    article: Article,
    summary: ShownSummary,
    noSummary: ArticleContent['noSummary']
  ) => void
}

export type SummaryBoxProps = { summary: ArticleSummary | 'loading' }

export type SummaryDialogProps = {
  isOpen: boolean
  onCancel: () => void
  onConfirm: (stopsAsking: boolean) => void
}

export type ArticleButtonProps = Omit<SummaryButtonProps, 'onToggle'> & {
  action: ArticleAction
  isOpen: boolean
  onToggleRead: (article: Article) => void
  onToggleSaved: (article: Article) => void
  onToggleSummary: SummaryButtonProps['onToggle']
}

export type ArticleBodyProps = {
  article: Article
  isOpen: boolean
  content: ArticleContent | undefined
  summary: ShownSummary
  buttons: ArticleAction[]
  onToggleRead: (article: Article) => void
  onToggleSaved: (article: Article) => void
  onToggleSummary: SummaryButtonProps['onToggle']
}

export type ArticleImageProps = {
  src: string
  isLarge?: boolean
}

export type AttachmentProps = {
  attachment: Attachment
}

export type AttachmentListProps = {
  attachments: Attachment[]
  audioPositions: ArticleContent['audioPositions']
  article: Article
}

export type AudioAttachmentProps = AttachmentProps & {
  article: Article
  /** Seconds into the sound. */
  position: number
  isOnlyOne: boolean
}

export type PlayerProviderProps = ChildrenProps & {
  isOn: boolean
  initialSpeed: number
  keepsUnreadUntilHeard: boolean
  playsNextEpisode: boolean
}

export type PlayButtonProps = {
  track: Track
}

export type PlayerPositionProps = {
  track: Track
}

export type YouTubePlayerProps = {
  videoId: string
  title: string
}

export type CategoryChipsProps = {
  query: ArticleQuery
}

export type EmptyArticlesProps = {
  query: ArticleQuery
  hasFeeds: boolean
  newCount: number
  onShowNew: () => void
}

export type NewArticlesButtonProps = {
  count: number
  onClick: () => void
  isRepeated?: boolean
}

export type ShortcutsDialogProps = {
  open: boolean
  onClose: () => void
}

export type CategoryFieldProps = {
  categories: Category[]
  value: CategoryChoice
  onChange: (value: CategoryChoice) => void
}

export type MoveFeedsDialogProps = CategoryFieldProps & {
  isOpen: boolean
  count: number
  canMove: boolean
  isPending: boolean
  onCancel: () => void
  onConfirm: () => void
}

export type NewCategoryFieldsProps = CategoryFieldProps & {
  nameRef: Ref<HTMLInputElement>
}

export type CategoryOptionProps = {
  icon: ReactNode
  name: string
}

export type PauseFeedProps = {
  feed: SubscriptionDetails
}

export type FeedButtonProps = {
  id: number
  title: string
  /** Without a background, as the other buttons among the articles. */
  isPlain?: boolean
}

export type EditFeedButtonProps = {
  id: number
  title: string
  from?: 'articles'
}

export type FullArticlesFieldProps = {
  isOn: boolean
  /** Why the last article could not be fetched. */
  reason: string | null
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
}

export type EditFeedFormProps = {
  feed: SubscriptionDetails
  categories: Category[]
  filters: Filter[]
  returnTo: 'articles' | 'feeds'
  isAdmin: boolean
}

export type RemoveFeedProps = {
  feed: SubscriptionDetails
}

export type IdPageProps = {
  params: Promise<{ id: string }>
}

export type EditFeedPageProps = SearchParamsProps & IdPageProps

export type SearchParamsProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export type AppearanceProviderProps = ChildrenProps & {
  initialAppearance: Appearance
}

export type MessageProviderProps = ChildrenProps & {
  initialPlace: MessagePlace
}

export type AppProvidersProps = AppearanceProviderProps & {
  initialMessagePlace: MessagePlace
}

export type ThemeModeSyncProps = {
  mode: Appearance['themeMode']
}

export type AppearanceSettingsProps = {
  settings: UserSettings
  textSize: TextSize
}

export type StatTileProps = ChildrenProps & {
  icon: ReactNode
  color: PrimaryColor
  label: string
  value: string
  hasProblem: boolean
}

export type PageSectionProps = SectionHeadingProps & {
  text?: ReactNode
  action?: ReactNode
  children?: ReactNode
}

export type SettingGroupProps = Partial<PageSectionProps>

export type StatusTilesProps = {
  isRunning: boolean
  workerSeenAt: number | null
  fetches: FetchCounts
  queue: FeedQueue
  feeds: { failing: number; working: number; paused: number }
  databaseSize: number
  freeSpace: number | null
}

export type ArticleChartProps = {
  days: DayCount[]
}

export type StatFeedRowProps = {
  feed: FeedInStatistics
  text: string
}

export type FeedsToCheckProps = {
  failing: FailingFeedInStatistics[]
  quiet: QuietFeedInStatistics[]
  now: number
}

export type StorageRowProps = {
  label: string
  size: string
  share: number
}

export type StorageSectionProps = {
  use: StorageUse | null
  backups: { count: number; bytes: number }
}

export type SettingRowProps = ChildrenProps & {
  label: string
  labelId: string
}

export type ThemeModeSettingProps = {
  value: Appearance['themeMode']
  onChange: (mode: ThemeMode) => void
}

export type PrimaryColorSettingProps = {
  value: PrimaryColor
  onChange: (color: PrimaryColor) => void
}

export type FontSettingProps = {
  value: Font
  onChange: (font: Font) => void
}

export type CornersSettingProps = {
  value: Corners
  onSave: (corners: Corners) => void
}

export type TextSizeSettingsProps = {
  textSize: TextSize
  onSave: (changes: Partial<TextSize>) => void
}

export type MessagePlaceSettingsProps = {
  place: MessagePlace
  onChange: (changes: Partial<MessagePlace>) => void
}

export type OfflineSettingProps = {
  /** Null until the browser has been asked. */
  support: OfflineSupport | null
  isOn: boolean
  isPending: boolean
  onChange: (isOn: boolean) => void
}

export type ResetButtonProps = {
  label: string
  text: string
  isDisabled: boolean
  onReset: () => void
}

export type TextSizeSliderProps = {
  label: string
  /** For screen readers, which do not read the heading above. */
  fullLabel: string
  limits: { min: number; max: number }
  value: number
  onDrag?: (size: number) => void
  onSave: (size: number) => void
}

export type UnreadDaysSettingProps = {
  value: number
  onChange: (days: number) => void
}

export type ReadingSettingsProps = {
  settings: UserSettings
  canSummarize: boolean
  hasPodcasts: boolean
  canPullToRefresh: boolean
}

export type DateFormatSettingsProps = {
  value: DateStyle
  onChange: (changes: Partial<DateStyle>) => void
}

export type LanguageSettingProps = {
  value: UserSettings['language']
  onChange: (language: UserSettings['language']) => void
}

export type ReleaseNotesListProps = {
  title: string
  items: string[]
}

export type VersionCardProps = {
  newVersion: string | null
  isLatest: boolean
  notes: ReleaseNotes | undefined
  updateStatus: UpdateStatus | null
}

export type UpdateNowProps = {
  status: UpdateStatus
}

export type UpdateFailureProps = {
  failure: UpdateFailure
}

export type UpdateProgressProps = Pick<UpdateStatus, 'step' | 'elapsedMs'>

export type UpdateCheckProps = Pick<PageSectionProps, 'text' | 'children'> & {
  waitMs: number
}

export type UpdateSettingsProps = {
  settings: UpdateSettings
}

export type FeatureSettingsProps = {
  settings: FeatureStates
  use: FeatureUse
}

export type CleanupSettingsProps = {
  settings: CleanupSettings
  hasSeveralUsers: boolean
}

export type CleanupSelectProps = {
  label: string
  help?: string
  choices: readonly (number | null)[]
  value: number | null
  getText: (choice: number | null) => string
  onChange: (choice: number | null) => void
}

export type ConfirmDialogProps = {
  isOpen: boolean
  title: string
  text: string
  confirmLabel: string
  isDanger?: boolean
  isPending?: boolean
  onCancel: () => void
  onConfirm: () => void
  children?: ReactNode
}

export type FormActionsProps = ChildrenProps & {
  error?: string | null
  start?: ReactNode
}

export type ConfirmButtonProps = {
  label: string
  title: string
  text: string
  action: () => Promise<{ error: string }>
}

export type FilterRowProps = {
  filter: Filter
}

export type FilterListProps = {
  filters: Filter[]
}

export type FilterSelectRowProps = FilterRowProps &
  Pick<SelectRowProps, 'isChosen' | 'onToggle'>

export type SelectRowProps<Id extends number | string = number> = {
  id: Id
  title: string
  text?: string
  icon?: ReactNode
  end?: ReactNode
  isChosen: boolean
  isDimmed: boolean
  isOneLine?: boolean
  onToggle: (id: Id) => void
}

export type SelectionBarProps = {
  isSelecting: boolean
  count: number
  total: number
  onToggleAll: () => void
  onStart: () => void
  onStop: () => void
}

export type RemoveFilterProps = {
  id: number
  returnTo: string
}

export type FilterFormProps = {
  id: number | null
  draft: FilterDraft
  isEnabled: boolean
  places: FilterPlaces
  returnTo: string
  templates: TemplateOption[]
  hasTargets: boolean
  canNotify: boolean
}

export type NotifyFieldsProps = {
  isOn: boolean
  isPossible: boolean
  name: string
  templates: TemplateOption[]
  templateIds: number[]
  hasTargets: boolean
  onChange: (
    changes: Partial<Pick<FilterDraft, 'notifies' | 'name' | 'templateIds'>>
  ) => void
}

export type TargetRowProps = {
  target: NotificationTarget
  /** The browser that shows the page. */
  isThisDevice: boolean
  isAdmin: boolean
}

export type FactGroupProps = Pick<PageSectionProps, 'title' | 'action'> & {
  facts: string[]
  children?: ReactNode
}

export type AiFormProps = {
  saved: SavedAi | null
  savedModels: AiModels | null
}

export type AiKeyFieldProps = {
  service: AiService
  value: string
  hasSavedKey: boolean
  onChange: (value: string) => void
}

export type AiModelFieldProps = {
  service: AiService
  value: string
  /** Null until the user has asked what the service has. */
  models: AiModels | null
  isFinding: boolean
  canFind: boolean
  onChange: (value: string) => void
  onFind: () => void
}

export type TargetFormProps = {
  id: number | null
  /** A new one has no kind until the user has chosen. Its address is for ntfy. */
  draft: Omit<TargetDraft, 'kind'> & { kind: TargetKind | null }
  isEnabled: boolean
  isWorking: boolean
  /** Only needed for a new one. */
  device?: { name: string; publicKey: string }
}

export type KindPickerProps = {
  value: TargetKind | null
  pushSupport: PushSupport | null
  onChange: (value: TargetKind) => void
}

export type TargetKindProps = {
  kind: TargetKind
  /** Of a device, to tell a phone from a computer. */
  name?: string
}

export type TargetFieldsProps = {
  fields: TargetFields
  onChange: (changes: Partial<TargetFields>) => void
}

export type TelegramFieldsProps = TargetFieldsProps & { isSaved: boolean }

export type RemoveTargetProps = {
  id: number
}

export type TemplateFormProps = {
  id: number | null
  draft: TemplateDraft
  isEnabled: boolean
  /** How many filters use it now. */
  filterCount: number
  events: NotificationEvent[]
  targets: CheckboxItem[]
  feeds: CategoryFeed[]
  categories: CheckboxItem[]
  startNames: Record<NotificationEvent, string>
  startTexts: Record<NotificationEvent, Template>
  sampleValues: Record<NotificationEvent, TemplateValues>
  aiState: AiState
  /** The saved one, which the chosen time follows until the next save. */
  timeZone: string | null
}

export type EventFieldProps = {
  events: NotificationEvent[]
  value: NotificationEvent
  onChange: (event: NotificationEvent) => void
}

export type SourceFieldsProps = TemplateSource & {
  feeds: CategoryFeed[]
  categories: CheckboxItem[]
  onChange: (changes: Partial<TemplateSource>) => void
}

export type FrequencyFieldProps = Pick<
  TemplateDraft,
  'frequency' | 'sendMinute'
> &
  Pick<TemplateFormProps, 'timeZone'> & {
    onChange: (changes: Pick<TemplateDraft, 'frequency' | 'sendMinute'>) => void
  }

export type SendTimeFieldProps = Pick<TemplateFormProps, 'timeZone'> & {
  value: number
  onChange: (sendMinute: number) => void
}

export type CleanupFieldProps = {
  skipsEmpty: boolean
  onChange: (skipsEmpty: boolean) => void
}

export type TemplateRowProps = {
  template: TemplateSummary
}

export type TargetsChipProps = Pick<TemplateSummary, 'targets'>

export type TemplateTargetsProps = {
  targets: CheckboxItem[]
  targetIds: number[] | null
  onChange: (targetIds: number[] | null) => void
}

export type RemoveTemplateProps = {
  id: number
  filterCount: number
}

type CheckboxItem = { id: number; name: string }

export type CheckboxListProps = {
  label: string
  items: CheckboxItem[]
  chosen: number[]
  help?: string
  error: string | null
  onChange: (chosen: number[]) => void
}

export type TemplateFieldProps = {
  label: string
  value: string
  maxLength: number
  unknownVariable: string | null
  isMultiline?: boolean
  inputRef: Ref<HTMLInputElement>
  onChange: (value: string) => void
  onFocus: () => void
}

export type VariableButtonsProps = {
  event: NotificationEvent
  onInsert: (variable: TemplateVariable) => void
}

export type SummaryFactsProps = { aiState: AiState }

export type TemplatePreviewProps = {
  template: Template
}

export type ConditionFieldsProps = {
  condition: FilterConditionRow
  onChange: (changes: Partial<FilterConditionRow>) => void
  onRemove?: () => void
}

export type WordsFieldProps = {
  words: string[]
  text: string
  op: FilterCondition['op']
  onChange: (changes: Partial<FilterConditionRow>) => void
}

export type FilterPreviewListProps = {
  id: number | null
  draft: FilterDraft
  isComplete: boolean
  /** Only those of a filter that is saved and on are known. */
  canShowAll: boolean
}

export type FilterIconProps = Pick<Filter, 'action'>

export type PlaceFilterRowProps = FilterRowProps & {
  from: PlaceFiltersProps['from']
  fromId: number
}

export type PlaceFiltersProps = {
  from: 'category' | 'feed'
  id: number
  filters: Filter[]
}

type FilterPlace = Pick<FilterDraft, 'subscriptionId' | 'categoryId'>

export type PlaceFieldProps = FilterPlace & {
  places: FilterPlaces
  onChange: (place: FilterPlace) => void
}

export type CategoryIconProps = CategoryLook & {
  size?: number | string
}

export type CategoryRowProps = {
  category: Category
}

export type RemoveCategoryProps = {
  category: Category
}

export type CategoryFormProps = {
  category?: Category
  id: number | null
  draft: CategoryDraft
  feeds: CategoryFeed[]
  categories: Category[]
  filters?: Filter[]
}

export type ColorPickerProps = {
  value: CategoryLook['color']
  onChange: (color: CategoryLook['color']) => void
}

export type IconPickerProps = {
  value: CategoryLook['icon']
  color: CategoryLook['color']
  onChange: (icon: CategoryLook['icon']) => void
}

export type LookPickerProps = CategoryLook & {
  onChange: (change: Partial<CategoryLook>) => void
}

export type FeedPickerProps = {
  feeds: CategoryFeed[]
  /** The category that the feed would be moved from. */
  getOtherCategory?: (feed: CategoryFeed) => string | undefined
  chosen: number[]
  help?: string
  onChange: (chosen: number[]) => void
}

export type RelativeTimeProps = {
  time: number
  /** For use in a sentence. */
  isLong?: boolean
}

export type VibrationSettingProps = {
  isOn: boolean
  onChange: (isOn: boolean) => void
}

export type VibrationProviderProps = ChildrenProps & { isOn: boolean }

export type TimeProviderProps = ChildrenProps & TimeSettings

export type TimeStyleSettingProps = {
  value: TimeStyle
  onChange: (value: TimeStyle) => void
}

export type LimitedTextFieldProps = Omit<
  OutlinedTextFieldProps,
  'value' | 'variant' | 'slotProps'
> & {
  value: string
  maxLength: number
  slotProps?: {
    inputLabel?: InputLabelProps
    input?: object
    htmlInput?: InputHTMLAttributes<HTMLInputElement>
  }
}

export type TitledIconButtonProps = Omit<IconButtonProps, 'title'> & {
  title: string
  /** Shows that it is on, together with a filled icon. */
  isMarked?: boolean
  placement?: TooltipProps['placement']
  component?: ElementType
  href?: string
  target?: string
  rel?: string
}
