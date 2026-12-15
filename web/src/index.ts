import './styles/react.css';

// Foundations
export { ThemeProvider, useTheme, type ThemeMode, type ResolvedTheme, type ThemeProviderProps, type ThemeContextValue } from './foundations/ThemeProvider';
export { VisuallyHidden, SkipLink, Heading, Text, type VisuallyHiddenProps, type SkipLinkProps, type HeadingProps, type TextProps } from './foundations/Typography';
export {
  NavilIcon,
  ElvanIcon,
  MaterialSymbol,
  GithubLogo,
  InstagramLogo,
  LinkedinLogo,
  symbolNames,
  type IconName,
  type IconProps,
  type MaterialIconName,
  type BrandIconName,
} from './icons';

// Layouts
export {
  Container,
  Stack,
  Grid,
  Section,
  PageHeader,
  Divider,
  type ContainerProps,
  type StackProps,
  type GridProps,
  type SectionProps,
  type PageHeaderProps,
  type DividerProps,
} from './layouts/Primitives';

// Navigation & Shell
export {
  ElvanShell,
  useElvanShell,
  type ElvanShellProps,
  type ElvanShellNavItem,
  type ElvanShellPopupLink,
  type ElvanShellLinkRenderProps,
  type ElvanShellContextValue,
} from './navigation/ElvanShell';
export {
  DesktopWorkspaceSidebar,
  type DesktopWorkspaceSidebarProps,
  type DesktopSecondaryNavItem,
} from './navigation/DesktopWorkspaceSidebar';
export { triggerPressWave } from './motion/ripple';
export {
  SidebarShell,
  NavigationGroup,
  NavigationItem,
  type SidebarShellProps,
  type NavigationGroupProps,
  type NavigationItemProps,
  type NavLinkRenderProps,
} from './navigation/SidebarShell';
export {
  Breadcrumbs,
  Tabs,
  Pagination,
  type BreadcrumbItem,
  type BreadcrumbsProps,
  type TabItem,
  type TabsProps,
  type PaginationProps,
} from './navigation/NavigationPrimitives';

// Actions
export { Button, IconButton, ToggleButton, type ButtonProps, type ButtonVariant, type ButtonSize, type IconButtonProps, type ToggleButtonProps } from './components/Button';
export { SegmentedControl, type SegmentedControlProps, type SegmentedOption } from './components/SegmentedControl';
export { PreferencePill, type PreferencePillProps } from './components/PreferencePill';
export { CategoryCard, type CategoryCardProps } from './components/CategoryCard';
export {
  TranslSwitch,
  ExpandPill,
  ReaderDisclosure,
  type TranslSwitchProps,
  type ExpandPillProps,
  type ReaderDisclosureProps,
} from './components/ReaderPrimitives';
export {
  MobileSearchDock,
  ControlsBottomSheet,
  type MobileSearchDockProps,
  type ControlsBottomSheetProps,
} from './components/SearchPill';

// Inputs
export {
  FormField,
  ValidationMessage,
  TextField,
  TextArea,
  SearchField,
  Select,
  Checkbox,
  Switch,
  Slider,
  type FormFieldProps,
  type ValidationMessageProps,
  type TextFieldProps,
  type TextAreaProps,
  type SearchFieldProps,
  type SelectOption,
  type SelectProps,
  type CheckboxProps,
  type SwitchProps,
  type SliderProps,
} from './components/Inputs';

// Content & Feedback
export { Card, Badge, Avatar, Accordion, type CardProps, type BadgeProps, type AvatarProps, type AccordionItem, type AccordionProps } from './components/Content';
export {
  Spinner,
  Skeleton,
  EmptyState,
  ErrorState,
  ToastProvider,
  useToast,
  type SpinnerProps,
  type SkeletonProps,
  type EmptyStateProps,
  type ErrorStateProps,
  type ToastMessage,
} from './components/Feedback';
export { SiteFooter, type SiteFooterProps, type FooterColumnGroup, type FooterLinkItem } from './components/SiteFooter';

// Overlays
export {
  Dialog,
  AlertDialog,
  BottomSheet,
  DropdownMenu,
  type DialogProps,
  type AlertDialogProps,
  type BottomSheetProps,
  type DropdownMenuItem,
  type DropdownMenuProps,
} from './overlays/Dialog';

// Utilities
export { bindBottomSheet, type BottomSheetController } from './utils/bottomSheet';
