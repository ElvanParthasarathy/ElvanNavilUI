import React, { useState } from 'react';
import {
  Accordion,
  AlertDialog,
  Avatar,
  Badge,
  BottomSheet,
  Breadcrumbs,
  Button,
  Card,
  Checkbox,
  Container,
  Dialog,
  Divider,
  DropdownMenu,
  EmptyState,
  ErrorState,
  FormField,
  Grid,
  Heading,
  IconButton,
  NavigationGroup,
  NavigationItem,
  NavilIcon,
  PageHeader,
  Pagination,
  SearchField,
  Section,
  SegmentedControl,
  Select,
  SidebarShell,
  SiteFooter,
  Skeleton,
  Slider,
  Spinner,
  Stack,
  Switch,
  Tabs,
  Text,
  TextArea,
  TextField,
  ToggleButton,
  symbolNames,
  useTheme,
  useToast,
  type IconName,
} from '../src';

type SectionId = 'overview' | 'tokens' | 'actions' | 'inputs' | 'navigation' | 'overlays' | 'feedback' | 'icons';

const SECTIONS: ReadonlyArray<{ id: SectionId; label: string; ta: string; icon: IconName }> = [
  { id: 'overview', label: 'Overview', ta: 'அறிமுகம்', icon: 'House' },
  { id: 'tokens', label: 'Tokens & Type', ta: 'அடையாளங்கள்', icon: 'Swatches' },
  { id: 'actions', label: 'Actions', ta: 'செயல்கள்', icon: 'Lightning' },
  { id: 'inputs', label: 'Forms & Inputs', ta: 'உள்ளீடுகள்', icon: 'PencilSimple' },
  { id: 'navigation', label: 'Navigation', ta: 'வழிசெலுத்தல்', icon: 'Compass' },
  { id: 'overlays', label: 'Dialogs & Sheets', ta: 'மேலடுக்குகள்', icon: 'Cards' },
  { id: 'feedback', label: 'Content & States', ta: 'நிலைமைகள்', icon: 'Sparkle' },
  { id: 'icons', label: 'Icons', ta: 'சின்னங்கள்', icon: 'SquaresFour' },
];

