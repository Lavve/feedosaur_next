import type {
  ChangeEvent,
  KeyboardEvent,
  ReactNode,
  Ref,
  SyntheticEvent,
} from 'react'
import type {
  Article,
  ArticleContent,
  ArticlePage,
  ArticleQuery,
  Counts,
} from '@/types/articles'
import type { Attachment } from '@/types/attachments'
import type { Device, User, UserRole } from '@/types/auth'
import type {
  Category,
  CategoryDraft,
  CategoryFeed,
  CategoryLook,
} from '@/types/categories'
import type { CleanupSettings } from '@/types/cleanup'
import type {
  FeedCandidate,
  Subscription,
  SubscriptionDetails,
  SubscriptionGroup,
} from '@/types/feeds'
import type {
  Filter,
  FilterCondition,
  FilterDraft,
  FilterPlaces,
} from '@/types/filters'
import type {
  ActivePlugin,
  InstalledPluginInfo,
  ManagedPlugin,
  PluginPreview,
  PluginSlotName,
} from '@/types/plugins'
import type { SettingsGroup, SettingsItem } from '@/types/settingsNav'
import type {
  Appearance,
  Font,
  PrimaryColor,
  TextSize,
  ThemeMode,
} from '@/types/theme'
import type { SwipeAction, UserSettings } from '@/types/userSettings'
import type { ManagedUser } from '@/types/users'

export type ChildrenProps = {
  children: ReactNode
}

export type AuthCardProps = ChildrenProps & {
  title: string
  description?: string
}

