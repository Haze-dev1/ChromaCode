export interface TokenDefinition {
  token: string;
  label: string;
  default: string;
  type: 'ui' | 'syntax' | 'icon';
  section: string;
}

export const SYNTAX_SCOPE_MAP: Record<string, string[]> = {
  comments:    ['comment', 'comment.line', 'comment.block'],
  keywords:    ['keyword', 'keyword.control', 'storage.type'],
  strings:     ['string', 'string.quoted'],
  numbers:     ['constant.numeric'],
  booleans:    ['constant.language'],
  functions:   ['entity.name.function', 'support.function'],
  variables:   ['variable', 'variable.other'],
  parameters:  ['variable.parameter'],
  types:       ['entity.name.type', 'entity.name.class', 'support.type'],
  decorators:  ['meta.decorator', 'entity.name.function.decorator'],
  operators:   ['keyword.operator'],
  punctuation: ['punctuation', 'meta.brace'],
  tags:        ['entity.name.tag'],
  attributes:  ['entity.other.attribute-name'],
  cssProps:    ['support.type.property-name'],
  cssValues:   ['support.constant.property-value'],
  imports:     ['keyword.control.import', 'keyword.control.from']
};

export const COLOR_TOKENS: TokenDefinition[] = [
  // Workbench & Chrome
  { token: 'titleBar.activeBackground', label: 'Title Bar Active Background', default: '#333333', type: 'ui', section: 'Workbench & Chrome' },
  { token: 'titleBar.activeForeground', label: 'Title Bar Active Foreground', default: '#CCCCCC', type: 'ui', section: 'Workbench & Chrome' },
  { token: 'titleBar.inactiveBackground', label: 'Title Bar Inactive Background', default: '#2D2D2D', type: 'ui', section: 'Workbench & Chrome' },
  { token: 'titleBar.inactiveForeground', label: 'Title Bar Inactive Foreground', default: '#999999', type: 'ui', section: 'Workbench & Chrome' },
  { token: 'activityBar.background', label: 'Activity Bar Background', default: '#333333', type: 'ui', section: 'Workbench & Chrome' },
  { token: 'activityBar.foreground', label: 'Activity Bar Foreground', default: '#FFFFFF', type: 'ui', section: 'Workbench & Chrome' },
  { token: 'activityBar.inactiveForeground', label: 'Activity Bar Inactive Foreground', default: '#858585', type: 'ui', section: 'Workbench & Chrome' },
  { token: 'activityBar.border', label: 'Activity Bar Border', default: '#252526', type: 'ui', section: 'Workbench & Chrome' },
  { token: 'sideBar.background', label: 'Side Bar Background', default: '#252526', type: 'ui', section: 'Workbench & Chrome' },
  { token: 'sideBar.foreground', label: 'Side Bar Foreground', default: '#CCCCCC', type: 'ui', section: 'Workbench & Chrome' },
  { token: 'sideBar.border', label: 'Side Bar Border', default: '#252526', type: 'ui', section: 'Workbench & Chrome' },
  { token: 'statusBar.background', label: 'Status Bar Background', default: '#007ACC', type: 'ui', section: 'Workbench & Chrome' },
  { token: 'statusBar.foreground', label: 'Status Bar Foreground', default: '#FFFFFF', type: 'ui', section: 'Workbench & Chrome' },
  { token: 'statusBar.noFolderBackground', label: 'Status Bar No Folder Background', default: '#68217A', type: 'ui', section: 'Workbench & Chrome' },
  { token: 'statusBar.debuggingBackground', label: 'Status Bar Debugging Background', default: '#CC6633', type: 'ui', section: 'Workbench & Chrome' },

  // Editor Core
  { token: 'editor.background', label: 'Editor Background', default: '#1E1E1E', type: 'ui', section: 'Editor Core' },
  { token: 'editor.foreground', label: 'Editor Foreground', default: '#D4D4D4', type: 'ui', section: 'Editor Core' },
  { token: 'editor.lineHighlightBackground', label: 'Editor Line Highlight Background', default: '#2A2D2E', type: 'ui', section: 'Editor Core' },
  { token: 'editor.selectionBackground', label: 'Editor Selection Background', default: '#264F78', type: 'ui', section: 'Editor Core' },
  { token: 'editor.selectionHighlightBackground', label: 'Editor Selection Highlight Background', default: '#ADD6FF26', type: 'ui', section: 'Editor Core' },
  { token: 'editor.wordHighlightBackground', label: 'Editor Word Highlight Background', default: '#575757B8', type: 'ui', section: 'Editor Core' },
  { token: 'editor.findMatchBackground', label: 'Editor Find Match Background', default: '#515C6A', type: 'ui', section: 'Editor Core' },
  { token: 'editor.findMatchHighlightBackground', label: 'Editor Find Match Highlight Background', default: '#EA5C0055', type: 'ui', section: 'Editor Core' },
  { token: 'editorCursor.foreground', label: 'Editor Cursor Foreground', default: '#AEAFAD', type: 'ui', section: 'Editor Core' },
  { token: 'editorLineNumber.foreground', label: 'Editor Line Number Foreground', default: '#858585', type: 'ui', section: 'Editor Core' },
  { token: 'editorLineNumber.activeForeground', label: 'Editor Line Number Active Foreground', default: '#C6C6C6', type: 'ui', section: 'Editor Core' },
  { token: 'editorIndentGuide.background', label: 'Editor Indent Guide Background', default: '#404040', type: 'ui', section: 'Editor Core' },
  { token: 'editorWhitespace.foreground', label: 'Editor Whitespace Foreground', default: '#E3E4E229', type: 'ui', section: 'Editor Core' },
  { token: 'editorRuler.foreground', label: 'Editor Ruler Foreground', default: '#5A5A5A', type: 'ui', section: 'Editor Core' },

  // Syntax / Token Colors (TextMate)
  { token: 'comments', label: 'Comments', default: '#6A9955', type: 'syntax', section: 'Syntax Colors' },
  { token: 'keywords', label: 'Keywords', default: '#C586C0', type: 'syntax', section: 'Syntax Colors' },
  { token: 'strings', label: 'Strings', default: '#CE9178', type: 'syntax', section: 'Syntax Colors' },
  { token: 'numbers', label: 'Numbers', default: '#B5CEA8', type: 'syntax', section: 'Syntax Colors' },
  { token: 'booleans', label: 'Booleans', default: '#569CD6', type: 'syntax', section: 'Syntax Colors' },
  { token: 'functions', label: 'Functions & Methods', default: '#DCDCAA', type: 'syntax', section: 'Syntax Colors' },
  { token: 'variables', label: 'Variables', default: '#9CDCFE', type: 'syntax', section: 'Syntax Colors' },
  { token: 'parameters', label: 'Parameters', default: '#9CDCFE', type: 'syntax', section: 'Syntax Colors' },
  { token: 'types', label: 'Types & Classes', default: '#4EC9B0', type: 'syntax', section: 'Syntax Colors' },
  { token: 'decorators', label: 'Decorators', default: '#DCDCAA', type: 'syntax', section: 'Syntax Colors' },
  { token: 'operators', label: 'Operators', default: '#D4D4D4', type: 'syntax', section: 'Syntax Colors' },
  { token: 'punctuation', label: 'Punctuation', default: '#D4D4D4', type: 'syntax', section: 'Syntax Colors' },
  { token: 'tags', label: 'Tags (HTML/XML)', default: '#569CD6', type: 'syntax', section: 'Syntax Colors' },
  { token: 'attributes', label: 'Attributes', default: '#9CDCFE', type: 'syntax', section: 'Syntax Colors' },
  { token: 'cssProps', label: 'CSS Properties', default: '#9CDCFE', type: 'syntax', section: 'Syntax Colors' },
  { token: 'cssValues', label: 'CSS Values', default: '#CE9178', type: 'syntax', section: 'Syntax Colors' },
  { token: 'imports', label: 'Imports', default: '#C586C0', type: 'syntax', section: 'Syntax Colors' },

  // Tabs & Editor Groups
  { token: 'tab.activeBackground', label: 'Tab Active Background', default: '#1E1E1E', type: 'ui', section: 'Tabs & Editor Groups' },
  { token: 'tab.activeForeground', label: 'Tab Active Foreground', default: '#FFFFFF', type: 'ui', section: 'Tabs & Editor Groups' },
  { token: 'tab.inactiveBackground', label: 'Tab Inactive Background', default: '#2D2D2D', type: 'ui', section: 'Tabs & Editor Groups' },
  { token: 'tab.inactiveForeground', label: 'Tab Inactive Foreground', default: '#999999', type: 'ui', section: 'Tabs & Editor Groups' },
  { token: 'tab.border', label: 'Tab Border', default: '#252526', type: 'ui', section: 'Tabs & Editor Groups' },
  { token: 'tab.activeBorderTop', label: 'Tab Active Border Top', default: '#00000000', type: 'ui', section: 'Tabs & Editor Groups' },
  { token: 'editorGroup.border', label: 'Editor Group Border', default: '#444444', type: 'ui', section: 'Tabs & Editor Groups' },
  { token: 'editorGroupHeader.tabsBackground', label: 'Editor Group Header Tabs Background', default: '#252526', type: 'ui', section: 'Tabs & Editor Groups' },

  // Panels (Terminal, Output, Debug)
  { token: 'panel.background', label: 'Panel Background', default: '#1E1E1E', type: 'ui', section: 'Panels' },
  { token: 'panel.border', label: 'Panel Border', default: '#80808059', type: 'ui', section: 'Panels' },
  { token: 'terminal.background', label: 'Terminal Background', default: '#1E1E1E', type: 'ui', section: 'Panels' },
  { token: 'terminal.foreground', label: 'Terminal Foreground', default: '#CCCCCC', type: 'ui', section: 'Panels' },
  { token: 'terminal.ansiBlack', label: 'Terminal ANSI Black', default: '#000000', type: 'ui', section: 'Panels' },
  { token: 'terminal.ansiRed', label: 'Terminal ANSI Red', default: '#CD3131', type: 'ui', section: 'Panels' },
  { token: 'terminal.ansiGreen', label: 'Terminal ANSI Green', default: '#0DBC79', type: 'ui', section: 'Panels' },
  { token: 'terminal.ansiYellow', label: 'Terminal ANSI Yellow', default: '#E5E510', type: 'ui', section: 'Panels' },
  { token: 'terminal.ansiBlue', label: 'Terminal ANSI Blue', default: '#2472C8', type: 'ui', section: 'Panels' },
  { token: 'terminal.ansiMagenta', label: 'Terminal ANSI Magenta', default: '#BC3FBC', type: 'ui', section: 'Panels' },
  { token: 'terminal.ansiCyan', label: 'Terminal ANSI Cyan', default: '#11A8CD', type: 'ui', section: 'Panels' },
  { token: 'terminal.ansiWhite', label: 'Terminal ANSI White', default: '#E5E5E5', type: 'ui', section: 'Panels' },
  { token: 'terminal.ansiBrightBlack', label: 'Terminal ANSI Bright Black', default: '#666666', type: 'ui', section: 'Panels' },
  { token: 'terminal.ansiBrightRed', label: 'Terminal ANSI Bright Red', default: '#F14C4C', type: 'ui', section: 'Panels' },
  { token: 'terminal.ansiBrightGreen', label: 'Terminal ANSI Bright Green', default: '#23D18B', type: 'ui', section: 'Panels' },
  { token: 'terminal.ansiBrightYellow', label: 'Terminal ANSI Bright Yellow', default: '#F5F543', type: 'ui', section: 'Panels' },
  { token: 'terminal.ansiBrightBlue', label: 'Terminal ANSI Bright Blue', default: '#3B8EEA', type: 'ui', section: 'Panels' },
  { token: 'terminal.ansiBrightMagenta', label: 'Terminal ANSI Bright Magenta', default: '#D670D6', type: 'ui', section: 'Panels' },
  { token: 'terminal.ansiBrightCyan', label: 'Terminal ANSI Bright Cyan', default: '#29B8DB', type: 'ui', section: 'Panels' },
  { token: 'terminal.ansiBrightWhite', label: 'Terminal ANSI Bright White', default: '#E5E5E5', type: 'ui', section: 'Panels' },

  // Input & Dropdowns
  { token: 'input.background', label: 'Input Background', default: '#3C3C3C', type: 'ui', section: 'Input & Dropdowns' },
  { token: 'input.foreground', label: 'Input Foreground', default: '#CCCCCC', type: 'ui', section: 'Input & Dropdowns' },
  { token: 'input.border', label: 'Input Border', default: '#00000000', type: 'ui', section: 'Input & Dropdowns' },
  { token: 'input.placeholderForeground', label: 'Input Placeholder Foreground', default: '#A6A6A6', type: 'ui', section: 'Input & Dropdowns' },
  { token: 'dropdown.background', label: 'Dropdown Background', default: '#3C3C3C', type: 'ui', section: 'Input & Dropdowns' },
  { token: 'dropdown.foreground', label: 'Dropdown Foreground', default: '#F0F0F0', type: 'ui', section: 'Input & Dropdowns' },
  { token: 'dropdown.border', label: 'Dropdown Border', default: '#3C3C3C', type: 'ui', section: 'Input & Dropdowns' },

  // Lists & Trees
  { token: 'list.activeSelectionBackground', label: 'List Active Selection Background', default: '#04395E', type: 'ui', section: 'Lists & Trees' },
  { token: 'list.activeSelectionForeground', label: 'List Active Selection Foreground', default: '#FFFFFF', type: 'ui', section: 'Lists & Trees' },
  { token: 'list.hoverBackground', label: 'List Hover Background', default: '#2A2D2E', type: 'ui', section: 'Lists & Trees' },
  { token: 'list.inactiveSelectionBackground', label: 'List Inactive Selection Background', default: '#37373D', type: 'ui', section: 'Lists & Trees' },
  { token: 'list.focusBackground', label: 'List Focus Background', default: '#062F4A', type: 'ui', section: 'Lists & Trees' },
  { token: 'list.highlightForeground', label: 'List Highlight Foreground', default: '#0097FB', type: 'ui', section: 'Lists & Trees' },
  { token: 'tree.indentGuidesStroke', label: 'Tree Indent Guides Stroke', default: '#585858', type: 'ui', section: 'Lists & Trees' },

  // Notifications & Dialogs
  { token: 'notifications.background', label: 'Notifications Background', default: '#252526', type: 'ui', section: 'Notifications & Dialogs' },
  { token: 'notifications.foreground', label: 'Notifications Foreground', default: '#CCCCCC', type: 'ui', section: 'Notifications & Dialogs' },
  { token: 'notifications.border', label: 'Notifications Border', default: '#303031', type: 'ui', section: 'Notifications & Dialogs' },
  { token: 'notificationLink.foreground', label: 'Notification Link Foreground', default: '#3794FF', type: 'ui', section: 'Notifications & Dialogs' },

  // Buttons & Badges
  { token: 'button.background', label: 'Button Background', default: '#0E639C', type: 'ui', section: 'Buttons & Badges' },
  { token: 'button.foreground', label: 'Button Foreground', default: '#FFFFFF', type: 'ui', section: 'Buttons & Badges' },
  { token: 'button.hoverBackground', label: 'Button Hover Background', default: '#1177BB', type: 'ui', section: 'Buttons & Badges' },
  { token: 'button.secondaryBackground', label: 'Button Secondary Background', default: '#3A3D41', type: 'ui', section: 'Buttons & Badges' },
  { token: 'button.secondaryForeground', label: 'Button Secondary Foreground', default: '#FFFFFF', type: 'ui', section: 'Buttons & Badges' },
  { token: 'badge.background', label: 'Badge Background', default: '#4D4D4D', type: 'ui', section: 'Buttons & Badges' },
  { token: 'badge.foreground', label: 'Badge Foreground', default: '#FFFFFF', type: 'ui', section: 'Buttons & Badges' },

  // Git Decorations
  { token: 'gitDecoration.addedResourceForeground', label: 'Git Added Resource Foreground', default: '#81B88B', type: 'ui', section: 'Git Decorations' },
  { token: 'gitDecoration.modifiedResourceForeground', label: 'Git Modified Resource Foreground', default: '#E2C08D', type: 'ui', section: 'Git Decorations' },
  { token: 'gitDecoration.deletedResourceForeground', label: 'Git Deleted Resource Foreground', default: '#C74E39', type: 'ui', section: 'Git Decorations' },
  { token: 'gitDecoration.untrackedResourceForeground', label: 'Git Untracked Resource Foreground', default: '#73C991', type: 'ui', section: 'Git Decorations' },
  { token: 'gitDecoration.conflictingResourceForeground', label: 'Git Conflicting Resource Foreground', default: '#E4676B', type: 'ui', section: 'Git Decorations' },

  // Diff Editor
  { token: 'diffEditor.insertedTextBackground', label: 'Diff Editor Inserted Text Background', default: '#9BB95533', type: 'ui', section: 'Diff Editor' },
  { token: 'diffEditor.removedTextBackground', label: 'Diff Editor Removed Text Background', default: '#FF000033', type: 'ui', section: 'Diff Editor' },
  { token: 'diffEditor.insertedLineBackground', label: 'Diff Editor Inserted Line Background', default: '#00000000', type: 'ui', section: 'Diff Editor' },
  { token: 'diffEditor.removedLineBackground', label: 'Diff Editor Removed Line Background', default: '#00000000', type: 'ui', section: 'Diff Editor' },

  // Scrollbar & Minimap
  { token: 'scrollbar.shadow', label: 'Scrollbar Shadow', default: '#000000', type: 'ui', section: 'Scrollbar & Minimap' },
  { token: 'scrollbarSlider.background', label: 'Scrollbar Slider Background', default: '#79797966', type: 'ui', section: 'Scrollbar & Minimap' },
  { token: 'scrollbarSlider.hoverBackground', label: 'Scrollbar Slider Hover Background', default: '#646464B3', type: 'ui', section: 'Scrollbar & Minimap' },
  { token: 'scrollbarSlider.activeBackground', label: 'Scrollbar Slider Active Background', default: '#BFBFBF66', type: 'ui', section: 'Scrollbar & Minimap' },
  { token: 'minimap.selectionHighlight', label: 'Minimap Selection Highlight', default: '#264F78', type: 'ui', section: 'Scrollbar & Minimap' },
  { token: 'minimapSlider.background', label: 'Minimap Slider Background', default: '#79797933', type: 'ui', section: 'Scrollbar & Minimap' },

  // Peek View
  { token: 'peekView.border', label: 'Peek View Border', default: '#007ACC', type: 'ui', section: 'Peek View' },
  { token: 'peekViewEditor.background', label: 'Peek View Editor Background', default: '#001F33', type: 'ui', section: 'Peek View' },
  { token: 'peekViewResult.background', label: 'Peek View Result Background', default: '#252526', type: 'ui', section: 'Peek View' },
  { token: 'peekViewTitle.background', label: 'Peek View Title Background', default: '#1E1E1E', type: 'ui', section: 'Peek View' },

  // --- Explorer & Icons ---
  // File & Folder Labels
  { token: 'foreground', label: 'Foreground', default: '#CCCCCC', type: 'ui', section: 'Explorer & Icons' },
  { token: 'list.inactiveSelectionForeground', label: 'List Inactive Selection Foreground', default: '#CCCCCC', type: 'ui', section: 'Explorer & Icons' },
  { token: 'list.hoverForeground', label: 'List Hover Foreground', default: '#CCCCCC', type: 'ui', section: 'Explorer & Icons' },
  { token: 'list.focusForeground', label: 'List Focus Foreground', default: '#CCCCCC', type: 'ui', section: 'Explorer & Icons' },
  { token: 'list.deemphasizedForeground', label: 'List Deemphasized Foreground', default: '#8C8C8C', type: 'ui', section: 'Explorer & Icons' },
  
  // Row Backgrounds
  { token: 'list.dropBackground', label: 'List Drop Background', default: '#383B3D', type: 'ui', section: 'Explorer & Icons' },
  
  // Tree Structure Lines
  { token: 'tree.inactiveIndentGuidesStroke', label: 'Tree Inactive Indent Guides Stroke', default: '#58585880', type: 'ui', section: 'Explorer & Icons' },

  // Git-decorated Labels in Explorer
  { token: 'gitDecoration.ignoredResourceForeground', label: 'Git Ignored Resource Foreground', default: '#8C8C8C', type: 'ui', section: 'Explorer & Icons' },
  { token: 'gitDecoration.renamedResourceForeground', label: 'Git Renamed Resource Foreground', default: '#73C991', type: 'ui', section: 'Explorer & Icons' },

  // Explorer Section Headers
  { token: 'sideBarSectionHeader.background', label: 'Side Bar Section Header Background', default: '#80808033', type: 'ui', section: 'Explorer & Icons' },
  { token: 'sideBarSectionHeader.foreground', label: 'Side Bar Section Header Foreground', default: '#CCCCCC', type: 'ui', section: 'Explorer & Icons' },
  { token: 'sideBarSectionHeader.border', label: 'Side Bar Section Header Border', default: '#00000000', type: 'ui', section: 'Explorer & Icons' },

  // Icons
  { token: 'icon.foreground', label: 'Workbench Icon Color (activity bar, toolbar, panels)', default: '#C5C5C5', type: 'ui', section: 'Explorer & Icons' }
];