export function ExplorerApp() {
  const { mode, resolvedTheme, setMode } = useTheme();
  const { pushToast } = useToast();
  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const [langSample, setLangSample] = useState<'en' | 'ta'>('en');
  const [pressed, setPressed] = useState(false);
  const [search, setSearch] = useState('');
  const [iconQuery, setIconQuery] = useState('');
  const [checked, setChecked] = useState(true);
  const [switched, setSwitched] = useState(false);
  const [slider, setSlider] = useState(18);
  const [selectVal, setSelectVal] = useState('poems');
  const [tabVal, setTabVal] = useState('en');
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const iconEntries = (Object.keys(symbolNames) as Array<keyof typeof symbolNames>).filter((name) =>
    name.toLowerCase().includes(iconQuery.trim().toLowerCase()),
  );

  return (
    <SidebarShell
      brand={
        <Stack direction="row" gap={2} align="center">
          <NavilIcon name="Draw" size={20} />
          <div>
            <strong>Elvan Navil UI</strong>
            <div style={{ fontSize: '0.75rem', color: 'var(--elvan-text-muted)' }}>v0.2.0 • Explorer</div>
          </div>
        </Stack>
      }
      topBarTitle={<span>{SECTIONS.find((s) => s.id === activeSection)?.label}</span>}
      topBarActions={
        <Stack direction="row" gap={2} align="center">
          <SegmentedControl
            size="sm"
            aria-label="Preview language"
            value={langSample}
            onChange={setLangSample}
            options={[
              { value: 'en', label: 'EN' },
              { value: 'ta', label: 'தமிழ்' },
            ]}
          />
          <SegmentedControl
            size="sm"
            aria-label="Theme mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'light', label: 'Light', icon: <NavilIcon name="Sun" size={14} /> },
              { value: 'auto', label: 'Auto', icon: <NavilIcon name="CircleHalf" size={14} /> },
              { value: 'dark', label: 'Dark', icon: <NavilIcon name="Moon" size={14} /> },
            ]}
          />
        </Stack>
      }
      navigation={({ collapsed, closeDrawer }) => (
        <NavigationGroup label="Documentation" collapsedSidebar={collapsed}>
          {SECTIONS.map((sec) => (
            <NavigationItem
              key={sec.id}
              href={`#${sec.id}`}
              label={langSample === 'ta' ? sec.ta : sec.label}
              subLabel={langSample === 'ta' ? sec.label : sec.ta}
              icon={<NavilIcon name={sec.icon} size={18} />}
              active={activeSection === sec.id}
              collapsed={collapsed}
              renderLink={(props) => (
                <button
                  type="button"
                  className={props.className}
                  aria-current={props['aria-current']}
                  title={props.title}
                  style={{ width: '100%', border: 0, background: 'transparent', textAlign: 'left', cursor: 'pointer' }}
                  onClick={() => {
                    setActiveSection(sec.id);
                    closeDrawer();
                  }}
                >
                  {props.children}
                </button>
              )}
            />
          ))}
        </NavigationGroup>
      )}
      sidebarFooter={({ collapsed }) =>
        !collapsed ? (
          <Text size="xs" tone="muted">
            Theme: {resolvedTheme} • WCAG 2.2 AA primitives
          </Text>
        ) : null
      }
      footer={
        <SiteFooter
          brand="Elvan Navil UI"
          description="First-party React, TypeScript & CSS design system for Elvan Parthasarathy web applications."
          groups={[
            {
              heading: 'Package',
              links: [
                { label: '@elvan/navil-ui-web/react', href: '#overview' },
                { label: '@elvan/navil-ui-web/tokens.css', href: '#tokens' },
              ],
            },
          ]}
          copyright="Copyright © 2026 Elvan Parthasarathy • Apache-2.0"
        />
      }
    >
      <Container>
        <PageHeader
          eyebrow="First-Party Design System"
          title={langSample === 'ta' ? 'எல்வன் நவில் இடைமுக அமைப்பு' : 'Elvan Navil UI Explorer'}
          subtitle="Independent React components, semantic CSS tokens, Tamil & English typography, and native accessible browser behavior."
          breadcrumbs={<Breadcrumbs items={[{ label: 'Elvan Navil UI', href: '#overview' }, { label: SECTIONS.find((s) => s.id === activeSection)?.label }]} />}
        />

        {activeSection === 'overview' && (
          <Section spacing="sm">
            <Grid columns={3}>
              <Card>
                <Stack gap={2}>
                  <Badge tone="info">Import</Badge>
                  <Heading level={3}>Package Entry</Heading>
                  <Text size="sm" tone="muted">
                    <code>import &#123; Button, SidebarShell &#125; from '@elvan/navil-ui-web/react';</code>
                  </Text>
                </Stack>
              </Card>
              <Card>
                <Stack gap={2}>
                  <Badge tone="success">Accessibility</Badge>
                  <Heading level={3}>Native Semantics</Heading>
                  <Text size="sm" tone="muted">
                    Built on native <code>&lt;button&gt;</code>, <code>&lt;dialog&gt;</code>, roving focus, and visible focus rings.
                  </Text>
                </Stack>
              </Card>
              <Card>
                <Stack gap={2}>
                  <Badge tone="accent">Bilingual</Badge>
                  <Heading level={3}>Tamil + English Ready</Heading>
                  <Text size="sm" tone="muted" lang="ta">
                    தமிழ் எழுத்துகளுக்கான சீரான வரி உயரம் (1.65) மற்றும் Elvan Sans எழுத்துரு ஆதரவு.
                  </Text>
                </Stack>
              </Card>
            </Grid>
          </Section>
        )}

        {activeSection === 'tokens' && (
          <Section spacing="sm">
            <Stack gap={5}>
              <Card>
                <Stack gap={3}>
                  <Heading level={2}>Color & Semantic Tokens</Heading>
                  <Grid columns={4}>
                    {[
                      ['App Canvas', 'var(--elvan-bg-app)'],
                      ['Surface', 'var(--elvan-bg-surface)'],
                      ['Subtle', 'var(--elvan-bg-subtle)'],
                      ['Accent', 'var(--elvan-accent)'],
                      ['Link', 'var(--elvan-link)'],
                      ['Success', 'var(--elvan-success)'],
                      ['Warning', 'var(--elvan-warning)'],
                      ['Error', 'var(--elvan-error)'],
                    ].map(([name, token]) => (
                      <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 8,
                            background: token,
                            border: '1px solid var(--elvan-border)',
                            flexShrink: 0,
                          }}
                        />
                        <div>
                          <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{name}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--elvan-text-muted)' }}>{token}</div>
                        </div>
                      </div>
                    ))}
                  </Grid>
                </Stack>
              </Card>

              <Card>
                <Stack gap={3}>
                  <Heading level={2}>Typography Scale (English &amp; Tamil)</Heading>
                  <Heading level={1} variant="display">Display — எல்வன் பார்த்தசாரதி</Heading>
                  <Heading level={1}>Heading 1 — தமிழ் இலக்கியமும் மென்பொருளும்</Heading>
                  <Heading level={2}>Heading 2 — Bilingual Design System</Heading>
                  <Heading level={3}>Heading 3 — Section Subheading</Heading>
                  <Text lang="ta">
                    தமிழ் உரைநடை: சங்க இலக்கியத்தின் அகமும் புறமும் வாழ்வியல் கோட்பாடுகளைப் போல, மென்பொருள் வடிவமைப்பிலும் தெளிவும் எளிமையும் முதன்மையானவை.
                  </Text>
                </Stack>
              </Card>
            </Stack>
          </Section>
        )}

        {activeSection === 'actions' && (
          <Section spacing="sm">
            <Card>
              <Stack gap={4}>
                <Heading level={2}>Buttons & Segmented Controls</Heading>
                <Stack direction="row" gap={3} wrap align="center">
                  <Button variant="primary" leadingIcon={<NavilIcon name="Plus" size={16} />}>Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="danger">Danger</Button>
                  <Button variant="primary" loading>Loading</Button>
                  <Button variant="secondary" disabled>Disabled</Button>
                  <ToggleButton pressed={pressed} onPressedChange={setPressed}>
                    {pressed ? 'Saved' : 'Save'}
                  </ToggleButton>
                  <IconButton aria-label="Settings" variant="secondary">
                    <NavilIcon name="Gear" size={18} />
                  </IconButton>
                </Stack>
                <Divider />
                <SegmentedControl
                  aria-label="Tamil & English Segmented Control"
                  value={langSample}
                  onChange={setLangSample}
                  options={[
                    { value: 'en', label: 'English' },
                    { value: 'ta', label: 'தமிழ்' },
                  ]}
                />
              </Stack>
            </Card>
          </Section>
        )}

        {activeSection === 'inputs' && (
          <Section spacing="sm">
            <Card>
              <Stack gap={4}>
                <Heading level={2}>Accessible Form Controls</Heading>
                <SearchField value={search} onChange={setSearch} placeholder="Search poems, projects, or tools..." aria-label="Search demo" />
                <Grid columns={2}>
                  <FormField label="Project Name" hint="Public showcase title" required>
                    {(props) => <TextField {...props} placeholder="Jekel BMS" />}
                  </FormField>
                  <FormField label="Category" error={selectVal === 'none' ? 'Please select a category' : undefined}>
                    {(props) => (
                      <Select
                        {...props}
                        value={selectVal}
                        onChange={(e) => setSelectVal(e.target.value)}
                        options={[
                          { value: 'poems', label: 'கவிதைகள் • Poems' },
                          { value: 'articles', label: 'கட்டுரைகள் • Articles' },
                          { value: 'none', label: 'Invalid example' },
                        ]}
                      />
                    )}
                  </FormField>
                </Grid>
                <FormField label="Notes">
                  {(props) => <TextArea {...props} placeholder="Write Tamil or English prose..." />}
                </FormField>
                <Stack direction="row" gap={5} wrap align="center">
                  <Checkbox label="Enable Tamil transliteration" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
                  <Switch checked={switched} onCheckedChange={setSwitched} label="Distraction-free reader" />
                </Stack>
                <Slider label="Reading Font Size" min={14} max={24} value={slider} onChange={(e) => setSlider(Number(e.target.value))} valueDisplay={`${slider}px`} />
              </Stack>
            </Card>
          </Section>
        )}

        {activeSection === 'navigation' && (
          <Section spacing="sm">
            <Stack gap={4}>
              <Card>
                <Stack gap={3}>
                  <Heading level={2}>Tabs & Pagination</Heading>
                  <Tabs
                    ariaLabel="Bilingual tabs"
                    value={tabVal}
                    onChange={setTabVal}
                    items={[
                      { id: 'en', label: 'English', content: <Text>Keyboard arrow keys switch tabs smoothly.</Text> },
                      { id: 'ta', label: 'தமிழ்', content: <Text lang="ta">தமிழ் மற்றும் ஆங்கிலம் ஆகிய இரு மொழிகளிலும் இயங்கும் தாவல்கள்.</Text> },
                    ]}
                  />
                  <Pagination page={page} totalPages={8} onPageChange={setPage} />
                </Stack>
              </Card>
            </Stack>
          </Section>
        )}

        {activeSection === 'overlays' && (
          <Section spacing="sm">
            <Card>
              <Stack gap={3}>
                <Heading level={2}>Native Dialog, AlertDialog, BottomSheet & DropdownMenu</Heading>
                <Stack direction="row" gap={3} wrap>
                  <Button variant="primary" onClick={() => setDialogOpen(true)}>Open Dialog</Button>
                  <Button variant="danger" onClick={() => setAlertOpen(true)}>Open AlertDialog</Button>
                  <Button variant="secondary" onClick={() => setSheetOpen(true)}>Open BottomSheet</Button>
                  <DropdownMenu
                    ariaLabel="Sample actions"
                    trigger={(props) => <Button {...props} trailingIcon={<NavilIcon name="CaretDown" size={14} />}>Dropdown Menu</Button>}
                    items={[
                      { id: 'copy', label: 'Copy Link', icon: <NavilIcon name="Copy" size={16} />, onSelect: () => pushToast({ title: 'Link copied', tone: 'success' }) },
                      { id: 'print', label: 'Print Résumé', icon: <NavilIcon name="Printer" size={16} />, onSelect: () => pushToast({ title: 'Preparing print view', tone: 'info' }) },
                    ]}
                  />
                </Stack>
              </Stack>
            </Card>

            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title="Keyboard & Focus Dialog" description="Press Escape or click outside to dismiss.">
              <Text>Focus returns automatically to the trigger button upon close.</Text>
            </Dialog>
            <AlertDialog
              open={alertOpen}
              onClose={() => setAlertOpen(false)}
              onConfirm={() => {
                setAlertOpen(false);
                pushToast({ title: 'Confirmed', tone: 'success' });
              }}
              title="Discard draft?"
              description="This demonstration alert dialog uses native modal semantics."
              confirmLabel="Discard"
            />
            <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Reading Controls">
              <Text>Drag the handle downward or press Escape to dismiss.</Text>
            </BottomSheet>
          </Section>
        )}

        {activeSection === 'feedback' && (
          <Section spacing="sm">
            <Stack gap={4}>
              <Card>
                <Stack gap={3}>
                  <Heading level={2}>Avatars, Badges, Accordion, Skeletons & States</Heading>
                  <Stack direction="row" gap={3} align="center" wrap>
                    <Avatar alt="Elvan Parthasarathy" size="lg" />
                    <Badge tone="neutral">Neutral</Badge>
                    <Badge tone="info">Active</Badge>
                    <Badge tone="success">Verified</Badge>
                    <Badge tone="warning">Pending Hardware</Badge>
                    <Badge tone="error">Error</Badge>
                    <Spinner size="md" />
                    <Button size="sm" onClick={() => pushToast({ title: 'Saved cleanly', description: 'Toast notification demo', tone: 'success' })}>
                      Trigger Toast
                    </Button>
                  </Stack>
                  <Skeleton variant="line" />
                  <Skeleton variant="card" height="80px" />
                  <Accordion
                    items={[
                      { id: '1', title: 'What is Elvan Navil UI?', content: 'An independent first-party design system for Elvan Parthasarathy apps.', defaultOpen: true },
                      { id: '2', title: 'Tamil Support (தமிழ் ஆதரவு)', content: 'Includes tuned line-height, Elvan Sans metrics, and tested Tamil labels.' },
                    ]}
                  />
                </Stack>
              </Card>
              <Grid columns={2}>
                <EmptyState icon={<NavilIcon name="BookOpen" size={28} />} title="No entries yet" description="Create a new literary piece or adjust filters." />
                <ErrorState title="Could not load feed" description="Verify connection and try again." action={<Button size="sm">Retry</Button>} />
              </Grid>
            </Stack>
          </Section>
        )}

        {activeSection === 'icons' && (
          <Section spacing="sm">
            <Card>
              <Stack gap={4}>
                <SearchField value={iconQuery} onChange={setIconQuery} placeholder="Filter 112 Material Symbols glyphs..." aria-label="Filter icons" />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 12 }}>
                  {iconEntries.map((name) => (
                    <div
                      key={name}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 6,
                        padding: 12,
                        borderRadius: 12,
                        border: '1px solid var(--elvan-divider)',
                      }}
                    >
                      <NavilIcon name={name} size={24} />
                      <span style={{ fontSize: '0.72rem', color: 'var(--elvan-text-muted)', textAlign: 'center', wordBreak: 'break-word' }}>{name}</span>
                    </div>
                  ))}
                </div>
              </Stack>
            </Card>
          </Section>
        )}
      </Container>
    </SidebarShell>
  );
}