export type PasswordFieldProps = {
  /** The usual password when left out. */
  name?: string
  label?: string
  value?: string
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
  autoComplete: 'current-password' | 'new-password'
  error?: string
  helperText?: string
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

export type UserRowProps = ManagedUserProps & {
  isSelf: boolean
}

export type RoleFieldProps = {
  value: UserRole
  onChange: (role: UserRole) => void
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

export type DeviceListProps = {
  devices: Device[]
  now: number
}

export type DeviceRowProps = {
  device: Device
  now: number
  isPending: boolean
  onSignOut: (id: string) => void
}

export type SettingsNavProps = {
  groups: SettingsGroup[]
  version: string
}

export type SettingsNavItemProps = {
  item: SettingsItem
  isCurrent: boolean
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

export type PageHeaderProps = {
  title: string
  backHref?: string
  /** The site that the page is about. */
  siteUrl?: string | null
  /** For pages that have a list beside them on a wide screen. */
  phoneBackHref?: string
  /** Buttons on the right. */
  children?: ReactNode
}

export type FeedListProps = {
  groups: SubscriptionGroup[]
  now: number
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
}

export type FeedGroupProps = {
  group: SubscriptionGroup
  /** Null when no feed has a category. */
  title: string | null
  now: number
}

export type FeedRowProps = {
  subscription: Subscription
  now: number
}

export type FeedIconProps = {
  /** Null when the site has none. */
  src: string | null
  title: string
  /** In pixels. */
  size?: number
}

export type FailingFeedsProps = {
  feeds: Subscription[]
  now: number
}

export type FailingFeedRowProps = {
  feed: Subscription
  now: number
}

export type RefreshWhileWaitingProps = {
  count: number
}

export type AddFeedPanelProps = {
  categories: string[]
  /** False when the plugin for whole articles is turned off. */
  canFetchArticles: boolean
  /** From another app, or empty. */
  sharedAddress: string
}

export type AddFeedFormProps = {
  candidates: FeedCandidate[]
  categories: string[]
  canFetchArticles: boolean
}

export type FeedCandidateOptionProps = {
  candidate: FeedCandidate
  isOnly: boolean
}

export type CountsProviderProps = ChildrenProps & {
  initialCounts: Counts
}

export type NavIconProps = ChildrenProps & {
  count: number
  isError?: boolean
}

export type ArticleListProps = {
  hasFeeds: boolean
  query: ArticleQuery
  initialPage: ArticlePage
  /** When the server read the list. Later articles are new. */
  loadedAt: number
  swipe: SwipeSettings
  /** Shown above the list, beside the buttons. Without it, there are none. */
  header?: ReactNode
}

export type ArticleListMenuProps = {
  query: ArticleQuery
  canReadAll: boolean
  onReadAll: () => void
}

export type ArticleToolbarProps = ArticleListMenuProps & {
  header: ReactNode
  isReloading: boolean
  onReload: () => void
}

export type ArticleRowProps = {
  article: Article
  swipe: SwipeSettings
  isOpen: boolean
  /** Undefined until it has been loaded. */
  content: ArticleContent | undefined
  now: number
  onToggle: (article: Article) => void
  onToggleRead: (article: Article) => void
  onToggleSaved: (article: Article) => void
}

export type SwipeSide = { icon: ReactNode; onSwipe: () => void }

/** Null = the row cannot be dragged that way. */
export type SwipeAreaProps = ChildrenProps & {
  left: SwipeSide | null
  right: SwipeSide | null
}

export type SwipeSettings = { left: SwipeAction; right: SwipeAction }

export type SwipeSettingProps = {
  label: string
  value: SwipeAction
  onChange: (action: SwipeAction) => void
}

export type ArticleBodyProps = {
  article: Article
  /** Undefined until it has been loaded. */
  content: ArticleContent | undefined
  onToggleRead: (article: Article) => void
  onToggleSaved: (article: Article) => void
}

export type ArticleImageProps = {
  src: string
}

export type AttachmentProps = {
  attachment: Attachment
}

export type AttachmentListProps = {
  attachments: Attachment[]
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
}

export type NewArticlesButtonProps = {
  count: number
  onClick: () => void
  /** At the end of the list too, where screen readers need not say it again. */
  isRepeated?: boolean
}

export type ShortcutsDialogProps = {
  open: boolean
  onClose: () => void
}

export type CategoryFieldProps = {
  categories: string[]
  value: string
  onChange: (event: SyntheticEvent | null, value: string) => void
}

export type PauseFeedProps = {
  feed: SubscriptionDetails
}

export type FeedButtonProps = {
  id: number
  title: string
}

export type EditFeedButtonProps = {
  id: number
  title: string
  /** Where to go back to. The list of feeds if it is left out. */
  from?: 'articles'
}

export type FullArticlesFieldProps = {
  isOn: boolean
  errorCode: string | null
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
}

export type EditFeedFormProps = {
  feed: SubscriptionDetails
  categories: string[]
  returnTo: 'articles' | 'feeds'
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

export type ThemeModeSyncProps = {
  mode: Appearance['themeMode']
}

export type AppearanceSettingsProps = {
  settings: UserSettings
  textSize: TextSize
}

export type SettingRowProps = ChildrenProps & {
  label: string
  /** For aria-labelledby on the choices. */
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

export type TextSizeSettingsProps = {
  textSize: TextSize
}

export type TextSizeSliderProps = {
  label: string
  limits: { min: number; max: number }
  value: number
  /** While the handle is dragged. */
  onDrag?: (size: number) => void
  onSave: (size: number) => void
}

export type UnreadDaysSettingProps = {
  value: number
  onChange: (days: number) => void
}

export type ReadingSettingsProps = {
  settings: UserSettings
}

export type LanguageSettingProps = {
  value: UserSettings['language']
  onChange: (language: UserSettings['language']) => void
}

export type CleanupSettingsProps = {
  settings: CleanupSettings
}

export type CleanupSelectProps = {
  label: string
  /** In days. Null = never. */
  choices: readonly (number | null)[]
  value: number | null
  onChange: (days: number | null) => void
}

export type ConfirmButtonProps = {
  label: string
  title: string
  text: string
  /** Leaves the page when it works. */
  action: () => Promise<{ error: string }>
}

export type FilterRowProps = {
  filter: Filter
}

export type RemoveFilterProps = {
  id: number
}

export type FilterFormProps = {
  /** Null for a new filter. */
  id: number | null
  draft: FilterDraft
  places: FilterPlaces
  returnTo: string
}

export type ConditionFieldsProps = {
  condition: FilterCondition
  onChange: (changes: Partial<FilterCondition>) => void
  /** Left out for the only condition. */
  onRemove?: () => void
}

export type FilterPreviewListProps = {
  draft: FilterDraft
  isComplete: boolean
}

export type CreateFilterButtonProps = {
  from: 'article' | 'category' | 'feed'
  id: number
}

type FilterPlace = Pick<FilterDraft, 'subscriptionId' | 'categoryId'>

export type PlaceFieldProps = FilterPlace & {
  places: FilterPlaces
  onChange: (place: FilterPlace) => void
}

export type CategoryIconProps = CategoryLook & {
  /** In pixels. */
  size?: number
}

export type CategoryRowProps = {
  category: Category
}

export type RemoveCategoryProps = {
  category: Category
}

export type CategoryFormProps = {
  /** Null for a new category. */
  id: number | null
  draft: CategoryDraft
  feeds: CategoryFeed[]
  /** To see when two become one, and where a feed is now. */
  categories: Category[]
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

export type FeedPickerProps = {
  feeds: CategoryFeed[]
  /** The name of the other category that a feed is in now. */
  getOtherCategory: (feed: CategoryFeed) => string | undefined
  chosen: number[]
  onToggle: (id: number) => void
}
