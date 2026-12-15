import React, { useState } from 'react';
import {
  Badge,
  Button,
  CategoryCard,
  Container,
  ControlsBottomSheet,
  Dialog,
  Divider,
  ElvanIcon,
  ElvanShell,
  ExpandPill,
  FormField,
  Grid,
  Heading,
  MobileSearchDock,
  Pagination,
  PreferencePill,
  ReaderDisclosure,
  SearchField,
  Section,
  SiteFooter,
  Stack,
  Text,
  TextField,
  TranslSwitch,
  symbolNames,
  useTheme,
  type ElvanShellNavItem,
  type IconName,
} from '../src';

type TabKey = 'shell' | 'tokens' | 'category' | 'reader' | 'controls' | 'forms' | 'icons';

const NAV_ITEMS: ReadonlyArray<ElvanShellNavItem> = [
  { key: 'shell', href: '#shell', label: 'முகப்பு', subLabel: 'Shell', tooltip: 'Shell & Tokens', icon: 'House' },
  { key: 'category', href: '#category', label: 'எழுத்துகள்', subLabel: 'Cards', tooltip: 'Category Cards', icon: 'Feather' },
  { key: 'reader', href: '#reader', label: 'வாசிப்பு', subLabel: 'Reader', tooltip: 'Reader Controls', icon: 'BookOpen' },
  { key: 'controls', href: '#controls', label: 'கட்டுப்பாடு', subLabel: 'Controls', tooltip: 'Preference & Sheets', icon: 'SlidersHorizontal' },
  { key: 'icons', href: '#icons', label: 'சின்னங்கள்', subLabel: 'Icons', tooltip: 'Icons & Forms', icon: 'SquaresFour' },
];

export function ExplorerApp() {
  const { mode, resolvedTheme, setMode } = useTheme();
  const [activeTab, setActiveTab] = useState<TabKey>('shell');
  const [langOrder, setLangOrder] = useState<'ta' | 'en'>('ta');
  const [langMode, setLangMode] = useState<'bilingual' | 'tanglish-en'>('bilingual');
  const [translChecked, setTranslChecked] = useState(false);
  const [uraiOpen, setUraiOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [iconQuery, setIconQuery] = useState('');
  const [page, setPage] = useState(1);

  const iconEntries = (Object.keys(symbolNames) as Array<keyof typeof symbolNames>).filter((name) =>
    name.toLowerCase().includes(iconQuery.trim().toLowerCase()),
  );

  const renderExplorerLink = ({
    href,
    className,
    children,
    onClick,
    ...rest
  }: {
    href: string;
    className?: string;
    children: React.ReactNode;
    onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  }) => (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        if (href.startsWith('#')) {
          e.preventDefault();
          const key = href.slice(1) as TabKey;
          setActiveTab(key);
        }
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </a>
  );

  const languagePreferences = (
    <div className="language-preferences">
      <div className="preference-group" role="group" aria-label="Language">
        <span className="preference-label">{langOrder === 'ta' ? 'மொழி' : 'Language'}</span>
        <PreferencePill count={2}>
          <button type="button" aria-pressed={langOrder === 'ta'} onClick={() => setLangOrder('ta')} lang="ta">
            தமிழ்
          </button>
          <button type="button" aria-pressed={langOrder === 'en'} onClick={() => setLangOrder('en')} lang="en">
            English
          </button>
        </PreferencePill>
      </div>
      <div className="preference-group" role="group" aria-label="Script">
        <span className="preference-label">{langOrder === 'ta' ? 'எழுத்துமுறை' : 'Script Mode'}</span>
        <PreferencePill count={2}>
          <button type="button" aria-pressed={langMode === 'bilingual'} onClick={() => setLangMode('bilingual')} lang="ta">
            தமிழ்
          </button>
          <button type="button" aria-pressed={langMode === 'tanglish-en'} onClick={() => setLangMode('tanglish-en')} lang="en">
            Tanglish
          </button>
        </PreferencePill>
      </div>
    </div>
  );

  const appearancePreferences = (
    <div className="appearance-preferences" role="group" aria-label="Appearance">
      <span>{langOrder === 'ta' ? 'தோற்றம்' : 'Appearance'}</span>
      <PreferencePill count={3}>
        <button type="button" aria-pressed={mode === 'light'} onClick={() => setMode('light')} aria-label="Light">
          <ElvanIcon name="Sun" size={18} />
        </button>
        <button type="button" aria-pressed={mode === 'auto'} onClick={() => setMode('auto')} aria-label="Auto">
          <ElvanIcon name="CircleHalf" size={18} />
        </button>
        <button type="button" aria-pressed={mode === 'dark'} onClick={() => setMode('dark')} aria-label="Dark">
          <ElvanIcon name="Moon" size={18} />
        </button>
      </PreferencePill>
    </div>
  );

  return (
    <ElvanShell
      pathname={`/${activeTab}`}
      rootPaths={['/shell', '/category', '/reader', '/controls', '/icons']}
      desktopHref="#shell"
      desktopTitle="Elvan UI"
      desktopSubtitle={`Component Explorer · ${resolvedTheme}`}
      desktopBadge="v0.2.0"
      mobileTitle="Elvan UI"
      mobileSubtitle="Component Explorer"
      navItems={NAV_ITEMS.map((item) => ({
        ...item,
        prefixes: [`/${item.key}`],
      }))}
      renderLink={renderExplorerLink}
      themeMode={mode}
      languageTriggerLabel={langOrder === 'ta' ? 'மொழி' : 'Language'}
      languagePreferences={languagePreferences}
      appearancePreferences={appearancePreferences}
      popupLinks={[
        { href: '#tokens', label: 'Design Tokens', secondaryLabel: 'CSS Vars' },
        { href: '#forms', label: 'Admin Controls', secondaryLabel: 'Inputs' },
      ]}
      desktopTopBarActions={
        <div className="topbar-controls-area">
          <button type="button" className="desktop-topbar-pill-btn" onClick={() => setActiveTab('tokens')}>
            Tokens
          </button>
          <button type="button" className="desktop-topbar-pill-btn" onClick={() => setActiveTab('forms')}>
            Forms
          </button>
        </div>
      }
      footer={
        <SiteFooter
          brand="Elvan UI"
          brandHref="#shell"
          alternateBrand="எல்வன் இடைமுக அமைப்பு"
          description="First-party visual primitives recovered directly from the original Elvan design language."
          groups={[
            {
              links: [
                { href: '#shell', label: 'Shell & Rail', alternateLabel: 'கட்டமைப்பு' },
                { href: '#category', label: 'Category Cards', alternateLabel: 'வகை அட்டைகள்' },
                { href: '#reader', label: 'Reader Controls', alternateLabel: 'வாசிப்புக் கருவிகள்' },
                { href: '#controls', label: 'Preferences', alternateLabel: 'விருப்பங்கள்' },
              ],
            },
          ]}
          copyright="© 2026 Elvan Parthasarathy — Apache-2.0 / First-Party Design System"
        />
      }
    >
      <div className="writings-page page-view fadeIn">
        <Container>
          <Section spacing="sm">
            <Stack gap={4}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <Heading level={1}>Elvan UI — Recovered Design System</Heading>
                  <Text tone="muted" size="sm">
                    Original floating vertical glass rail, mobile bottom capsule dock, 285ms spring PreferencePill,
                    category cards with fillOnPress icons, and literary reader controls.
                  </Text>
                </div>
                <Badge tone="accent">{resolvedTheme.toUpperCase()}</Badge>
              </div>
              <Divider />
            </Stack>
          </Section>

          {(activeTab === 'shell' || activeTab === 'tokens') && (
            <Section spacing="sm">
              <Stack gap={4}>
                <Heading level={2}>Core Visual Tokens (--bg-app, --bg-panel, --floating-*)</Heading>
                <div className="category-grid">
                  <div className="category-card static-card" style={{ minHeight: 'auto' }}>
                    <div className="cat-content">
                      <div className="cat-title">Light / Dark Surfaces</div>
                      <p className="cat-desc">
                        Light: <code>#F5F5F7</code> canvas, <code>#FFFFFF</code> panel, <code>#1D1D1F</code> ink.<br />
                        Dark: <code>#000000</code> canvas, <code>#121212</code> panel, <code>#FFFFFF</code> ink.
                      </p>
                    </div>
                  </div>
                  <div className="category-card static-card" style={{ minHeight: 'auto' }}>
                    <div className="cat-content">
                      <div className="cat-title">Typography & Tamil Line Height</div>
                      <p className="cat-desc" lang="ta">
                        ElvanSans (`1rem = 16px`), `--tamil-line-height: 1.65` for compact subtitles, pill labels, and multi-script prose.
                      </p>
                    </div>
                  </div>
                  <div className="category-card static-card" style={{ minHeight: 'auto' }}>
                    <div className="cat-content">
                      <div className="cat-title">Motion & Glass Physics</div>
                      <p className="cat-desc">
                        PreferencePill: <code>285ms cubic-bezier(.22, 1.15, .36, 1)</code>.<br />
                        Floating blur: <code>blur(26px) saturate(150%)</code>.
                      </p>
                    </div>
                  </div>
                </div>
              </Stack>
            </Section>
          )}

          {(activeTab === 'category' || activeTab === 'shell') && (
            <Section spacing="sm">
              <Stack gap={4}>
                <Heading level={2}>CategoryCard (`category-grid` & `fillOnPress`)</Heading>
                <div className="category-grid">
                  <CategoryCard
                    href="#category"
                    icon="Pen"
                    title="செய்யுள்கள்"
                    subTitle="Poems"
                    count={12}
                    primaryLang="ta"
                    secondaryLang="en"
                    description="என் உணர்வுகளைப் பேசும் ஓசைநயமிக்க வரிகள்."
                    subDescription="My lyrical verses and emotional expressions."
                    footerLabel="செய்யுள்களை வாசிக்க"
                    renderLink={renderExplorerLink}
                  />
                  <CategoryCard
                    href="#category"
                    icon="ChatCircleText"
                    title="பொன்மொழிகள்"
                    subTitle="Quotes"
                    count={8}
                    primaryLang="ta"
                    secondaryLang="en"
                    description="என் பட்டறிவில் உதித்த சிந்தனைத் துளிகள்."
                    subDescription="My short quotes and personal insights."
                    footerLabel="பொன்மொழிகளைப் பார்க்க"
                    renderLink={renderExplorerLink}
                  />
                  <CategoryCard
                    href="#category"
                    icon="Wrench"
                    title="கருவிகள்"
                    subTitle="Tools"
                    badge="Beta"
                    primaryLang="ta"
                    secondaryLang="en"
                    description="மொழிமாற்றி, அரிச்சுவடி, கின்னரப்பெட்டி."
                    subDescription="Transliterator, classical script trainer, piano."
                    footerLabel="திறக்க"
                    renderLink={renderExplorerLink}
                  />
                </div>
              </Stack>
            </Section>
          )}

          {(activeTab === 'reader' || activeTab === 'shell') && (
            <Section spacing="sm">
              <Stack gap={4}>
                <Heading level={2}>Reader Primitives (TranslSwitch, ExpandPill & Disclosure)</Heading>
                <div className="category-card static-card" style={{ minHeight: 'auto' }}>
                  <div className="variant-header-row" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
                    <div className="variant-badge" style={{ fontSize: '0.7rem', fontWeight: 600, letterSpacing: 2, color: 'var(--text-muted)' }}>
                      தமிழ் (மூலம்)
                    </div>
                    <TranslSwitch label="Aa" checked={translChecked} onChange={setTranslChecked} isBeta />
                  </div>
                  <p style={{ margin: '12px 0', fontSize: '1.1rem', lineHeight: 1.9 }}>
                    {translChecked
                      ? 'Chendhamizh Naadenum Poadhinilae — Inbath Thenvandhu Paayudhu Kaadhinilae!'
                      : 'செந்தமிழ் நாடெனும் போதினிலே — இன்பத் தேன்வந்து பாயுது காதினிலே!'}
                  </p>
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 12 }}>
                    <ExpandPill
                      expanded={uraiOpen}
                      aria-controls="explorer-urai"
                      primaryLabel="பொருள்"
                      secondaryLabel="Meaning"
                      primaryLang="ta"
                      secondaryLang="en"
                      onClick={() => {
                        setNotesOpen(false);
                        setUraiOpen((v) => !v);
                      }}
                    />
                    <ExpandPill
                      expanded={notesOpen}
                      aria-controls="explorer-notes"
                      primaryLabel="குறிப்புகள்"
                      secondaryLabel="Notes"
                      primaryLang="ta"
                      secondaryLang="en"
                      onClick={() => {
                        setUraiOpen(false);
                        setNotesOpen((v) => !v);
                      }}
                    />
                  </div>
                  <ReaderDisclosure id="explorer-urai" open={uraiOpen}>
                    <div className="reader-disclosure-copy">
                      CSS Grid <code>grid-template-rows: 0fr → 1fr</code> (350ms <code>cubic-bezier(0.25, 1, 0.5, 1)</code>)
                      accordion synchronized with native <code>inert</code>.
                    </div>
                  </ReaderDisclosure>
                  <ReaderDisclosure id="explorer-notes" open={notesOpen}>
                    <div className="reader-disclosure-copy">
                      Supports bilingual stacked pill text and password lock disclosure seamlessly.
                    </div>
                  </ReaderDisclosure>
                </div>
              </Stack>
            </Section>
          )}

          {(activeTab === 'controls' || activeTab === 'shell') && (
            <Section spacing="sm">
              <Stack gap={4}>
                <Heading level={2}>PreferencePill, MobileSearchDock & BottomSheet</Heading>
                <Grid columns={2}>
                  <div className="category-card static-card" style={{ minHeight: 'auto' }}>
                    {languagePreferences}
                  </div>
                  <div className="category-card static-card" style={{ minHeight: 'auto' }}>
                    <Stack gap={3}>
                      {appearancePreferences}
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <Button size="sm" variant="secondary" onClick={() => setSheetOpen(true)}>
                          Open Controls BottomSheet
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => setSearchOpen(true)}>
                          Open Search Dock
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => setDialogOpen(true)}>
                          Open Modal Dialog
                        </Button>
                      </div>
                    </Stack>
                  </div>
                </Grid>
              </Stack>
            </Section>
          )}

          {(activeTab === 'forms' || activeTab === 'icons') && (
            <Section spacing="sm">
              <Stack gap={4}>
                <Heading level={2}>Forms, Pagination & Icon Registry ({iconEntries.length})</Heading>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                  <FormField label="Text input" htmlFor="exp-field">
                    {(controlProps) => <TextField {...controlProps} placeholder="Type title..." />}
                  </FormField>
                  <SearchField value={iconQuery} onChange={setIconQuery} placeholder="Filter icons..." aria-label="Filter icons" />
                </div>
                <Pagination page={page} totalPages={5} onPageChange={setPage} />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 10 }}>
                  {iconEntries.slice(0, 24).map((name) => (
                    <div
                      key={name}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 6,
                        padding: 12,
                        borderRadius: 16,
                        background: 'var(--bg-panel)',
                      }}
                    >
                      <ElvanIcon name={name as IconName} size={22} fillOnPress />
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{name}</span>
                    </div>
                  ))}
                </div>
              </Stack>
            </Section>
          )}
        </Container>
      </div>

      <ControlsBottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="வகைகள் · Topics">
        <p style={{ margin: 0, color: 'var(--text-muted)' }}>
          Drag the top grabber downward or press Escape to dismiss with WAAPI physics.
        </p>
      </ControlsBottomSheet>

      <MobileSearchDock
        open={searchOpen}
        value={searchValue}
        onChange={setSearchValue}
        onClose={() => setSearchOpen(false)}
        placeholder="Search..."
      />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title="Elvan UI Dialog" description="Native <dialog> modal with Escape key dismissal.">
        <Text size="sm" tone="secondary">
          Focus trapping and Escape handling work across search fields and interactive inputs.
        </Text>
      </Dialog>
    </ElvanShell>
  );
}
