# ACA Component Code Guide

## Comprehensive Reference for AI Agents

This guide codifies the Alfresco Content Application (ACA) monorepo conventions.
Follow these rules when adding, building, extending, or removing components.

---

## Table of Contents

1. [Directory Structure](#1-directory-structure)
2. [Core Principle: Reuse Before Reinvent](#2-core-principle-reuse-before-reinvent)
3. [Existing Reusable Assets Inventory](#3-existing-reusable-assets-inventory)
4. [Component Architecture Patterns](#4-component-architecture-patterns)
5. [File Naming & Organization](#5-file-naming--organization)
6. [Component Class Structure](#6-component-class-structure)
7. [Import Ordering Convention](#7-import-ordering-convention)
8. [Standalone Component Pattern](#8-standalone-component-pattern)
9. [NgRx Integration](#9-ngrx-integration)
10. [Service Layer](#10-service-layer)
11. [Dialog Patterns](#11-dialog-patterns)
12. [Directive Patterns](#12-directive-patterns)
13. [Route Registration](#13-route-registration)
14. [Extension Registration (app.extensions.json)](#14-extension-registration-appextensionsjson)
15. [CSS/SCSS Conventions](#15-cssscss-conventions)
16. [ACI (ADF Component Integration)](#16-aci-adf-component-integration)
17. [How to Add a New Page](#17-how-to-add-a-new-page)
18. [How to Add a New Action](#18-how-to-add-a-new-action)
19. [How to Add a New Dialog](#19-how-to-add-a-new-dialog)
20. [How to Extend an Existing Component](#20-how-to-extend-an-existing-component)
21. [How to Remove a Component](#21-how-to-remove-a-component)
22. [JSON Extension References](#22-json-extension-references)
23. [Service & API Reuse: Integrating Existing Backend Services Before Building Custom](#23-service--api-reuse-integrating-existing-backend-services-before-building-custom)
24. [UI Action Systems: Extension-Driven vs Structural](#24-ui-action-systems-extension-driven-vs-structural)

---

## 1. Directory Structure

### Project Layout (Monorepo)

```
aca/
├── app/                                    # Application bootstrapping
│   ├── src/app/
│   │   ├── app.config.ts                   # Main app config (providers, bootstrap)
│   │   ├── app.components.ts               # Root component
│   │   ├── app.routes.ts                   # Login route only
│   │   └── components/login/               # Login wrapper component
│   └── src/app.config.json                 # App configuration (OAuth, theme, etc.)
│
├── projects/
│   ├── aca-content/src/lib/                # == MAIN LIBRARY ==
│   │   ├── components/                     # All UI components
│   │   ├── directives/                     # Attribute directives
│   │   ├── dialogs/                        # Dialog components
│   │   ├── services/                       # Business logic services
│   │   ├── store/                          # NgRx effects + reducer
│   │   ├── ui/                             # SCSS theme, mixins, variables
│   │   ├── aca-content.module.ts           # Module (if needed)
│   │   └── aca-content.routes.ts           # == ALL APPLICATION ROUTES ==
│   │
│   └── aca-shared/src/lib/                 # == SHARED UTILITIES ==
│       ├── services/                       # ContentApiService, AppService, etc.
│       ├── components/                     # PageLayout, Toolbar, InfoDrawer
│       ├── directives/                     # ContextMenu, Pagination
│       ├── models/                         # ExtensionRoute, Badge, ViewerRules
│       └── constants/                      # MIME types
│
├── projects/aca-shared/store/src/          # == NGRX STORE ==
│   ├── states/app.state.ts                 # AppState + AppStore interfaces
│   ├── actions/                            # All action classes
│   ├── selectors/app.selectors.ts          # All selectors
│   └── effects/router.effects.ts           # Navigation effects
│
└── projects/aca-content/assets/
    └── app.extensions.json                 # == DECLARATIVE UI CONFIG ==
```

### Component Folder Structure

Every component gets its own folder with kebab-case naming:

```
component-name/
├── component-name.component.ts
├── component-name.component.html
├── component-name.component.scss
└── component-name.component.spec.ts
```

**Never** put multiple components in the same folder unless they are tightly coupled
(e.g., `toolbar/toggle-favorite/`, `toolbar/toggle-favorite-library/`).

---

## 2. Core Principle: Reuse Before Reinvent

### The Golden Rule

**Always check existing Alfresco/ACA code before writing anything new.** The Alfresco ecosystem (ADF + ACA) provides a rich set of components, services, directives, and store actions that cover most common ECM scenarios. Your first instinct must be to find and reuse — not to create from scratch.

Every new feature must follow this decision hierarchy:

### Reuse Hierarchy (Preference Order)

```
1. ADF framework components   (adf-*)           → Most preferred
2. ACA shared components      (aca-*, app-*)    → Second
3. ACA shared services        (ContentApiService, etc.)
4. ACA directives             ([acaDocumentList], etc.)
5. ACA NgRx store actions     (SetSelectedNodesAction, etc.)
6. Custom wrapper components  (wrapping ADF/ACA) → When nothing else fits
7. New custom code            (inspired by ADF/ACA patterns) → Last resort
```

### Decision Flowchart

```
Need a feature?
    │
    ├─ Does an ADF component do this?       → USE IT directly in template
    ├─ Does an ACA shared component do it?  → USE IT or EXTEND it
    ├─ Does an ACA service cover the API?   → USE ContentApiService
    ├─ Does a directive add the behavior?   → USE [acaDocumentList] etc.
    ├─ Is there a store action already?     → DISPATCH it
    └─ Nothing exists?
         ├─ Can you wrap an ADF component?  → CREATE wrapper (Pattern C)
         └─ Need fully custom?              → CREATE custom (inspired by existing)
```

### When to Reuse

| Scenario | What to Use |
|----------|-------------|
| Need a document list | `adf-document-list` + `acaDocumentList` directive |
| Need file upload | `adf-upload-button` / `adf-upload-drag-area` |
| Need search | `adf-search-control` / configure in `app.extensions.json` |
| Need content metadata | `adf-content-metadata` or `MetadataTabComponent` wrapper |
| Need version management | `adf-version-manager` or `VersionsTabComponent` wrapper |
| Need permissions | `adf-permission-list` |
| Need login | `AppLoginComponent` (wraps `adf-login`) |
| Need language picker | `LanguagePickerComponent` wrapper |
| Need viewer/preview | ADF viewer via `createViewRoutes()` |
| Need tags | `adf-tag-node-list` or `TagsColumnComponent` wrapper |
| Need breadcrumb | `adf-breadcrumb` |
| Need pagination | `adf-pagination` + `acaPagination` directive |
| Need info drawer | `aca-info-drawer` layout component |
| Need page layout | `aca-page-layout` container |
| Need toolbar | `aca-toolbar` component |
| Need notifications | `adf-notification-service` / `NotificationService` |
| Need API call | `ContentApiService` — never call JS API directly |
| Need node selection | Dispatch `SetSelectedNodesAction` |
| Need navigation | Dispatch `NavigateToFolder` / `NavigateToParent` |
| Need info drawer toggle | Dispatch `ToggleInfoDrawerAction` |
| Need cross-component event | `AppHookService` event bus |

### When to Create Custom Code

| Scenario | Action |
|----------|--------|
| ADF doesn't support the required layout | Create wrapper or custom component |
| Component needs tight NgRx integration | Create custom component |
| Performance requires OnPush + custom logic | Create custom component |
| Visually distinct from ADF defaults | Create custom component |
| Custom workflow / business logic | Create custom service + component |

### Commenting Convention: Reuse vs. Custom

Every file MUST clearly document:
1. **What existing code is being reused** — which ADF component, ACA service, directive, or store action
2. **What is custom** and why it could not be reused
3. **What existing code inspired the custom implementation** — e.g. "inspired by `document-details.component.ts`" or "pattern from `MetadataTabComponent`"

#### Comment Template for Reuse

```typescript
// ── Reuse ──────────────────────────────────────────
// Uses adf-document-list for the file listing grid,
// enhanced by acaDocumentList directive for ACA-specific
// selection behavior. See files.component.html for reference.
```

#### Comment Template for Custom Code

```typescript
// ── Custom ─────────────────────────────────────────
// Custom workflow dialog because ADF does not provide
// a workflow initiation component.
// Inspired by: ChangeOwnerDialogComponent for dialog structure
//              and MetadataTabComponent for form layout
```

#### Where to Place These Comments

- At the top of each new class / interface
- Above each import from existing Alfresco code
- Above each method that calls existing Alfresco services or store
- At the top of any fully custom implementation block

---

## 3. Existing Reusable Assets Inventory

This section catalogs every reusable asset in the ACA monorepo. Before writing any new code, consult this inventory.

### 3.1 ADF Components (Directly Usable)

Import these directly in component `imports` arrays:

| Component | Import Path | Purpose |
|-----------|-------------|---------|
| `DocumentListComponent` | `@alfresco/adf-content-services` | File/folder listing with sorting, selection, drag-and-drop |
| `BreadcrumbComponent` | `@alfresco/adf-content-services` | Navigation breadcrumb trail |
| `PaginationComponent` | `@alfresco/adf-content-services` | Page navigation controls |
| `UploadButtonComponent` | `@alfresco/adf-content-services` | File upload button |
| `UploadDragAreaComponent` | `@alfresco/adf-content-services` | Drag-and-drop upload zone |
| `ContentMetadataComponent` | `@alfresco/adf-content-services` | Metadata display and editing |
| `VersionManagerComponent` | `@alfresco/adf-content-services` | Version history and management |
| `TagNodeListComponent` | `@alfresco/adf-content-services` | Tag display and editing |
| `PermissionListComponent` | `@alfresco/adf-content-services` | Permission management |
| `SearchControlComponent` | `@alfresco/adf-content-services` | Search input control |
| `LoginComponent` | `@alfresco/adf-core` | Authentication login form |
| `IconComponent` | `@alfresco/adf-core` | SVG icon rendering |
| `LanguageMenuComponent` | `@alfresco/adf-core` | Language selection menu |
| `DialogComponent` | `@alfresco/adf-core` | Generic dialog shell (content injection pattern) |
| `DynamicExtensionComponent` | `@alfresco/adf-extensions` | Dynamic extension point rendering |
| `NotificationService` | `@alfresco/adf-core` | Snackbar notification service |

### 3.2 ACA Shared Components (Wrappers & Layout)

Located in `projects/aca-shared/src/lib/components/`:

| Component | Selector | Purpose | Reuse Pattern |
|-----------|----------|---------|---------------|
| `PageLayoutComponent` | `aca-page-layout` | Standard page container with header/content | Use as layout shell |
| `ToolbarComponent` | `aca-toolbar` | Context-aware toolbar with action buttons | Use in page header |
| `InfoDrawerComponent` | `aca-info-drawer` | Right-side info panel for details view | Use for detail panels |
| `SidebarActionComponent` | — | Sidebar action buttons | Extension registration |

### 3.3 ACA Services

#### Shared Services (`projects/aca-shared/src/lib/services/`)

| Service | File | Purpose |
|---------|------|---------|
| `ContentApiService` | `content-api.service.ts` | **Primary API gateway** — wraps Alfresco JS API calls. NEVER call the JS API directly. All HTTP communication goes through this. |
| `AppService` | `app.service.ts` | Application-level state (header config, shared links, version info, repository info) |
| `AppHookService` | `app-hook.service.ts` | Event bus for cross-component communication. Available hooks: `nodesDeleted`, `libraryDeleted`, `libraryCreated`, `libraryUpdated`, `libraryJoined`, `libraryLeft`, `linksUnshared`, `favoriteLibraryToggle`, `joinLibraryToggle` |
| `AuthService` | `auth.service.ts` | Authentication checks and login redirect |
| `PermissionService` | `permission.service.ts` | Permission evaluation for nodes (canUpdate, canDelete, canUpload) |
| `ProfileService` | `profile.service.ts` | User profile management |
| `ExtensionService` | `extension.service.ts` | Extension loading, rule evaluation, component registration |

#### Content Services (`projects/aca-content/src/lib/services/`)

| Service | File | Purpose |
|---------|------|---------|
| `ContentManagementService` | `content-management.service.ts` | Copy, move, delete, favorite, share, link operations |
| `TemplatesService` | `templates.service.ts` | Template management for create-from-template |
| `SavedSearchesService` | `saved-searches.service.ts` | Saved search persistence |

### 3.4 ACA Directives

| Directive | Selector | Location | Purpose |
|-----------|----------|----------|---------|
| `DocumentListDirective` | `[acaDocumentList]` | `aca-shared/src/lib/directives/` | Enhances `adf-document-list` with ACA selection, navigation, and double-click behavior |
| `ContextActionsDirective` | `[acaContextActions]` | `aca-shared/src/lib/directives/` | Adds context menu support to elements |
| `PaginationDirective` | `[acaPagination]` | `aca-shared/src/lib/directives/` | Enhances `adf-pagination` with ACA sorting preferences |

### 3.5 NgRx Store Assets

#### Action Classes (`projects/aca-shared/store/src/actions/`)

| Action | File | Purpose |
|--------|------|---------|
| `SetSelectedNodesAction` | `node.actions.ts` | Update node selection in store |
| `NavigateToFolder` | `app.actions.ts` | Navigate to a folder node |
| `NavigateToParent` | `app.actions.ts` | Navigate to parent folder |
| `NavigateToPreviousPage` | `app.actions.ts` | Go back in navigation history |
| `ToggleInfoDrawerAction` | `app.actions.ts` | Open/close info drawer |
| `SetInfoDrawerStateAction` | `app.actions.ts` | Explicitly set info drawer open/closed |
| `SetInfoDrawerMetadataAspectAction` | `app.actions.ts` | Set active metadata aspect in info drawer |
| `SetRepositoryInfoAction` | `app.actions.ts` | Set repository information in state |
| `SetUserProfileAction` | `app.actions.ts` | Update current user profile |

#### Selectors (`projects/aca-shared/store/src/selectors/app.selectors.ts`)

| Selector | Returns |
|----------|---------|
| `getAppSelection` | Current selection state (selected nodes, selected library) |
| `getCurrentFolder` | Currently browsed folder node |
| `isInfoDrawerOpened` | Whether info drawer is open |
| `isAdmin` | Whether current user has admin privileges |
| `getUserProfile` | Current user profile data |

### 3.6 ACA Models, Constants & Utilities

| File | Contents |
|------|----------|
| `projects/aca-shared/src/lib/models/` | `ExtensionRoute`, `Badge`, `ViewerRules`, `SearchConfig` interfaces |
| `projects/aca-shared/src/lib/constants/mime-type.ts` | MIME type constants for file-type detection |
| `projects/aca-shared/src/lib/constants/overlay-constants.ts` | Overlay configuration constants |

### 3.7 Key Reference Components (Pattern Examples)

When building new components, study these existing examples for the correct pattern:

| Component | Location | Pattern | What to Learn |
|-----------|----------|---------|---------------|
| `FilesComponent` | `components/files/` | Page (Pattern A) | Full page with document list, toolbar, pagination, breadcrumb, search |
| `DocumentDetailsComponent` | `components/document-details/` | Detail panel | Info drawer wiring, action buttons, tab integration, sidebar layout |
| `MetadataTabComponent` | `components/info-drawer/metadata-tab/` | Wrapper (Pattern C) | How to wrap `ContentMetadataComponent` with ACA customizations |
| `VersionsTabComponent` | `components/info-drawer/versions-tab/` | Wrapper (Pattern C) | How to wrap `VersionManagerComponent` |
| `CommentsTabComponent` | `components/info-drawer/comments-tab/` | Standalone Custom (Pattern B) | How to build a custom info-drawer tab from scratch |
| `ChangeOwnerDialogComponent` | `dialogs/change-owner/` | Dialog (Pattern A) | Form dialog with MatDialog, validation, service injection |
| `NodeInformationComponent` | `dialogs/node-information/` | Dialog (Pattern B) | ADF Dialog content injection pattern |
| `LanguagePickerComponent` | `components/language-picker/` | Wrapper (Pattern C) | Simple ADF component wrapper with custom styling |
| `TagsColumnComponent` | `components/tags-column/` | Mixed | Custom document list column that wraps ADF tag list |
| `CustomNameColumnComponent` | `components/custom-name-column/` | Extend (inheritance) | Extending an ADF component class |

### 3.8 Assets & Configuration

| File | Purpose |
|------|---------|
| `projects/aca-content/assets/app.extensions.json` | All UI configuration — toolbar, navbar, context menu, viewer toolbar, sidebar tabs, search configurations, document list column presets, create menu |
| `projects/aca-content/src/lib/ui/` | SCSS variables, custom properties (`--theme-*`, `--adf-*`, `--mat-sys-*`), mixins, theme definitions, Material selector references |
| `src/assets/i18n/` | Translation files (40+ languages), key-value format for all user-facing strings |

---

## 4. Component Architecture Patterns

ACA components fall into four distinct patterns:

### Pattern A: Page Component (Document List Pages)

Extends `PageComponent` from `@alfresco/aca-shared`. Used for list/browse pages.

```typescript
export class FilesComponent extends PageComponent implements OnInit {
  // Injects parent services
  private readonly contentApi = inject(ContentApiService);

  ngOnInit(): void {
    super.ngOnInit();
    // Component-specific init
  }
}
```

**Existing examples:** FilesComponent, FavoritesComponent, SharedFilesComponent,
RecentFilesComponent, TrashcanComponent, LibrariesBaseComponent, SearchResultsComponent

### Pattern B: Standalone Custom Component

For toolbars, info-drawer tabs, widgets, dialogs. No base class.

```typescript
@Component({
  selector: 'aca-component-name',
  imports: [MatButtonModule, TranslatePipe],
  templateUrl: './component-name.component.html',
  styleUrls: ['./component-name.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ComponentNameComponent {
  private readonly store = inject(Store);
  // ...
}
```

### Pattern C: ADF Wrapper Component

Wraps an ADF component with ACA-specific styling and behavior.

```typescript
@Component({
  selector: 'aca-component-name',
  imports: [ActualAdfComponent, TranslatePipe],
  template: `<adf-actual-component [input1]="value1" />`
})
export class ComponentNameComponent {
  // Adds ACA-specific logic around ADF component
}
```

**Existing examples:** MetadataTabComponent (wraps `ContentMetadataComponent`),
VersionsTabComponent (wraps `VersionManagerComponent`),
LanguagePickerComponent (wraps `LanguageMenuComponent`),
TagsColumnComponent (wraps `TagNodeListComponent`)

### Pattern D: ADF Extension Component

Registered declaratively in `app.extensions.json` and resolved via `DynamicExtensionComponent`.

```typescript
@Component({
  selector: 'aca-custom-extension',
  template: `...`
})
export class CustomExtensionComponent {
  // No route registration — JSON defines where it appears
}
```

**Existing examples:** CustomContextMenuComponent, ToolbarActionComponent

---

## 5. File Naming & Organization

### File naming: **kebab-case**

```
✅ component-name.component.ts
✅ component-name.component.html
✅ component-name.component.scss
✅ component-name.component.spec.ts

❌ componentName.component.ts
❌ ComponentName.component.ts
❌ component_name.component.ts
```

### Class naming: **PascalCase + Component/Service/Directive suffix**

```typescript
✅ FilesComponent
✅ ContentManagementService
✅ DocumentListDirective
✅ ChangeOwnerDialogComponent

❌ Files
❌ content_manager_service
```

### Selector naming: **`aca-*` or `app-*`**

| Prefix | Usage |
|--------|-------|
| `aca-*` | Page-level components, list views, direct child components |
| `app-*` | Toolbar buttons, info-drawer tabs, dialogs, sidenav, detail widgets |

**Rule of thumb:** If it renders inside `<aca-page-layout>`, use `aca-*`.
If it renders inside a toolbar, dialog, or widget, use `app-*`.

---

## 6. Component Class Structure

### Canonical Template

```typescript
/*!
 * Copyright © 2005-2025 Hyland Software, Inc. and its affiliates. All rights reserved.
 * [Full LGPL license header — copy from any existing component]
 */

import { Component, inject, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
// --- Material ---
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
// --- Translation ---
import { TranslatePipe } from '@ngx-translate/core';
// --- ADF ---
import { SomeAdfComponent } from '@alfresco/adf-content-services';
// --- ACA shared ---
import { ContentApiService } from '@alfresco/aca-shared';
// --- Store ---
import { Store } from '@ngrx/store';
import { SomeAction } from '@alfresco/aca-shared/store';
// --- Local ---
import { LocalService } from '../../services/local.service';

@Component({
  selector: 'aca-component-name',             // aca-* or app-*
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    TranslatePipe,
    SomeAdfComponent,
    LocalChildComponent
  ],                                          // NO standalone: true — implicit
  templateUrl: './component-name.component.html',
  styleUrls: ['./component-name.component.scss'],
  encapsulation: ViewEncapsulation.None       // Always None
})
export class ComponentNameComponent {
  // --- Use inject() only (no constructor DI) ---
  private readonly store = inject(Store);
  private readonly contentApi = inject(ContentApiService);

  // --- Inputs/Outputs ---
  @Input() someInput: string;
  @Output() someOutput = new EventEmitter<string>();

  // --- Public properties (no private prefix) ---
  isLoading = false;
  items: SomeType[] = [];

  // --- Methods ---
  doSomething(): void {
    this.store.dispatch(new SomeAction(...));
  }
}
```

### Key Rules

1. **Always `ViewEncapsulation.None`** — matches all ACA components
2. **Never write `standalone: true`** — Angular 19 defaults standalone when `imports` is present
3. **Always `inject()`** — never constructor DI; matches all existing components
4. **Always `readonly`** injected services: `private readonly x = inject(X)`
5. **Never use inline templates** — always `templateUrl` + separate HTML file
6. **Add `styleUrls` even if empty** — consistency with all existing components
7. **Full LGPL license header** on every file — copy exactly from existing components

---

## 7. Import Ordering Convention

Imports MUST follow this exact order, separated by blank lines:

```
1. @angular/*                          Angular core, common, forms, router
2. @angular/material/*                 Angular Material modules
3. @ngx-translate/*                    Translation
4. @ngrx/*                             NgRx store
5. @alfresco/adf-core                  ADF core
6. @alfresco/adf-content-services      ADF content services
7. @alfresco/adf-extensions            ADF extensions
8. @alfresco/aca-shared                ACA shared library
9. @alfresco/aca-shared/store          ACA shared store
10. @alfresco/js-api                   Alfresco JS API types
11. rxjs/*                             RxJS
12. ../../ or ./                       Relative imports
```

**Existing example** (from `details.component.ts`):
```typescript
import { Component, OnDestroy, OnInit, ViewEncapsulation, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatButtonModule } from '@angular/material/button';
import { TranslatePipe } from '@ngx-translate/core';
import { BreadcrumbComponent, ContentService, NodesApiService, PermissionListComponent } from '@alfresco/adf-content-services';
import { AppHookService, ContentApiService, PageComponent, PageLayoutComponent, ToolbarComponent } from '@alfresco/aca-shared';
import { NavigateToFolder, NavigateToPreviousPage, SetSelectedNodesAction } from '@alfresco/aca-shared/store';
import { NodeEntry, PathElement } from '@alfresco/js-api';
import { first } from 'rxjs/operators';
import { ContentActionRef } from '@alfresco/adf-extensions';
import { InfoDrawerButtonsDirective } from '@alfresco/adf-core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommentsTabComponent } from '../info-drawer/comments-tab/comments-tab.component';
import { MetadataTabComponent } from '../info-drawer/metadata-tab/metadata-tab.component';
```

---

## 8. Standalone Component Pattern

### Current Convention (Angular 19)

All components use the `imports` array in `@Component`. **Do NOT add `standalone: true`**.
Angular 19+ treats any component with `imports` as standalone by default.

```typescript
// ✅ CORRECT — matches all existing aca-content components
@Component({
  selector: 'aca-example',
  imports: [CommonModule, MatButtonModule, TranslatePipe],
  templateUrl: './example.component.html',
  styleUrls: ['./example.component.scss'],
  encapsulation: ViewEncapsulation.None
})

// ❌ WRONG — do NOT add standalone: true
@Component({
  standalone: true,
  // ...
})
```

**Exception:** Directives may use explicit `standalone: true` (e.g., `DocumentListDirective`).

### Routing

Standalone components are loaded directly in route definitions:

```typescript
{ path: 'example', component: ExampleComponent }
```

No NgModule wrapper needed.

---

## 9. NgRx Integration

### Store Location (Two Stores)

| Store | Location | Purpose |
|-------|----------|---------|
| **aca-shared/store** | `projects/aca-shared/store/src/` | All action CLASSES, action types (enums), state interface, selectors, router effects |
| **aca-content/store** | `projects/aca-content/src/lib/store/` | Reducer, effects (11 files), app-store module |

### State Interface

```typescript
// File: projects/aca-shared/store/src/states/app.state.ts
interface AppState {
  selection: SelectionState;          // Selected nodes/libraries
  user: ProfileState;                 // Current user profile
  navigation: NavigationState;        // Current folder, URL
  infoDrawerOpened: boolean;
  infoDrawerPreview: boolean;
  infoDrawerMetadataAspect: string;
  repository: RepositoryInfo;
  fileUploadingDialog: boolean;
  showLoader: boolean;
  searchItemsTotalCount: number;
}
```

### Two Patterns for Opening Dialogs from Actions

ACA has two distinct patterns for actions that open dialogs:

#### Pattern A: Dispatch → Effect → Service → Dialog (NgRx Chain)

Used for actions that need selection state, batch operations, or complex orchestration.

```
Component dispatches action
    ↓
Effect catches action (ofType)
    ↓
Effect calls service method
    ↓
Service opens dialog via MatDialog.open()
    ↓
Dialog returns result via afterClosed()
```

**Real example — Move flow:**
- Component: `this.store.dispatch(new MoveNodesAction([...]))` (`document-details.component.ts:203`)
- Effect: `node.effects.ts:270` → `this.contentService.moveNodes(action.payload)`
- Service: `content-management.service.ts:506` → `this.nodeActionsService.moveNodes(...)`
- NodeActionsService: `node-actions.service.ts:93` → `this.dialog.open(ContentNodeSelectorComponent, ...)`

**Real example — StartWorkflow flow (custom action):**
- Component: `this.store.dispatch(new StartWorkflowAction({ entry: this.node }))`
- Effect: `ofType<StartWorkflowAction> → this.contentService.startWorkflow(action.payload)`
- Service: `contentManagementService.startWorkflow(node) → this.dialogRef.open(WorkflowDialogComponent, ...)`

#### Pattern B: Component → Service → Dialog (Direct Call)

Used for simple single-node actions that don't need batch selection.

```
Component calls service method directly
    ↓
Service opens dialog via MatDialog.open()
    ↓
Dialog returns result via afterClosed()
```

**Real example — ChangeOwner flow:**
- Component: `this.contentManagementService.changeOwner({ entry: this.node })` (`document-details.component.ts:206`)
- Service: `content-management.service.ts:176` → `this.openChangeOwnerDialog(entry)`
- Dialog: `this.dialogRef.open(ChangeOwnerDialogComponent, ...)`

**When to use each:**

| Criteria | Use Pattern A (NgRx) | Use Pattern B (Direct) |
|----------|---------------------|----------------------|
| Needs selection state from store | ✅ Yes | ❌ No |
| Batch operation (multiple nodes) | ✅ Yes | ❌ No |
| Single node, simple dialog | ❌ Overkill | ✅ Yes |
| Needs success/error notifications | ✅ Yes | ✅ Also fine |
| Custom action with no ADF equivalent | ✅ Yes | ✅ Yes |

### Adding a New Action (Complete Walkthrough)

This walkthrough uses `StartWorkflowAction` as the real example. Follow these steps exactly.

**Step 1:** Add action type to the enum in `aca-shared/store/src/actions/node.actions.ts`:

```typescript
// Find the NodeActionTypes enum and add your type
export enum NodeActionTypes {
  // ... existing types ...
  StartWorkflow = 'START_WORKFLOW',
}
```

**Step 2:** Add action class in the same file, below existing classes:

```typescript
export class StartWorkflowAction implements Action {
  readonly type = NodeActionTypes.StartWorkflow;

  constructor(public payload?: NodeEntry) {}
}
```

Follow the constructor pattern of similar actions:
- `NodeEntry` payload for single-node operations (like `ChangeOwnerAction`)
- `Array<NodeEntry>` for batch operations (like `MoveNodesAction`, `DeleteNodesAction`)
- Optional `ModalConfiguration` if the action needs `focusedElementOnCloseSelector`

**Step 3:** Export is automatic — `public-api.ts` already has `export * from './actions/node.actions'`. Only add a new export if you created a new file.

**Step 4:** Add effect in `aca-content/src/lib/store/effects/node.effects.ts`:

```typescript
// 4a. Add StartWorkflowAction to the imports at the top of the file
import {
  // ... existing imports ...
  StartWorkflowAction
} from '@alfresco/aca-shared/store';

// 4b. Add the effect method to the NodeEffects class.
//     Inject ContentManagementService if not already present.
//     Pattern: ofType → check payload → call service method (or fall back to store selection).
startWorkflow$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType<StartWorkflowAction>(NodeActionTypes.StartWorkflow),
        map((action) => {
          if (action.payload) {
            // Payload provided — call service directly
            this.contentService.startWorkflow(action.payload);
          } else {
            // No payload — fall back to current store selection
            this.store
              .select(getAppSelection)
              .pipe(take(1))
              .subscribe((selection) => {
                const node = selection?.file || (selection?.nodes?.length ? selection.nodes[0] : null);
                if (node) {
                  this.contentService.startWorkflow(node);
                }
              });
          }
        })
      ),
    { dispatch: false }  // This effect does NOT dispatch a new action
  );
```

Key rules for effects:
- Always use `createEffect(() => this.actions$.pipe(...), { dispatch: false })` for effects that call services (they don't dispatch new actions)
- Always check `action.payload` first, fall back to `getAppSelection` from store
- Use `take(1)` when reading from store inside an effect (unsubscribe after first value)
- Use `ofType<YourAction>(YourActionTypes.YourAction)` for type-safe action matching

**Step 5:** Add service method that opens the dialog. See [§10 Service Layer — Dialog-Orchestrating Services](#dialog-orchestrating-services) below.

**Step 6:** Effects are already registered in `app-store.module.ts` — no manual registration needed for effects added to existing effect classes. Only register if you create a new effect class.

### Dispatching Actions from Components

### Dispatching Actions from Components

```typescript
private readonly store = inject(Store);

someMethod(): void {
  this.store.dispatch(new SetSelectedNodesAction([{ entry: this.node }]));
  this.store.dispatch(new NavigateToFolder({ entry: path } as NodeEntry));
  this.store.dispatch(new ToggleInfoDrawerAction());
}
```

### Selecting from Store

```typescript
import { getAppSelection, isInfoDrawerOpened, isAdmin } from '@alfresco/aca-shared/store';

private readonly store = inject(Store);

readonly selection$ = this.store.select(getAppSelection);
readonly isAdmin$ = this.store.select(isAdmin);
```

---

## 10. Service Layer

### Service Location

| Service Location | Purpose |
|-----------------|---------|
| `aca-content/src/lib/services/` | Business logic specific to content browsing (copy/move, templates, approval, saved searches) |
| `aca-shared/src/lib/services/` | Core shared services (API wrapper, extension engine, app lifecycle, permissions, user profile) |

### Service Creation Pattern

```typescript
@Injectable({ providedIn: 'root' })
export class MyService {
  private readonly contentApi = inject(ContentApiService);
  private readonly notificationService = inject(NotificationService);

  doSomething(node: NodeEntry): Observable<any> {
    return this.contentApi.someMethod(node.id).pipe(
      tap(() => this.notificationService.openSnackMessage('Done!'))
    );
  }
}
```

### ContentApiService (Primary API Gateway)

Located at `aca-shared/src/lib/services/content-api.service.ts`. This is the **only service** that should directly call the Alfresco JS API. All business services should use `ContentApiService` as their data layer.

```typescript
// In your service:
private readonly contentApi = inject(ContentApiService);

// Use it:
this.contentApi.getNode(nodeId).subscribe(...)
this.contentApi.deleteNode(nodeId).subscribe(...)
this.contentApi.getNodeChildren(nodeId, opts).subscribe(...)
```

### Event Bus Pattern (`AppHookService`)

For cross-component communication without NgRx, use `AppHookService`:

```typescript
private readonly appHookService = inject(AppHookService);

// Emit event:
this.appHookService.nodesDeleted.next(nodes);

// Listen:
this.appHookService.nodesDeleted
  .pipe(takeUntilDestroyed(this.destroyRef))
  .subscribe((nodes) => this.handleDelete(nodes));
```

Available hooks: `nodesDeleted`, `libraryDeleted`, `libraryCreated`, `libraryUpdated`,
`libraryJoined`, `libraryLeft`, `linksUnshared`, `favoriteLibraryToggle`, `joinLibraryToggle`.

### Dialog-Orchestrating Services

**IMPORTANT:** Dialog opening code should live in a **service**, not in a component. This is the single most important architectural rule for dialogs in ACA.

`ContentManagementService` (`aca-content/src/lib/services/content-management.service.ts`) is the primary dialog orchestrator for node actions. It has `MatDialog` pre-injected as `dialogRef`:

```typescript
@Injectable({ providedIn: 'root' })
export class ContentManagementService {
  private readonly dialogRef = inject(MatDialog);  // Named 'dialogRef' (not 'dialog')
  private readonly contentApi = inject(ContentApiService);

  // Pattern A: Service method called directly from component (like changeOwner)
  changeOwner(node: any, _focusedElementOnCloseSelector?: string) {
    if (node?.entry) {
      const id = node.entry.nodeId || (node as any).entry.guid || node.entry.id;
      if (id) {
        this.contentApi.getNodeInfo(id).subscribe((entry) => {
          this.openChangeOwnerDialog(entry);
        });
      } else {
        this.openChangeOwnerDialog(node.entry);
      }
    }
  }

  private openChangeOwnerDialog(node: Node) {
    const dialogConfig: MatDialogConfig = {
      width: '400px',
      data: { node: { entry: node } }
    };
    const dialogInstance = this.dialogRef.open(ChangeOwnerDialogComponent, dialogConfig);
    dialogInstance.afterClosed().subscribe((selectedUser: Person) => {
      if (selectedUser) {
        // Handle result — API call, notification, etc.
      }
    });
  }

  // Pattern B: Service method called from an effect (like startWorkflow)
  // The effect dispatches here after catching the action.
  startWorkflow(node?: any): void {
    const dialogRef = this.dialogRef.open(WorkflowDialogComponent, {
      width: '400px',
      panelClass: 'adf-dialog-panel'
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        console.log('[ContentManagementService] Workflow started for node:', node?.entry?.id, result);
      }
    });
  }
}
```

**Two ways services open dialogs:**

| Entry Point | Pattern | Example |
|-------------|---------|---------|
| Component calls service directly | Component → Service.dialogMethod() → `dialogRef.open()` | `changeOwner()` |
| NgRx effect calls service | Component → `store.dispatch()` → Effect → Service.dialogMethod() → `dialogRef.open()` | `startWorkflow()`, `moveNodes()` |

**Rules for dialog-orchestrating services:**
1. Always inject `MatDialog` as `private readonly dialogRef = inject(MatDialog)` (named `dialogRef`, not `dialog`, to match existing convention)
2. Import dialog components at the top of the service file
3. Use `MatDialogConfig` for dialog configuration (width, data, panelClass)
4. Handle the result in `afterClosed().subscribe()`
5. Call the service from the component or effect — never open a dialog directly from a component

---

## 11. Dialog Patterns

Two dialog patterns exist in the codebase:

### Pattern A: Direct MatDialog (Recommended for New Dialogs)

Use for form-based dialogs with custom actions (start/cancel buttons).

#### 1. Dialog Component File

```typescript
@Component({
  selector: 'app-my-dialog',
  imports: [
    CommonModule, ReactiveFormsModule,
    MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule,
    TranslatePipe
  ],
  templateUrl: './my-dialog.component.html',
  styleUrls: ['./my-dialog.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class MyDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<MyDialogComponent>);
  private readonly data = inject(MAT_DIALOG_DATA);

  readonly form = new FormGroup({
    name: new FormControl('', Validators.required)
  });

  onConfirm(): void {
    if (this.form.valid) {
      this.dialogRef.close(this.form.value);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
```

#### 2. Dialog Template (CRITICAL — Padding)

**ALWAYS** use Material's built-in `mat-dialog-title`, `mat-dialog-content`, and `mat-dialog-actions` directives directly. **NEVER** wrap them in custom `<div class="adf-dialog-container">` with custom padding classes. Material provides correct padding (24px) for all dialog sections automatically.

```html
<!-- ✅ CORRECT — Material handles all padding -->
<h2 mat-dialog-title>{{ 'TITLE' | translate }}</h2>

<mat-dialog-content>
  <form [formGroup]="form" class="dialog-form">
    <mat-form-field appearance="outline">
      <mat-label>{{ 'NAME' | translate }}</mat-label>
      <input matInput [formControl]="form.controls.name" />
    </mat-form-field>
  </form>
</mat-dialog-content>

<mat-dialog-actions align="end">
  <button mat-button (click)="onCancel()">{{ 'CANCEL' | translate }}</button>
  <button mat-flat-button color="primary" (click)="onConfirm()">{{ 'CONFIRM' | translate }}</button>
</mat-dialog-actions>
```

```html
<!-- ❌ WRONG — custom wrapper + custom padding breaks Material spacing -->
<div class="adf-dialog-container">                          <!-- DO NOT WRAP -->
  <div mat-dialog-title class="adf-dialog-header">          <!-- Use <h2 mat-dialog-title> directly -->
    <h2 class="adf-dialog-title">Title</h2>
  </div>
  <mat-dialog-content class="adf-dialog-content">           <!-- No custom class on content -->
    ...
  </mat-dialog-content>
  <mat-dialog-actions class="adf-dialog-actions">           <!-- Use align="end" instead of custom class -->
    <span class="adf-dialog-spacer"></span>                 <!-- Not needed with align="end" -->
    ...
  </mat-dialog-actions>
</div>
```

#### 3. Dialog SCSS

Only include custom layout for the form/content inside `mat-dialog-content`. No padding or margin overrides:

```scss
app-my-dialog {
  .dialog-form {
    display: flex;
    flex-direction: column;
    row-gap: 16px;
    padding-top: 8px;   // Small top padding is OK inside content area
  }

  .mat-mdc-form-field {
    width: 100%;        // Full-width form fields
  }
}
```

**Reference example:** `ChangeOwnerDialogComponent` at `dialogs/change-owner/change-owner.dialog.html` uses the correct pattern:
```html
<h2 mat-dialog-title>{{ 'APP.OWNER.CHANGE_OWNER_TITLE' | translate }}</h2>
<mat-dialog-content>
  <div class="dialog-content-container">
    <p class="current-owner-info">...</p>
    <app-user-selection ...></app-user-selection>
  </div>
</mat-dialog-content>
<mat-dialog-actions align="end">
  <button mat-button (click)="onCancel()">Cancel</button>
  <button mat-flat-button color="primary" [disabled]="!selectedUser" (click)="onSubmit()">Change</button>
</mat-dialog-actions>
```

#### 4. Opening The Dialog

Open from a **service** (not a component). See [§10 Service Layer — Dialog-Orchestrating Services](#dialog-orchestrating-services) for details.

```typescript
// In a service (ContentManagementService or custom service)
private readonly dialogRef = inject(MatDialog);

openMyDialog(): void {
  const dialogInstance = this.dialogRef.open(MyDialogComponent, {
    width: '400px',
    panelClass: 'adf-dialog-panel',
    data: { /* ... */ }
  });

  dialogInstance.afterClosed().subscribe((result) => {
    if (result) {
      // Handle result — API call, notification, navigation
    }
  });
}
```

**Existing examples:** `ChangeOwnerDialogComponent`, `WorkflowDialogComponent`

### Pattern B: ADF DialogComponent Content

Use for display-only info dialogs. Your component becomes "content" inside ADF's generic shell.

```typescript
@Component({
  selector: 'app-my-info',
  imports: [...],
  templateUrl: './my-info.component.html',
  encapsulation: ViewEncapsulation.None
})
export class MyInfoComponent {
  private readonly data = inject(DIALOG_COMPONENT_DATA);  // Note: Not MAT_DIALOG_DATA
}

// Opening:
this.dialog.open(DialogComponent, {
  data: {
    title: 'Info Title',
    confirmButtonTitle: 'Done',
    isCancelButtonHidden: true,
    dialogSize: DialogSize.Medium,
    contentComponent: MyInfoComponent,
    componentData: { /* data */ }
  },
  width: '600px'
});
```

**Existing examples:** `NodeInformationComponent`, `NodeLocationReferencesComponent`

---

## 12. Directive Patterns

### Attribute Directives

```typescript
import { Directive, inject } from '@angular/core';
import { DocumentListComponent } from '@alfresco/adf-content-services';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Directive({
  selector: '[acaMyDirective]',                       // Attribute selector in brackets
  standalone: true                                    // Directives EXPLICITLY use standalone: true
})
export class MyDirective {
  private readonly host = inject(DocumentListComponent);  // Optional: host component injection
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.host.someEvent
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.handleEvent());
  }

  private handleEvent(): void { /* ... */ }
}
```

**Usage in template:** `<adf-document-list acaMyDirective ...>`

**Existing examples:** `DocumentListDirective` (`[acaDocumentList]`), `ContextActionsDirective` (`[acaContextActions]`), `PaginationDirective` (`[acaPagination]`)

---

## 13. Route Registration

**Single source of truth:** `projects/aca-content/src/lib/aca-content.routes.ts`

### Adding a new page route

```typescript
// In CONTENT_LAYOUT_ROUTES array, within the ExtensionsDataLoaderGuard-protected parent:
{
  path: 'my-new-page',
  component: MyNewPageComponent                // Standalone component
}
```

### Adding a nested route

```typescript
{
  path: 'my-section',
  children: [
    {
      path: '',
      component: MyListComponent,
      data: {
        sortingPreferenceKey: 'my-section',
        title: 'MY_SECTION.TITLE'
      }
    },
    {
      path: 'details/:nodeId',
      component: DetailsComponent,
      data: { navigateSource: 'my-section' }
    },
    ...createViewRoutes('my-section')           // Viewer routes
  ]
}
```

### Adding a route with guards

```typescript
{
  path: 'protected-page',
  canActivate: [SomeGuard],                    // Route-level guard
  canActivateChild: [AuthGuard],               // Child-level auth — required for main shell
  component: SomeComponent
}
```

### Lazy loading

```typescript
{
  path: 'lazy-section',
  loadChildren: () => import('./lazy.module').then((m) => m.LazyModule)
}
```

### Viewer route helper

The `createViewRoutes()` helper generates routes for the viewer outlet. Always include it
for pages that need preview functionality:

```typescript
const createViewRoutes = (navigateSource: string): Routes => [
  {
    path: 'view/:nodeId',
    outlet: 'viewer',
    children: [
      {
        path: '',
        data: { navigateSource },
        loadChildren: () => import('@alfresco/aca-content/viewer').then((m) => m.AcaViewerModule)
      }
    ]
  },
  {
    path: 'view/:nodeId/:versionId',
    outlet: 'viewer',
    children: [
      {
        path: '',
        data: { navigateSource },
        loadChildren: () => import('@alfresco/aca-content/viewer').then((m) => m.AcaViewerModule)
      }
    ]
  }
];
```

---

## 14. Extension Registration (app.extensions.json)

Most UI surfaces are configured in `projects/aca-content/assets/app.extensions.json`
rather than in code blocks.

### Adding a toolbar action

```json
{
  "id": "app.toolbar.my-action",
  "order": 50,
  "type": "button",
  "title": "MY_ACTION.TITLE",
  "description": "MY_ACTION.DESCRIPTION",
  "icon": "my_icon",
  "actions": {
    "click": "MY_ACTION_TYPE"
  },
  "rules": {
    "visible": "app.selection.file",
    "enabled": "!app.navigation.isTrashcan"
  }
}
```

### Adding a navbar entry

```json
{
  "id": "app.navbar.my-page",
  "order": 100,
  "title": "MY_PAGE.TITLE",
  "icon": "my_icon",
  "route": "/my-new-page"
}
```

### Adding a context menu action

```json
{
  "id": "app.context.my-action",
  "order": 100,
  "type": "button",
  "title": "MY_ACTION.TITLE",
  "icon": "my_icon",
  "actions": {
    "click": "MY_ACTION_TYPE"
  },
  "rules": {
    "visible": "app.selection.file"
  }
}
```

### Adding a sidebar tab (info drawer)

```json
{
  "id": "app.sidebar.tabs.my-tab",
  "order": 30,
  "title": "MY_TAB.TITLE",
  "component": "app.components.tabs.my-tab"
}
```

Then register the component reference in Angular code:

```typescript
// In extension provider
provideExtensions({
  components: {
    'app.components.tabs.my-tab': MyTabComponent
  }
})
```

### Rule evaluators

Rules are strings evaluated against `RuleContext`. Common rules:

| Rule | Evaluates to true when |
|------|----------------------|
| `app.selection.file` | A file is selected |
| `app.selection.folder` | A folder is selected |
| `app.selection.library` | A library is selected |
| `app.selection.first` | First selected item |
| `app.selection.last` | Last selected item |
| `!app.navigation.isTrashcan` | NOT in trashcan view |
| `!app.navigation.isSharedFiles` | NOT in shared files view |
| `app.navigation.folder.canCreate` | Current folder allows creation |
| `canToggleSharedLink` | User can toggle shared links |
| `app.canShowLogout` | Logout is enabled |

---

## 15. CSS/SCSS Conventions

### Theme System

| File | Purpose |
|------|---------|
| `ui/colors.scss` | Material palette definitions (primary blue, accent green, warn red) |
| `ui/custom-theme.scss` | Theme assembly (Material palettes + typography + ADF overrides) |
| `ui/theme.scss` | Theme application + MDC component overrides |
| `ui/mixins.scss` | Reusable SCSS mixins |
| `ui/mat-selectors.scss` | CSS class selector variables for MDC classes |
| `ui/variables/variables.scss` | ACA-specific CSS custom properties |
| `ui/overrides/adf-variables.scss` | ADF-to-CSS variable bridge (95+ CSS custom props) |

### CSS Custom Properties (Use These)

```scss
// Theme colors
var(--theme-primary-color)
var(--theme-warn-color)
var(--theme-accent-color)
var(--theme-white-background)
var(--theme-background-color)

// Text colors
var(--adf-theme-foreground-text-color-087)    // Primary text
var(--adf-theme-foreground-text-color-054)    // Secondary text
var(--adf-theme-foreground-text-color-038)    // Disabled text

// Component-specific
var(--theme-blue-button-color)
var(--theme-card-background-color)
var(--adf-sidenav-active-text-color)
var(--theme-metadata-property-panel-title-color)
var(--theme-selected-background-color)

// Surface / outline
var(--mat-sys-surface)
var(--mat-sys-on-surface)
var(--mat-sys-outline-variant)
```

### Style Rules

1. **Always use `@use`** for importing SCSS modules (not `@import`)
2. **Wrap component styles in the component selector**:
   ```scss
   aca-component-name {
     .my-class { /* styles */ }
   }
   ```
3. **Name classes with `aca-` prefix**:
   ```scss
   .aca-my-class { ... }
   ```
4. **Never use inline styles** in component decorator
5. **Use `mat-selectors.scss`** for referencing Material classes:
   ```scss
   @use '../../ui/mat-selectors' as ms;
   #{ms.$mat-button} { ... }
   ```

### Mixins

```scss
@use '../../ui/mixins' as mix;

.my-component {
  @include mix.flex-column;     // Full-height flex column
  @include mix.flex-row;        // Full-height flex row
}
```

---

## 16. ACI (ADF Component Integration)

### How ACA Components Use ADF

| ADF Component | ACA Wrapper | Pattern |
|--------------|-------------|---------|
| `DocumentListComponent` | Inlined in page templates with `acaDocumentList` directive | Directive-enhanced |
| `BreadcrumbComponent` | Inlined in page templates | Direct use |
| `PaginationComponent` | Inlined with `acaPagination` directive | Directive-enhanced |
| `ContentMetadataComponent` | `MetadataTabComponent` | Wrapper |
| `VersionManagerComponent` | `VersionsTabComponent` | Wrapper |
| `TagNodeListComponent` | `TagsColumnComponent` + direct use | Both |
| `PermissionListComponent` | Direct use in template | Direct |
| `LoginComponent` | `AppLoginComponent` | Wrapper |
| `LanguageMenuComponent` | `LanguagePickerComponent` | Wrapper |
| `IconComponent` | Direct use | Direct |
| `DynamicExtensionComponent` | Direct use in context-menu | Direct |
| `DialogComponent` | `NodeInformationComponent` (content) | Content injection |
| `UploadDragAreaComponent` | Direct use in files template | Direct |

### When NOT to use ADF Components

Write custom code when:
- The ADF component doesn't support the required layout
- The component needs tight NgRx store integration
- Performance requires OnPush change detection with custom logic
- The component is visually distinct from ADF defaults

---

## 17. How to Add a New Page

**Step 1:** Create component folder

```bash
projects/aca-content/src/lib/components/my-new-page/my-new-page.component.ts
projects/aca-content/src/lib/components/my-new-page/my-new-page.component.html
projects/aca-content/src/lib/components/my-new-page/my-new-page.component.scss
projects/aca-content/src/lib/components/my-new-page/my-new-page.component.spec.ts
```

**Step 2:** Write component extending `PageComponent` (if listing) or standalone (if custom)

```typescript
@Component({
  selector: 'aca-my-new-page',
  imports: [CommonModule, DocumentListComponent, PaginationComponent, ...],
  templateUrl: './my-new-page.component.html',
  styleUrls: ['./my-new-page.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class MyNewPageComponent extends PageComponent implements OnInit {
  // ...
}
```

**Step 3:** Create template using `aca-page-layout`

```html
<aca-page-layout>
  <div class="aca-page-layout-header">
    <aca-toolbar [items]="actions" />
  </div>
  <div class="aca-page-layout-content">
    <!-- Content -->
  </div>
</aca-page-layout>
```

**Step 4:** Register route in `aca-content.routes.ts`

**Step 5:** Add navbar entry in `app.extensions.json` under `features.navbar`

**Step 6:** Add toolbar actions in `app.extensions.json` under `features.toolbar`

**Step 7:** Add context menu actions in `app.extensions.json` under `features.contextMenu`

---

## 18. How to Add a New Action

This section covers the three action types in ACA and their implementation. Choose the right pattern:

| Action Type | When | What to Create |
|-------------|------|----------------|
| **Node operation** | Opens a dialog, performs API call, affects a node | Action class + Effect + Service method |
| **State change** | Toggles a boolean, sets a value in the store | Action class + Reducer case |
| **UI-only** | Toolbar button, context menu, navbar entry | `app.extensions.json` entry + optional component |

### Complete Walkthrough: Adding a Node Operation Action

This is the most common pattern. We'll use `StartWorkflowAction` (a custom workflow dialog action) as the real example. The same pattern applies to all node operations (move, delete, share, favorite, etc.).

#### Step 1: Add Action Type Enum

File: `projects/aca-shared/store/src/actions/node.actions.ts`

```typescript
// Add to the existing NodeActionTypes enum
export enum NodeActionTypes {
  // ... existing types ...
  StartWorkflow = 'START_WORKFLOW',
}
```

**Naming convention:** Action type values are `SCREAMING_SNAKE_CASE` strings. The enum key matches the PascalCase action class name.

#### Step 2: Add Action Class

Same file, below the last existing action class:

```typescript
export class StartWorkflowAction implements Action {
  readonly type = NodeActionTypes.StartWorkflow;

  constructor(public payload?: NodeEntry) {}
}
```

**Constructor pattern reference:**

| Payload type | When | Example |
|-------------|------|---------|
| `NodeEntry` | Single-node operation | `ChangeOwnerAction`, `StartWorkflowAction` |
| `Array<NodeEntry>` | Multi-node / batch operation | `MoveNodesAction`, `DeleteNodesAction` |
| `string` | Needs a single string param | `CreateFolderAction` |
| `(payload + ModalConfiguration)` | Needs focus management on close | `MoveNodesAction`, `DeleteNodesAction` |

#### Step 3: Export

The `public-api.ts` already has:
```typescript
export * from './actions/node.actions';
```

No change needed unless you create a new file. If you create a new action file, add a new export line.

#### Step 4: Add Effect

File: `projects/aca-content/src/lib/store/effects/node.effects.ts`

```typescript
// 4a. Import the new action class at the top
import {
  // ... existing imports ...
  StartWorkflowAction
} from '@alfresco/aca-shared/store';

// 4b. Add the effect method to the NodeEffects class
startWorkflow$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType<StartWorkflowAction>(NodeActionTypes.StartWorkflow),
        map((action) => {
          if (action.payload) {
            // Payload provided — call the service directly
            this.contentService.startWorkflow(action.payload);
          } else {
            // No payload — read current selection from store
            this.store
              .select(getAppSelection)
              .pipe(take(1))
              .subscribe((selection) => {
                const node = selection?.file || (selection?.nodes?.length ? selection.nodes[0] : null);
                if (node) {
                  this.contentService.startWorkflow(node);
                }
              });
          }
        })
      ),
    { dispatch: false }   // CRITICAL: non-dispatching effect
  );
```

**Effect template (copy-paste):**
```typescript
yourEffectName$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType<YourAction>(YourActionTypes.YourAction),
        map((action) => {
          if (action.payload) {
            this.yourService.yourMethod(action.payload);
          } else {
            this.store
              .select(getAppSelection)
              .pipe(take(1))
              .subscribe((selection) => {
                const node = selection?.file || (selection?.nodes?.length ? selection.nodes[0] : null);
                if (node) {
                  this.yourService.yourMethod(node);
                }
              });
          }
        })
      ),
    { dispatch: false }
  );
```

#### Step 5: Add Service Method

File: `projects/aca-content/src/lib/services/content-management.service.ts`

The service method opens the dialog and handles the result:

```typescript
// Import the dialog component at the top
import { YourDialogComponent } from '../dialogs/your-dialog/your-dialog.component';

// Add the method to ContentManagementService
yourMethod(node?: any): void {
  const dialogRef = this.dialogRef.open(YourDialogComponent, {
    width: '400px',
    panelClass: 'adf-dialog-panel',
    data: { node }
  });

  dialogRef.afterClosed().subscribe((result) => {
    if (result) {
      // TODO: API call, notification, navigation
      console.log('Action completed:', result);
    }
  });
}
```

#### Step 6: Dispatch from Component

In the component, import and dispatch the action:

```typescript
import { YourAction } from '@alfresco/aca-shared/store';

// In the component class:
yourActionMethod(): void {
  this.store.dispatch(new YourAction({ entry: this.node }));
}
```

### Full File-by-File Checklist

| # | File | Change |
|---|------|--------|
| 1 | `projects/aca-shared/store/src/actions/node.actions.ts` | Add enum value + action class |
| 2 | `projects/aca-shared/store/src/public-api.ts` | Verify export exists |
| 3 | `projects/aca-content/src/lib/store/effects/node.effects.ts` | Add import + effect method |
| 4 | `projects/aca-content/src/lib/services/content-management.service.ts` | Add import + service method that opens dialog |
| 5 | Your component `.ts` file | Import action + dispatch from method |

### If It's a State Change

```typescript
// In aca-shared/store/src/actions/app-action-types.ts
export const MyActionTypes = {
  ToggleSomething: 'TOGGLE_SOMETHING'
} as const;

// In aca-shared/store/src/actions/app.actions.ts
export class ToggleSomethingAction implements Action {
  readonly type = 'TOGGLE_SOMETHING';
  constructor(public payload?: boolean) {}
}

// In aca-content/src/lib/store/reducers/app.reducer.ts
case 'TOGGLE_SOMETHING':
  return { ...state, something: action.payload ?? !state.something };
```

### If It's UI-Only

```json
// In projects/aca-content/assets/app.extensions.json
{
  "id": "app.toolbar.my-action",
  "order": 50,
  "type": "button",
  "title": "MY_ACTION.TITLE",
  "icon": "my_icon",
  "actions": { "click": "MY_ACTION_TYPE" },
  "rules": {
    "visible": "app.selection.file",
    "enabled": "!app.navigation.isTrashcan"
  }
}
```

```typescript
// Register the component if needed
provideExtensions({
  components: {
    'app.components.my-action': MyActionComponent
  }
})
```

---

## 19. How to Add a New Dialog

### Step 1: Create Dialog Folder

```
dialogs/my-dialog/
├── my-dialog.component.ts
├── my-dialog.component.html
├── my-dialog.component.scss
└── my-dialog.component.spec.ts
```

**Place dialogs in `dialogs/` folder**, not `components/`. Only exception: if the dialog is tightly coupled to a specific component (e.g., workflow components in `components/workflow/workflow-dialog/`).

### Step 2: Choose Dialog Pattern

| Pattern | When to Use | Reference |
|---------|-------------|-----------|
| **Pattern A — Direct MatDialog** | Form-based dialogs with custom actions | `ChangeOwnerDialogComponent`, `WorkflowDialogComponent` |
| **Pattern B — ADF DialogComponent** | Display-only info dialogs | `NodeInformationComponent` |

See [§11 Dialog Patterns](#11-dialog-patterns) for full implementation details.

### Step 3: Write the Template (IMPORTANT — Padding Rules)

**CRITICAL:** Use Material's built-in directives directly. Never wrap in custom containers.

```html
<!-- ✅ CORRECT — Material handles all padding -->
<h2 mat-dialog-title>{{ 'TITLE' | translate }}</h2>
<mat-dialog-content>
  <!-- Form content here — only layout CSS needed -->
</mat-dialog-content>
<mat-dialog-actions align="end">
  <button mat-button (click)="onCancel()">{{ 'CANCEL' | translate }}</button>
  <button mat-flat-button color="primary" (click)="onConfirm()">{{ 'CONFIRM' | translate }}</button>
</mat-dialog-actions>
```

### Step 4: Write the SCSS

Only style what's INSIDE `mat-dialog-content`. Do not override dialog padding/margins:

```scss
app-my-dialog {
  .dialog-form {
    display: flex;
    flex-direction: column;
    row-gap: 16px;
    padding-top: 8px;
  }

  .mat-mdc-form-field {
    width: 100%;
  }
}
```

### Step 5: Open the Dialog from a Service

**NEVER** open a dialog directly from a component. Always delegate to a service:

```typescript
// ✅ CORRECT — in ContentManagementService or a custom service
private readonly dialogRef = inject(MatDialog);

openMyDialog(): void {
  const ref = this.dialogRef.open(MyDialogComponent, {
    width: '400px',
    panelClass: 'adf-dialog-panel',
    data: { /* ... */ }
  });
  ref.afterClosed().subscribe((result) => {
    if (result) { /* handle */ }
  });
}
```

```typescript
// ❌ WRONG — do not open dialogs from components
private readonly dialog = inject(MatDialog);   // Avoid in components

openMyDialog(): void {
  this.dialog.open(MyDialogComponent, {...});  // Move to service
}
```

### Step 6: Connect to Component via Action or Direct Service Call

**Option A — NgRx dispatch (for batch/selection-aware actions):**

```typescript
// In component:
startWorkflow(): void {
  this.store.dispatch(new StartWorkflowAction({ entry: this.node }));
}
```

**Option B — Direct service call (for simple single-node actions):**

```typescript
// In component:
changeOwner(): void {
  this.contentManagementService.changeOwner({ entry: this.node });
}
```

Both options end up in a service method that calls `MatDialog.open()`. See [§10 Service Layer — Dialog-Orchestrating Services](#dialog-orchestrating-services) for the full service pattern.

### Complete Example: WorkflowDialogComponent

| File | Purpose |
|------|---------|
| `components/workflow/workflow-dialog/workflow-dialog.component.ts` | Component class with FormGroup, onCancel(), onStart() |
| `components/workflow/workflow-dialog/workflow-dialog.component.html` | Template: `<h2 mat-dialog-title>`, `<mat-dialog-content>`, `<mat-dialog-actions align="end">` |
| `components/workflow/workflow-dialog/workflow-dialog.component.scss` | Only form layout (flex, gap) — no padding overrides |
| `services/content-management.service.ts` | `startWorkflow()` method opens the dialog and handles result |
| `store/effects/node.effects.ts` | `startWorkflow$` effect catches `StartWorkflowAction` and calls service |
| `store/actions/node.actions.ts` | `StartWorkflowAction` class with `NodeEntry` payload |
| `components/document-details/document-details.component.ts` | Dispatches `StartWorkflowAction` on button click |

---

## 20. How to Extend an Existing Component

### Extend via Inheritance (ADF)

```typescript
import { NameColumnComponent } from '@alfresco/adf-content-services';

@Component({
  selector: 'aca-custom-name-column',
  imports: [LockedByComponent],
  templateUrl: './name-column.component.html',
  styleUrls: ['./name-column.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class CustomNameColumnComponent extends NameColumnComponent {
  // Override or extend behavior
}
```

**Existing example:** `CustomNameColumnComponent` extends ADF's `NameColumnComponent`

### Extend via Inheritance (ACA)

```typescript
@Component({
  selector: 'aca-my-extended',
  imports: [...],
  templateUrl: '...',
  styleUrls: ['...'],
  encapsulation: ViewEncapsulation.None
})
export class MyExtendedComponent extends BaseComponent {
  // Override methods
}
```

**Existing example:** `LibrariesComponent` extends `LibrariesBaseComponent`,
`LibraryListComponent` extends `LibrariesBaseComponent`,
`FavoriteLibrariesComponent` extends `LibrariesBaseComponent`

### Extend via Wrapper (ADF Component)

```typescript
@Component({
  selector: 'aca-my-wrapper',
  imports: [ActualAdfComponent, TranslatePipe],
  template: `<adf-actual-component [input]="processedInput" />`
})
export class MyWrapperComponent {
  @Input() set rawInput(value: any) {
    this.processedInput = this.transform(value);
  }
  processedInput: any;
  private transform(value: any): any { /* custom logic */ }
}
```

---

## 21. How to Remove a Component

**Step 1:** Remove the component folder from `projects/aca-content/src/lib/components/`
or `projects/aca-content/src/lib/dialogs/`.

**Step 2:** Remove any route references from `aca-content.routes.ts`.

**Step 3:** Remove any extension entries from `app.extensions.json`.

**Step 4:** Remove any NgRx action, reducer, or effect references if the component
had its own actions.

**Step 5:** Remove any `provideExtensions({ components: { ... } })` references
in extension providers.

**Step 6:** Remove imports from any parent components, services, or modules.

---

## 22. JSON Extension References

### Component Registration Points

```json
{
  "features": {
    "header": [...],                           // App header (notification, user menu)
    "icons": [...],                            // Custom SVG icons
    "create": [...],                           // "New" menu (folder, library, template)
    "navbar": [...],                           // Sidebar navigation groups
    "toolbar": [...],                          // Context-aware toolbar buttons
    "contextMenu": [...],                      // Right-click menu
    "viewer": {
      "toolbarActions": [...],                 // Viewer toolbar
      "shared": { "toolbarActions": [...] },   // Shared link viewer
      "extensions": [...]                      // Per-file-type viewer overrides
    },
    "sidebar": {
      "toolbar": [...],                        // Info drawer toolbar
      "tabs": [...]                            // Info drawer tabs (properties, comments, versions)
    },
    "search": [...],                           // Search configurations
    "content-metadata-presets": [...],         // Metadata display presets
    "documentList": {                          // Column presets per page type
      "files": [...],
      "libraries": [...],
      "favoriteLibraries": [...],
      "shared": [...],
      "recent": [...],
      "favorites": [...],
      "trashcan": [...],
      "search-libraries": [...],
      "search-results": [...]
    }
  }
}
```

### Action Registration Placeholder for Custom Workflow

To add the Start Workflow action as a toolbar/context menu item in `app.extensions.json`,
add entries like:

```json
// In toolbar section:
{
  "id": "app.toolbar.start-workflow",
  "order": 110,
  "type": "button",
  "title": "APP.ACTIONS.START_WORKFLOW",
  "icon": "playlist_add_check",
  "actions": {
    "click": "START_WORKFLOW"
  },
  "rules": {
    "visible": "app.selection.file"
  }
}

// In contextMenu section:
{
  "id": "app.context.start-workflow",
  "order": 110,
  "type": "button",
  "title": "APP.ACTIONS.START_WORKFLOW",
  "icon": "playlist_add_check",
  "actions": {
    "click": "START_WORKFLOW"
  },
  "rules": {
    "visible": "app.selection.file"
  }
}
```

Then handle the action dispatch in a NgRx effect when needed.

---

## Quick Reference Card

### Do's

- ✅ **Reuse before reinvent** — always check existing ADF/ACA assets first (see §2)
- ✅ Consult the Existing Reusable Assets Inventory (§3) before building anything new
- ✅ Add detailed comments distinguishing reuse vs. custom code (see §2 commenting convention)
- ✅ Open dialogs from services, never directly from components (see §10)
- ✅ Use Material's built-in `<h2 mat-dialog-title>` / `<mat-dialog-content>` / `<mat-dialog-actions align="end">` directly
- ✅ Use `inject()` for all DI
- ✅ Use `imports` array (no explicit `standalone: true`)
- ✅ Use `ViewEncapsulation.None`
- ✅ Use kebab-case file names
- ✅ Use `aca-*` or `app-*` selector prefix
- ✅ Place routes in `aca-content.routes.ts`
- ✅ Place UI config in `app.extensions.json`
- ✅ Place actions in `aca-shared/store/src/actions/`
- ✅ Place effects in `aca-content/src/lib/store/effects/`
- ✅ Place services in `aca-content/src/lib/services/` or `aca-shared/src/lib/services/`
- ✅ Place dialogs in `aca-content/src/lib/dialogs/`
- ✅ Use ADF theme CSS variables (`--theme-*`, `--adf-*`, `--mat-sys-*`)

### Don'ts

- ❌ Do not create new code when an existing ADF component, ACA service, directive, or store action already fulfills the need
- ❌ Do not add `standalone: true` (implicit via `imports`)
- ❌ Do not use constructor DI (use `inject()`)
- ❌ Do not put multiple components in one folder
- ❌ Do not create new NgModules (use standalone)
- ❌ Do not open dialogs from components directly — use a service
- ❌ Do not wrap `mat-dialog-content` in custom `<div>` containers with custom padding
- ❌ Do not add custom padding CSS to `mat-dialog-title` / `mat-dialog-content` / `mat-dialog-actions`
- ❌ Do not hardcode UI behavior in components (use extensions JSON)
- ❌ Do not directly call Alfresco JS API in components (use `ContentApiService`)
- ❌ Do not use inline templates or styles in `@Component`
- ❌ Do not add routes to `app.routes.ts` (use `aca-content.routes.ts`)
- ❌ Do not modify ADF source code or `node_modules`
- ❌ Do not hardcode user-triggered action buttons in component templates — use extension JSON (System 1 from §24)
- ❌ Do not add per-page action lists — use `AppExtensionService.getAllowedToolbarActions()` via `PageComponent` (see §24.2)
- ❌ Do not create an action for only one page — extension-driven actions appear on ALL pages (see §24.2)
- ❌ Do not check visibility conditions in component code — use JSON `rules.visible` with rule evaluators (see §24.7)
- ❌ Do not build new backend API calls from scratch without first checking existing services (see §23)
- ❌ Do not create new people/ user search without checking `UserSelectionComponent` and `@LazyApi` pattern first (see §23.3)
- ❌ Do not create new node CRUD without checking `ContentManagementService`, `ContentApiService`, and `NodesApiService` first (see §23.4)
- ❌ Do not open dialogs from components directly without checking if `ContentManagementService` already has the dialog method (see §23.5)

---

## 23. Service & API Reuse: Integrating Existing Backend Services Before Building Custom

### 23.1 The Service Reuse Mandate

The single most important principle in ACA development is: **Before you write any code that talks to the backend, first find the existing service that already does it.** The Alfresco ecosystem provides two parallel API access paths ([§23.2](#232-two-api-access-paths)) and most common ECM operations (people search, node CRUD, metadata updates, permissions, sharing, versioning) already have service wrappers.

**The workflow that led to this guide is the perfect example of what NOT to do:** We started building a workflow dialog with plain text fields for reviewer/approver inputs instead of first looking at how the existing `ChangeOwnerDialogComponent` solved the exact same "search for a person" problem using `QueriesApi.findPeople()`. The result was a rewrite — which could have been avoided by following the steps in this section.

**Consequence of skipping this step:** Duplicate code, inconsistent UX (two different person-search UIs in the same app), missed edge cases, harder maintenance, and a worse experience for users.

### 23.2 Two API Access Paths

ACA has two parallel paths for accessing Alfresco backend APIs. Every new feature must choose the correct path:

#### Path A: ADF Service Wrappers (Preferred — injectable, RxJS-based)

These are Angular `@Injectable` services from ADF that wrap the Alfresco JS API and return RxJS Observables. Use these first before falling back to the raw JS API.

```typescript
// ✅ FIRST — check these before anything else
import { NodesApiService } from '@alfresco/adf-content-services';
import { ContentService } from '@alfresco/adf-content-services';
import { SitesService } from '@alfresco/adf-content-services';
import { DocumentListService } from '@alfresco/adf-content-services';

private readonly nodesApiService = inject(NodesApiService);

// Usage — returns Observable:
this.nodesApiService.nodeUpdated.subscribe(...);
this.nodesApiService.listParents(nodeId).subscribe(...);
```

**Complete inventory of ADF service wrappers available:**

| ADF Service | Injectable | Key Methods | Used By |
|-------------|-----------|-------------|---------|
| `NodesApiService` | `@alfresco/adf-content-services` | `nodeUpdated` (Subject), `listParents()`, `initiateFolderSizeCalculation()`, `getFolderSizeInfo()` | `ContentManagementService`, `NodeInformationComponent`, `NodeLocationReferencesComponent` |
| `ContentService` | `@alfresco/adf-content-services` | Node CRUD operations | `NodeInformationComponent`, `DetailsComponent`, `NodeActionsService` |
| `DocumentListService` | `@alfresco/adf-content-services` | `reload()`, `resetSelection()` | `AppEffects`, `TemplateEffects`, `ContentManagementService` |
| `SitesService` | `@alfresco/adf-content-services` | Library/site operations | `LibraryListComponent`, `SidenavTreeComponent` |
| `SearchQueryBuilderService` | `@alfresco/adf-content-services` | Search execution | `SearchEffects`, `SearchExecutionService` |
| `ContentApiService` | `@alfresco/aca-shared` | Primary API gateway — wraps JS API | Throughout the app |

#### Path B: JS-API Direct via `@LazyApi` (Fallback — promise-based, for unsupported operations)

When no ADF service wrapper exists for the specific operation, use the `@LazyApi` decorator to create a lazy instance of the raw Alfresco JS API class.

All files in the codebase that call `getInstance()` do so exclusively through `@LazyApi`:

```
AlfrescoApiService.getInstance()
  └─ new NodesApi(instance)       — 4 times (node-actions, engineering-approval, toggle-edit-offline, template.effects)
  └─ new QueriesApi(instance)     — 4 times (people-chip-input, user-selection, library-metadata-form, search-libraries-query-builder)
  └─ new PeopleApi(instance)      — 1 time  (view-profile)
  └─ new SharedlinksApi(instance) — 1 time  (shared-link-view)
  └─ new SearchApi(instance)      — 1 time  (node-template)
```

**When to use each path:**

| Scenario | Use Path |
|---------|----------|
| Standard node CRUD (get, update, delete node) | Path A — `ContentApiService` or `NodesApiService` |
| List node children, parents | Path A — `NodesApiService.listParents()` |
| Reload document list | Path A — `DocumentListService.reload()` |
| People search | Path B — `QueriesApi.findPeople()` via `@LazyApi` |
| Library/site search | Path B — `QueriesApi.findSites()` via `@LazyApi` |
| Node copy/move | Path B — `NodesApi.copyNode()` via `@LazyApi` |
| Node lock/unlock | Path B — `NodesApi.lockNode()/unlockNode()` via `@LazyApi` |
| Profile operations | Path B — `PeopleApi.getPerson()/updatePerson()` via `@LazyApi` |
| Shared link operations | Path B — `SharedlinksApi.getSharedLink()` via `@LazyApi` |
| Template search | Path B — `SearchApi.search()` via `@LazyApi` |
| Folder size calculation | Path A — `NodesApiService.initiateFolderSizeCalculation()` |
| Node permission checks | Path A — `NodePermissionService` |

#### `@LazyApi` Pattern — Canonical Form

```typescript
// The ONLY correct pattern for @LazyApi in the codebase
// (11 occurrences across the entire project — all follow this exact form)

private readonly apiService = inject(AlfrescoApiService);  // Inject ADF service

@LazyApi((self: ClassName) => new SomeApi(self.apiService.getInstance()))
private readonly someApi: SomeApi;

// Usage — wraps promise in from() for RxJS integration:
from(this.someApi.someMethod(params)).pipe(
  map((response) => response.list.entries.map((entry) => entry.entry)),
  catchError(() => of([]))
).subscribe(...);
```

**Rules for `@LazyApi`:**
1. Always inject `AlfrescoApiService` as `private readonly apiService = inject(AlfrescoApiService)`
2. Always use `@LazyApi` with a factory function: `(self) => new SomeApi(self.apiService.getInstance())`
3. Never call `this.apiService.getInstance()` outside of a `@LazyApi` factory
4. Wrap promise-returning API calls in `from()` to convert to Observable
5. Always chain `.pipe(map(...), catchError(...))` after `from()` for consistent error handling

### 23.3 Real Walkthrough: People Search Integration

This is the most important walkthrough in this guide. It documents the complete journey from: existing `UserSelectionComponent` (a modal dialog for people search) → `PeopleChipInputComponent` (an inline chip input using the same search API).

The key insight: **we reused the exact same `QueriesApi.findPeople()` API call, debounce pattern, and `@LazyApi` injection — changing only the UI presentation (modal dialog → inline chip input).**

#### Step 1: Identify the Existing Service/API

Before writing any code, search the codebase for existing people-related search:

```bash
# Search for people search usage
rg "findPeople" --type ts
# Result: found in user-selection.component.ts and people-chip-input.component.ts
```

This reveals:
- `QueriesApi.findPeople()` is the standard Alfresco API for person search
- `UserSelectionComponent` already wraps it with autocomplete
- The `@LazyApi` pattern is the standard injection mechanism

#### Step 2: Study the Existing Implementation in Detail

Read the existing implementation completely — do not skip this step:

**File: `components/user-selection/user-selection.component.ts`** (the reference implementation)

```typescript
// ── INJECTION PATTERN ──
private readonly apiService = inject(AlfrescoApiService);

@LazyApi((self: UserSelectionComponent) => new QueriesApi(self.apiService.getInstance()))
private readonly queriesApi: QueriesApi;

// ── SEARCH PATTERN ──
readonly filteredUsers$: Observable<Person[]> = this.searchControl.valueChanges.pipe(
  debounceTime(300),           // Wait 300ms after last keystroke
  filter((value) => typeof value === 'string' && value.length >= 2),  // Min 2 chars
  switchMap((searchTerm) =>    // Cancel previous request on new input
    from(this.queriesApi.findPeople(searchTerm, { maxItems: 10 })).pipe(
      map((paging) => paging.list.entries.map((entry) => entry.entry)),  // Flatten response
      catchError(() => of([]))  // Handle errors gracefully
    )
  )
);

// ── DISPLAY PATTERN ──
displayUser(user: Person): string {
  if (!user) return '';
  const firstName = user.firstName || '';
  const lastName = user.lastName || '';
  return `${firstName} ${lastName} (${user.id})`.trim();
}
```

**Key observations:**
- API returns `paging.list.entries[].entry` — need to map `.entry` on each result
- `QueriesApi.findPeople()` signature is `(searchTerm: string, { maxItems: number })`
- Results typed as `Person[]` from `@alfresco/js-api`
- Debounce and min-length filter prevent excessive API calls

#### Step 3: Decide: Reuse, Extend, or Build from Scratch?

| Option | Feasibility | Reason |
|--------|------------|--------|
| Reuse `UserSelectionComponent` directly | ❌ No | It's a modal dialog — you can't embed a dialog inside another dialog's form |
| Extend `UserSelectionComponent` via inheritance | ❌ No | It uses full-page dialog pattern (`MatDialogRef`) — not embeddable |
| Create wrapper around same API | ✅ YES | New component reuses the exact same service call, just different UI |

**Decision:** Create a new `PeopleChipInputComponent` that reuses the same `QueriesApi.findPeople()` service call, same `@LazyApi` injection, same debounce pattern, same error handling — only the template changes from a dialog to an inline chip input.

#### Step 4: Place the New Component Beside the Reference

**CORRECT placement:** `components/people-chip-input/people-chip-input.component.ts` (same level as `components/user-selection/`)

**WRONG placement:** `components/workflow/people-chip-input/` (buried under specific feature — not discoverable)

The component folder must be at a level that signals "this is a reusable asset" — the same level as the component it was inspired by.

#### Step 5: Write the New Component — Reusing the Service

```typescript
// ── Reuse ──────────────────────────────────────────
// Uses QueriesApi.findPeople() for person search —
// EXACT SAME API call as UserSelectionComponent.
// Uses @LazyApi + AlfrescoApiService — EXACT SAME
// injection pattern as UserSelectionComponent.
// Uses debounce(300) + min-2-char filter + switchMap —
// EXACT SAME observable chain as UserSelectionComponent.
// ── Custom ─────────────────────────────────────────
// Inline chip-based multi-select instead of modal dialog
// single-select. New component because UserSelectionComponent
// is a full dialog (can't embed in another dialog).
// ────────────────────────────────────────────────────

import { AlfrescoApiService } from '@alfresco/adf-content-services';
import { QueriesApi, Person, LazyApi } from '@alfresco/js-api';
// ... other imports ...

export class PeopleChipInputComponent {
  // ── REUSED: Exact injection pattern from UserSelectionComponent ──
  private readonly apiService = inject(AlfrescoApiService);

  @LazyApi((self: PeopleChipInputComponent) => new QueriesApi(self.apiService.getInstance()))
  private readonly queriesApi: QueriesApi;

  // ── REUSED: Exact search pattern from UserSelectionComponent ──
  readonly filteredPeople$: Observable<Person[]> = this.searchControl.valueChanges.pipe(
    debounceTime(300),
    filter((value) => typeof value === 'string' && value.length >= 2),
    switchMap((searchTerm) =>
      from(this.queriesApi.findPeople(searchTerm, { maxItems: 10 })).pipe(
        map((paging) => paging.list.entries.map((entry) => entry.entry)),
        catchError(() => of([]))
      )
    )
  );

  // ── CUSTOM (only the UI interaction differs) ──
  @Output() readonly selectionChange = new EventEmitter<Person[]>();
  selected: Person[] = [];

  onSelected(event: MatAutocompleteSelectedEvent): void { /* custom chip logic */ }
  remove(person: Person): void { /* custom chip remove */ }
}
```

**Key rule: The comments in the file MUST distinguish what is reused from what is custom.** Every developer reading this file later needs to know:
- "This API call is the same as UserSelectionComponent — if the API changes, fix both"
- "This injection pattern is standardized across 11 files — follow the same pattern"
- "Only the UI logic is custom — the backend integration is proven"

#### Step 6: Verify Consistency

After implementing, verify:
1. **API response mapping is identical** — both use `paging.list.entries.map(e => e.entry)`
2. **Error handling is identical** — both use `catchError(() => of([]))` 
3. **API parameters are identical** — both use `(searchTerm, { maxItems: 10 })`
4. **Debounce timing is identical** — both use `debounceTime(300)`
5. **Trigger threshold is identical** — both require min 2 characters

If any of these differ, document why in the comments.

#### Complete Code Comparison: UserSelectionComponent vs. PeopleChipInputComponent

| Aspect | UserSelectionComponent | PeopleChipInputComponent | Same? |
|--------|----------------------|------------------------|-------|
| API Service | `QueriesApi.findPeople()` | `QueriesApi.findPeople()` | ✅ |
| Injection | `@LazyApi` factory | `@LazyApi` factory | ✅ |
| API path | `from().pipe(map(catchError))` | `from().pipe(map(catchError))` | ✅ |
| Debounce | 300ms | 300ms | ✅ |
| Min chars | 2 | 2 | ✅ |
| Error handling | `catchError(() => of([]))` | `catchError(() => of([]))` | ✅ |
| Response shape | `paging.list.entries.map(entry.entry)` | `paging.list.entries.map(entry.entry)` | ✅ |
| UI pattern | Modal dialog, single-select | Inline chips, multi-select | ❌ (by design) |
| Output type | `EventEmitter<Person>` | `EventEmitter<Person[]>` | ❌ (by design) |
| Location | `components/user-selection/` | `components/people-chip-input/` | ❌ (by design — different component) |

### 23.4 Real Walkthrough: Node API Integration

Before implementing any node operation (copy, move, delete, favorite, share, update metadata), check if `ContentManagementService` already exposes the operation.

#### Step 1: Check ContentManagementService First

`ContentManagementService` at `services/content-management.service.ts` is the primary dialog orchestrator for node actions. It already provides these operations:

```typescript
// EXISTS — check these before writing your own
contentService.addFavorite(nodes, selector?)      // Mark as favorite
contentService.removeFavorite(nodes, selector?)   // Remove favorite
contentService.manageVersions(node, selector?)    // Open version manager
contentService.manageAspects(node, selector?)     // Open aspect list
contentService.changeOwner(node, selector?)       // Open change owner dialog
contentService.startWorkflow(node?)               // Open workflow dialog
contentService.shareNode(node, selector?)         // Open share link dialog
contentService.createFolder(parentNodeId)         // Open folder creation dialog
contentService.editFolder(folder, selector?)      // Open folder edit dialog
contentService.copyNodes(nodes, selector?)        // Copy via NodeActionsService
contentService.moveNodes(nodes, selector?)        // Move via NodeActionsService
contentService.deleteNodes(items, allowUndo?)     // Batch delete with undo
contentService.purgeDeletedNodes(nodes, selector?) // Permanent delete
contentService.restoreDeletedNodes(selection, selector?) // Restore from trash
contentService.unlockNode(node)                   // Unlock locked node
contentService.showNodeInformation(node)          // Open info dialog
```

**If the operation you need is in this list, DO NOT create a new method — call the existing one.**

#### Step 2: If Not Exposed, Check the Underlying Services

If `ContentManagementService` doesn't have the method, check these before creating your own API call:

```typescript
// ── ADF Service Wrappers (Path A — Observable-based) ──
import { NodesApiService } from '@alfresco/adf-content-services';
// Methods: listParents, initiateFolderSizeCalculation, getFolderSizeInfo, nodeUpdated

import { ContentService } from '@alfresco/adf-content-services';
// Methods: CRUD operations on nodes

import { DocumentListService } from '@alfresco/adf-content-services';
// Methods: reload, resetSelection

// ── ACA Service Wrappers ──
import { ContentApiService } from '@alfresco/aca-shared';
// Primary API gateway — wraps JS API calls

import { AppHookService } from '@alfresco/aca-shared';
// Event bus: nodesDeleted, libraryDeleted, libraryCreated, etc.
```

#### Step 3: Only Then Use @LazyApi for Unsupported Operations

If the operation is not covered by any existing service wrapper, create a `@LazyApi` instance:

```typescript
// ── Custom (last resort) ──
// No existing service wrapper for this specific JS API call.
// Using @LazyApi with same pattern as other 11 occurrences.

private readonly apiService = inject(AlfrescoApiService);

@LazyApi((self: MyComponent) => new SomeApi(self.apiService.getInstance()))
private readonly someApi: SomeApi;

from(this.someApi.someMethod(params)).pipe(
  map((response) => this.transformResponse(response)),
  catchError(() => of(defaultValue))
).subscribe((result) => {
  // Handle result
});
```

#### Complete Example: Reusing NodesApi for Copy/Move

The `NodeActionsService` (`services/node-actions.service.ts`) demonstrates the correct pattern for reusing `NodesApi`:

```typescript
// ── Reuse ──────────────────────────────────────────
// Uses @LazyApi for NodesApi — same pattern as 3 other
// services (engineering-approval, toggle-edit-offline,
// template.effects). This is the standard way to access
// the Alfresco JS API for node operations not covered
// by ADF service wrappers.
// ────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class NodeActionsService {
  private readonly apiService = inject(AlfrescoApiService);

  @LazyApi((self: NodeActionsService) => new NodesApi(self.apiService.getInstance()))
  declare nodesApi: NodesApi;  // `declare` keyword — matches all existing @LazyApi usages

  copyNode(nodeId: string, parentId: string): Promise<Node> {
    // Reuses nodesApi.copyNode() — a proven API call
    return this.nodesApi.copyNode(nodeId, { targetParentId: parentId });
  }

  listNodeChildren(folderId: string): Promise<any> {
    // Reuses nodesApi.listNodeChildren() — a proven API call
    return this.nodesApi.listNodeChildren(folderId);
  }
}
```

### 23.5 Real Walkthrough: Dialog Orchestration via Service

**Critical rule:** Dialogs are ALWAYS opened from a service, NEVER from a component. See [§10](#10-service-layer) for the architectural rationale.

#### How to Check If a Dialog Already Exists

```bash
# Search for dialog opening patterns
rg "dialogRef\.open\(" --type ts
# Result: 18 occurrences in the codebase

# Search for specific dialog components
rg "ChangeOwnerDialogComponent\|WorkflowDialogComponent" --type ts
```

Use the inventory in [§3](#3-existing-reusable-assets-inventory) and [§11](#11-dialog-patterns) to find existing dialogs.

#### Adding a New Dialog to ContentManagementService

```typescript
// ── Reuse ──────────────────────────────────────────
// Follows existing dialog-orchestrating service pattern.
// Same MatDialog injection, same MatDialogConfig pattern,
// same afterClosed().subscribe() result handling as
// changeOwner(), startWorkflow(), shareNode(), etc.
// ── Custom ─────────────────────────────────────────
// New dialog for [feature name] — no existing dialog
// covers this use case.
// Inspired by: changeOwner() method structure,
//   WorkflowDialogComponent for form pattern.
// ────────────────────────────────────────────────────

// 1. Import dialog component at top of service file
import { MyDialogComponent } from '../dialogs/my-dialog/my-dialog.component';

// 2. Add method to ContentManagementService
openMyDialog(node: NodeEntry): void {
  // Use the existing dialogRef (MatDialog already injected)
  const dialogInstance = this.dialogRef.open(MyDialogComponent, {
    width: '400px',
    panelClass: 'adf-dialog-panel',
    data: { node }
  });

  dialogInstance.afterClosed().subscribe((result) => {
    if (result) {
      // Handle result — API call, notification, store dispatch
      // Pattern: use ContentManagementService's existing injectables
      // (contentApi, notificationService, etc.)
    }
  });
}
```

### 23.6 Real Walkthrough: Full NgRx Action → Effect → Service → Dialog

This is the complete chain for an operation that needs store integration. See [§18](#18-how-to-add-a-new-action) for the full implementation guide.

#### Summary of the Integration Points

```
┌─────────────────────────────────────────────────────────────┐
│                        HOW A NEW ACTION                     │
│                 INTEGRATES WITH EXISTING CODE                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. Action Class (aca-shared/store/src/actions/node.actions.ts)
│     └─ Must match existing naming conventions               │
│     └─ Must use existing payload types (NodeEntry, etc.)    │
│                                                             │
│  2. Effect (aca-content/src/lib/store/effects/node.effects.ts)
│     └─ Must use existing ofType pattern                     │
│     └─ Must use existing getAppSelection fallback           │
│     └─ Must use ContentManagementService (not new service)  │
│                                                             │
│  3. Service Method (ContentManagementService)               │
│     └─ Must use existing dialogRef (already injected)       │
│     └─ Must use existing contentApi for API calls           │
│     └─ Must use existing notificationService for feedback   │
│                                                             │
│  4. Dialog Component                                        │
│     └─ Must place at dialogs/ or components/ level          │
│     └─ Must reuse existing PeopleChipInputComponent etc.    │
│                                                             │
│  5. Component Dispatch                                      │
│     └─ Must use store.dispatch(new Action())                │
│     └─ Must NOT open dialog directly                        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

#### The Reuse Flow at Each Level

| Level | What to Reuse | What NOT to Do |
|-------|--------------|----------------|
| **Component** | Existing services (ContentManagementService), existing store actions, existing dialog components | Inject `MatDialog` directly, call JS API directly, write inline API calls |
| **Service** | `ContentApiService`, `NodesApiService`, `NotificationService`, existing `@LazyApi` patterns | Instantiate JS API classes manually, create duplicate HTTP calls |
| **Effect** | Existing `ofType`, `getAppSelection`, `take(1)` pattern | New effect classes if not needed, manual store subscription without cleanup |
| **Dialog** | Existing inline components (`PeopleChipInputComponent`, `UserSelectionComponent`), existing Material directives | Custom padding wrappers, re-implementing search API |
| **Template** | Material's `mat-dialog-title`, `mat-dialog-content`, `mat-dialog-actions` | Custom padding divs, inline styles |

### 23.7 Service/API Reuse Decision Tree

Before writing ANY code that touches the backend, follow this flowchart:

```
Need a backend operation or API call?
    │
    ├─ 1. Does ContentManagementService have a method for it?
    │        │ YES → CALL IT directly from your component
    │        │ NO  → Go to step 2
    │
    ├─ 2. Does an ADF service wrapper cover it?
    │        (NodesApiService, ContentService, SitesService, etc.)
    │        │ YES → INJECT and USE the ADF service
    │        │ NO  → Go to step 3
    │
    ├─ 3. Does an ACA shared service cover it?
    │        (ContentApiService, AppHookService, PermissionService, etc.)
    │        │ YES → INJECT and USE the ACA service
    │        │ NO  → Go to step 4
    │
    ├─ 4. Does an existing component already call this API?
    │        (Search for similar pattern — rg "findPeople\|updateNode\|copyNode")
    │        │ YES → REUSE the same @LazyApi pattern from that component
    │        │ NO  → Go to step 5
    │        └── CRITICAL: Read the existing component COMPLETELY before writing
    │
    ├─ 5. Create new @LazyApi + QueriesApi/NodesApi/etc. call
    │        │ FOLLOW the exact pattern from 11 existing usages
    │        │ DOCUMENT what was reused and what is new
    │        │ PLACE component at reusable level (components/, not under specific feature/)
    │
    └─ FINAL: ADD your new pattern to the Existing Reusable Assets Inventory (§3)
```

### 23.8 Component Builder's Complete Checklist

Before building ANY new component that communicates with the backend, go through this checklist:

#### Research Phase (Do NOT skip)

- [ ] Searched for `ContentManagementService` methods related to the feature
- [ ] Searched for ADF service wrappers (`NodesApiService`, `ContentService`, etc.)
- [ ] Searched for existing ACA components that do something similar (`rg "findPeople\|updateNode\|getPerson" --type ts`)
- [ ] Read the EXISTING component's full source code (not just the API call)
- [ ] Identified the exact `@LazyApi` pattern used (which API class, which method)
- [ ] Checked the response shape and mapping pattern (`paging.list.entries.map()`)
- [ ] Checked error handling pattern (`catchError(() => of([]))`)
- [ ] Identified if the existing component can be reused directly (not just the API call)

#### Implementation Phase

- [ ] Component placed at correct folder level (REUSABLE level, not under specific feature)
- [ ] File comments distinguish REUSE from CUSTOM ([§2](#2-core-principle-reuse-before-reinvent))
- [ ] Import ordering follows convention ([§7](#7-import-ordering-convention))
- [ ] `@LazyApi` uses exact same factory pattern as other 11 occurrences
- [ ] API response mapping is identical to reference implementation
- [ ] Error handling uses `catchError(() => of(defaultValue))`
- [ ] Debounce/throttle timing matches reference implementation
- [ ] Minimum input length matches reference implementation
- [ ] Dialog opening is delegated to a service (NOT from component)

#### Documentation Phase

- [ ] Comments document which existing component inspired this one
- [ ] Comments document which exact API call is being reused
- [ ] Comments document why the existing component could not be reused directly
- [ ] New reusable asset added to the Existing Reusable Assets Inventory ([§3](#3-existing-reusable-assets-inventory))

### 23.9 Common Anti-Patterns

#### Anti-Pattern 1: Building from Scratch Without Checking Existing Code

```typescript
// ❌ WRONG — wrote custom people search from scratch
// without checking UserSelectionComponent
class MyNewComponent {
  private readonly apiService = inject(AlfrescoApiService);

  async searchPeople(term: string): Promise<Person[]> {
    // Custom implementation — DIFFERENT from UserSelectionComponent
    const response = await this.apiService.getInstance().queriesApi.findPeople(term, { maxItems: 10 });
    return response.list.entries.map((e) => e.entry);
    // No error handling. No debounce. Different API path.
  }
}
```

```typescript
// ✅ CORRECT — reused the exact same pattern
class MyNewComponent {
  private readonly apiService = inject(AlfrescoApiService);

  @LazyApi((self: MyNewComponent) => new QueriesApi(self.apiService.getInstance()))
  private readonly queriesApi: QueriesApi;

  readonly filteredPeople$ = this.searchControl.valueChanges.pipe(
    debounceTime(300),  // Same as UserSelectionComponent
    filter((v) => typeof v === 'string' && v.length >= 2),  // Same threshold
    switchMap((term) =>
      from(this.queriesApi.findPeople(term, { maxItems: 10 })).pipe(
        map((paging) => paging.list.entries.map((e) => e.entry)),  // Same mapping
        catchError(() => of([]))  // Same error handling
      )
    )
  );
}
```

#### Anti-Pattern 2: Calling JS API Directly Without @LazyApi

```typescript
// ❌ WRONG — calling getInstance() directly outside @LazyApi
private readonly alfrescoApiService = inject(AlfrescoApiService);

async someMethod(): Promise<void> {
  const nodesApi = new NodesApi(this.alfrescoApiService.getInstance());
  await nodesApi.updateNode(...);  // Direct instantiation — should use @LazyApi
}
```

```typescript
// ✅ CORRECT — always use @LazyApi
private readonly apiService = inject(AlfrescoApiService);

@LazyApi((self: MyComponent) => new NodesApi(self.apiService.getInstance()))
private readonly nodesApi: NodesApi;

from(this.nodesApi.updateNode(...)).subscribe(...);
```

#### Anti-Pattern 3: Creating Duplicate API Calls in Components

```typescript
// ❌ WRONG — inline API call in component that should be in ContentManagementService
@Component({...})
export class MyComponent {
  private readonly nodesApiService = inject(NodesApiService);

  deleteNode(node: NodeEntry): void {
    this.nodesApiService.deleteNode(node.id).subscribe(...);
    // Should have used: this.contentManagementService.deleteNodes([{ entry: node }])
  }
}
```

```typescript
// ✅ CORRECT — delegate to ContentManagementService
@Component({...})
export class MyComponent {
  private readonly contentManagementService = inject(ContentManagementService);

  deleteNode(node: NodeEntry): void {
    this.contentManagementService.deleteNodes([{ entry: node }]);
  }
}
```

#### Anti-Pattern 4: Placing Components Under Feature Folders When They're Reusable

```typescript
// ❌ WRONG — reusable component buried under specific feature
components/
  workflow/                   // Feature-specific
    people-chip-input/        // But this is REUSABLE — could be used anywhere
      people-chip-input.component.ts
```

```typescript
// ✅ CORRECT — reusable component at the same level as its reference
components/
  user-selection/             // Reference component (reusable dialog)
  people-chip-input/          // Reusable component (same level, same discoverability)
    people-chip-input.component.ts
```

#### Anti-Pattern 5: Opening Dialogs from Components

```typescript
// ❌ WRONG — dialog opened from component
@Component({...})
export class MyComponent {
  private readonly dialog = inject(MatDialog);

  openMyDialog(): void {
    const ref = this.dialog.open(MyDialogComponent, {...});
  }
}
```

```typescript
// ✅ CORRECT — dialog opened from a service
@Injectable({ providedIn: 'root' })
export class ContentManagementService {
  private readonly dialogRef = inject(MatDialog);

  openMyDialog(node: NodeEntry): void {
    const ref = this.dialogRef.open(MyDialogComponent, {
      data: { node },
      width: '400px',
      panelClass: 'adf-dialog-panel'
    });
    ref.afterClosed().subscribe((result) => {
      if (result) { /* handle */ }
    });
  }
}
```

#### Anti-Pattern 6: Copying Code Instead of Reusing Services

Always prefer injecting a service over copying its logic:

```typescript
// ❌ WRONG — copy-pasted the @LazyApi + findPeople logic from UserSelectionComponent
// into WorkflowDialogComponent directly (before we extracted PeopleChipInputComponent)

// ✅ CORRECT — created a reusable PeopleChipInputComponent that wraps the logic,
// then WorkflowDialogComponent just uses <app-people-chip-input> in its template
```

The test of good reuse: if a second component needs the same API call, can it use your new component without modification? If not, refactor.

#### Anti-Pattern 7: Not Documenting What Was Reused

Every file that uses an existing service or pattern must document it:

```typescript
// ── Reuse ──────────────────────────────────────────
// Uses QueriesApi.findPeople() — EXACT same pattern as
// UserSelectionComponent. If the API response shape changes,
// both components must be updated.
// Uses @LazyApi — EXACT same injection pattern as 10 other
// files in the codebase.
// Uses debounce(300)/filter(minLen=2)/switchMap — EXACT same
// observable chain as UserSelectionComponent.
// ── Custom ─────────────────────────────────────────
// New inline chip multi-select UI. UserSelectionComponent
// is a modal dialog — cannot embed inside another dialog.
// ────────────────────────────────────────────────────
```

If every file had these comments, developers would never need to guess whether something is reused or custom.

---

### Quick Reference: Service Reuse by Feature

| Feature | What to Reuse | Where to Find It |
|---------|--------------|-----------------|
| People search | `QueriesApi.findPeople()` + `@LazyApi` + debounce + filter | `components/user-selection/user-selection.component.ts`, `components/people-chip-input/people-chip-input.component.ts` |
| Node copy/move | `NodeActionsService` | `services/node-actions.service.ts` |
| Node CRUD | `ContentApiService` | `aca-shared/src/lib/services/content-api.service.ts` |
| Node metadata | `NodesApiService` + `ContentManagementService` | `services/content-management.service.ts` |
| Dialog orchestration | `ContentManagementService` methods | `services/content-management.service.ts` |
| Store actions | NgRx actions from `@alfresco/aca-shared/store` | `aca-shared/store/src/actions/` |
| Event bus | `AppHookService` | `aca-shared/src/lib/services/app-hook.service.ts` |
| Notification | `NotificationService` from `@alfresco/adf-core` | Injected in 20+ components and services |
| Permissions | `NodePermissionService` | `aca-shared/src/lib/services/permission.service.ts` |
| Document list | `DocumentListService` + `DocumentListComponent` + `acaDocumentList` directive | ADF + ACA-shared directives |
| Search | `SearchQueryBuilderService` + `SearchControlComponent` | ADF + ACA effects |
| Viewer | ADF viewer via `createViewRoutes()` | ADF route helper |
| Shared links | `SharedlinksApi` via `@LazyApi` | `components/shared-link-view/shared-link-view.component.ts` |
| Version management | `ContentManagementService.manageVersions()` | `services/content-management.service.ts` |
| Folder creation | `ContentManagementService.createFolder()` | `services/content-management.service.ts` |
| Library operations | `ContentManagementService` + `SitesService` | `services/content-management.service.ts` + ADF |
| User profile | `PeopleApi` via `@LazyApi` | `components/view-profile/view-profile.component.ts` |

---

## 24. UI Action Systems: Extension-Driven vs Structural

### 24.1 The Two Systems Overview

ACA uses two fundamentally different systems for rendering UI actions. Understanding the distinction is critical for making correct architectural decisions:

| System | What It Controls | Configuration | Where It Lives |
|--------|-----------------|---------------|----------------|
| **System 1 — Extension-Driven** | Toolbar buttons, context menu items, viewer toolbar, navbar entries, create menu, info drawer tabs & toolbar, header menus | Declarative JSON in `app.extensions.json` | All UI surfaces listed below in §24.2 |
| **System 2 — Structural** | Page layout shell, breadcrumb, document list, pagination, upload drag area, info drawer wrapper, page titles | Hardcoded in HTML templates | Page component templates (files, favorites, shared, recent, trashcan) |

**The critical rule:** System 1 is ALWAYS preferred for action buttons, menu items, and user-triggerable operations. System 2 is ONLY used for structural/layout components that define the page skeleton.

**Real-world consequence of ignoring this rule:** When an action is hardcoded in a component template (System 2), it appears ONLY in that one component. To add the same action to another surface (e.g., both toolbar AND context menu), you must manually copy the button and handler — duplicating code, missing visibility rules, and breaking the upgrade path.

### 24.2 System 1: Extension-Driven UI (The Alfresco Way)

This is the standard Alfresco approach for ALL user-triggerable actions. Actions are declared as JSON objects in `app.extensions.json` under `features.*` arrays. They are rendered by generic Angular components that loop over the JSON array and render each item dynamically.

#### UI Surfaces That Use System 1

| Surface | JSON Path | Line Range | Entry Count | How It Renders |
|---------|-----------|------------|-------------|----------------|
| **Toolbar** | `features.toolbar` | 242–837 | ~30 entries | `<aca-toolbar [items]="actions">` — reads from `AppExtensionService.getAllowedToolbarActions()` |
| **Context Menu** | `features.contextMenu` | 839–1283 | ~29 entries | `ContextMenuComponent` — reads from `AppExtensionService.getAllowedContextMenuActions()` |
| **Viewer Toolbar** | `features.viewer.toolbarActions` | 1286–1568 | ~20 entries | Viewer's toolbar — reads from extensions |
| **Viewer Shared** | `features.viewer.shared.toolbarActions` | 1570–1591 | 2 entries | Shared link viewer toolbar |
| **Header** | `header` | 13–64 | 2 entries | Header component — renders custom components |
| **Create Menu** | `features.create` | 75–142 | 4 entries | Inside toolbar "New" menu |
| **Navbar** | `features.navbar` | 144–241 | 2 groups, 12 items | Navbar component — route-driven |
| **Sidebar Tabs** | `features.sidebar.tabs` | 1656–1702 | 4 tabs | `<aca-info-drawer>` — reads `getSidebarTabs()` |
| **Sidebar Toolbar** | `features.sidebar.toolbar` | 1607–1655 | 3 entries | Info drawer's `<aca-toolbar>` — reads `getAllowedSidebarActions()` |
| **Document List Columns** | `features.documentList.*` | 2583–3227 | 9 presets | `<data-columns>` inside page templates — column definitions |
| **Search Configs** | `features.search` | 1704–2309 | 3 configs | Search control — reads search configurations |

#### How Extension-Driven Rendering Works (Files Component as Reference)

```
app.extensions.json
  └─ features.toolbar (array of action definitions)
       └─ AppExtensionService loads them via ExtensionLoaderService
            └─ getAllowedToolbarActions() filters by rules.visible + sorts by order
                 └─ files.component.ts extends PageComponent
                      └─ ngOnInit() calls this.extensions.getAllowedToolbarActions()
                           └─ Subscribes to Observable<ContentActionRef[]>
                                └─ Sets this.actions = filteredToolbarActions
                                     └─ files.component.html: <aca-toolbar [items]="actions" />
                                          └─ toolbar.component.html: *ngFor over items
                                               └─ toolbar-action.component.html: [ngSwitch]="item.type"
                                                    ├─ "default"/"button" → ToolbarButtonComponent → runAction()
                                                    ├─ "custom" → <adf-dynamic-component> with registered component
                                                    ├─ "menu" → ToolbarMenuComponent (dropdown with children)
                                                    └─ "separator" → divider
```

**Every page that extends `PageComponent` automatically gets this.** The same toolbar JSON entries appear on Files, Favorites, SharedFiles, RecentFiles, and Trashcan — without any per-page code.

#### Entry Types in Extension JSON

| Type | Description | Has `actions.click`? | Has `component`? | Has `children`? |
|------|-------------|---------------------|------------------|-----------------|
| Default (omitted) | Standard button that dispatches an action | ✅ Yes | ❌ No | ❌ No |
| `"button"` | Explicit button (same as default) | ✅ Yes | ❌ No | ❌ No |
| `"custom"` | Custom Angular component rendered in place | ❌ No | ✅ Yes | ❌ No |
| `"menu"` | Dropdown menu containing child items | ❌ No | ❌ No | ✅ Yes |
| `"separator"` | Visual divider line | ❌ No | ❌ No | ❌ No |

### 24.3 System 2: Structural Components (Layout & Infrastructure)

These are components that define the page skeleton. They are hardcoded in templates because they represent the page structure, not user-triggerable actions.

#### What Belongs in System 2 (Structural)

| Component | Purpose | Hardcoded In | Why It's Structural |
|-----------|---------|-------------|-------------------|
| `aca-page-layout` | Page shell with header/content/error slots | Every page template | Defines page architecture |
| `adf-breadcrumb` | Navigation breadcrumb trail | `files.component.html` | Page-specific navigation |
| `adf-document-list` | File/folder listing | Every page template | Core page content — but its *columns* are extension-driven |
| `adf-pagination` | Page navigation controls | Every page template | Structural content |
| `adf-upload-drag-area` | Drag-and-drop upload zone | `files.component.html` | Structural feature |
| `aca-info-drawer` | Right-side info panel | Files/Shared pages | Structural wrapper — but its *tabs* and *toolbar* are extension-driven |
| `<h1>` page titles | Page headings | Favorites, Shared, Recent, Trashcan | Page identity |
| Viewer routes | Preview routing | `aca-content.routes.ts` via `createViewRoutes()` | Structural route setup |

#### The Boundary Between System 1 and System 2

**Correct example — `files.component.html`:**
```html
<aca-page-layout>                              <!-- System 2: structural -->
  <aca-toolbar [items]="actions" />            <!-- System 1: actions from extensions JSON -->
  <adf-breadcrumb ... />                       <!-- System 2: structural -->
  <adf-document-list acaContextActions ...>    <!-- System 2: structural component -->
    <data-columns>                              <!-- System 1: columns from extensions JSON -->
    </data-columns>
  </adf-document-list>
  <aca-info-drawer>                            <!-- System 2: structural wrapper -->
    <!-- tabs come from extensions JSON -->     <!-- System 1: tabs from features.sidebar.tabs -->
  </aca-info-drawer>
</aca-page-layout>
```

**Wrong example — what we had in document-details:**
```html
<div class="widget-card">                      <!-- System 2: structural container -->
  <div class="widget-content actions-list">     <!-- OK to have structural container -->
    <button (click)="startWorkflow()">         ❌ System 2: hardcoded action button
    <button (click)="changeOwner()">           ❌ System 2: hardcoded action button
    <button (click)="delete()">                ❌ System 2: hardcoded action button
```

The correct approach would be to make the action list a toolbar that receives actions from the extension system, exactly like the main page toolbar does.

### 24.4 Complete Action Dispatch Chain

This is the full path from a user click in the UI to the actual operation executing:

```
User clicks toolbar button or context menu item
  │
  ▼
ToolbarButtonComponent.runAction()
or
BaseContextMenuDirective.runAction()
  │
  └─ calls: this.extensions.runActionById(entry.actions.click, additionalPayload)
     │
     ▼
AppExtensionService.runActionById(id, additionalPayload?)
  File: aca-shared/src/lib/services/app.extension.service.ts:522
  │
  ├─ Step 1: Try to find a registered ActionRef
  │  this.extensions.getActionById(id)  ← ADF ExtensionService
  │  Looks in top-level config.actions array
  │  → In practice, this array is ALWAYS empty in app.extensions.json
  │  → Returns undefined
  │
  └─ Step 2: Dispatch raw id as NgRx action type (the "else" branch)
     this.store.dispatch({
       type: id,                          // e.g., "DELETE_NODES", "CHANGE_OWNER"
       configuration: additionalPayload   // e.g., { focusedElementOnCloseSelector: '...' }
     })
     │
     ▼
  NgRx Store dispatches the action
     │
     ▼
  Effect catches it via ofType<SomeAction>(NodeActionTypes.SomeAction)
  File: store/effects/node.effects.ts
     │
     ├─ If action.payload exists → use it directly
     └─ If action.payload is undefined → fall back to getAppSelection from store
     │
     ▼
  Effect calls a ContentManagementService method
     │
     ▼
  ContentManagementService method
     ├─ Opens a dialog via MatDialog (if user input needed)
     ├─ Makes an API call via ContentApiService or @LazyApi
     └─ Shows notification via NotificationService
     │
     ▼
  Operation completes
```

**Key insight:** There is NO top-level `"actions"` array in `app.extensions.json`. The `getActionById()` lookup always returns `undefined`. This means every `actions.click` string IS the NgRx action type directly. The `ActionRef` indirection pattern exists in ADF but is never used in this application — all actions use the "else" branch.

#### Comparison of How Different Actions Are Caught

| JSON `actions.click` | NgRx Action Type | Effect | Effect File |
|---------------------|------------------|--------|-------------|
| `"DOWNLOAD_NODES"` | `DownloadNodesAction` (`'DOWNLOAD_NODES'`) | `downloadNode$` | `download.effects.ts:44` |
| `"DELETE_NODES"` | `DeleteNodesAction` (`'DELETE_NODES'`) | `deleteNodes$` | `node.effects.ts:166` |
| `"MOVE_NODES"` | `MoveNodesAction` (`'MOVE_NODES'`) | `moveNodes$` | `node.effects.ts:268` |
| `"COPY_NODES"` | `CopyNodesAction` (`'COPY_NODES'`) | `copyNodes$` | `node.effects.ts:246` |
| `"CHANGE_OWNER"` | `ChangeOwnerAction` (`'CHANGE_OWNER'`) | `changeOwner$` | `node.effects.ts:538` |
| `"START_WORKFLOW"` | `StartWorkflowAction` (`'START_WORKFLOW'`) | `startWorkflow$` | `node.effects.ts:567` |
| `"CREATE_FOLDER"` | `CreateFolderAction` (`'CREATE_FOLDER'`) | `createFolder$` | `node.effects.ts:202` |
| `"MANAGE_VERSIONS"` | `ManageVersionsAction` (`'MANAGE_VERSIONS'`) | `manageVersions$` | `node.effects.ts:371` |
| `"ASPECT_LIST"` | `ChangeAspectsAction` (`'ASPECT_LIST'`) | `aspectList$` | `node.effects.ts:437` |
| `"MANAGE_PERMISSIONS"` | `ManagePermissionsAction` (`'MANAGE_PERMISSIONS'`) | `managePermissions$` | `node.effects.ts:312` |
| `"ADD_FAVORITE"` | `AddFavoriteAction` (`'ADD_FAVORITE'`) | `addFavorite$` | `favorite.effects.ts:38` |
| `"REMOVE_FAVORITE"` | `RemoveFavoriteAction` (`'REMOVE_FAVORITE'`) | `removeFavorite$` | `favorite.effects.ts:60` |

All actions in `node.actions.ts` have their enum value match the JSON `actions.click` string exactly. This is why `runActionById()` can dispatch the raw string and the effect catches it.

### 24.5 All UI Surfaces & How to Add to Each

#### 5A. Adding a Toolbar Button

**Step 1:** Add JSON entry to `app.extensions.json` → `features.toolbar`:

```json
{
  "id": "app.toolbar.my-action",
  "order": 300,
  "title": "APP.ACTIONS.MY_ACTION",
  "icon": "my_icon",
  "actions": {
    "click": "MY_ACTION"
  },
  "rules": {
    "visible": [
      "app.selection.file",
      "!app.navigation.isTrashcan"
    ]
  }
}
```

**Step 2:** The toolbar item appears automatically on ALL pages that use `<aca-toolbar [items]="actions">` — which includes Files, Favorites, SharedFiles, RecentFiles, Trashcan, and the info drawer toolbar. No component code changes needed.

**Step 3:** If the action needs to also appear in the context menu, add an identical entry under `features.contextMenu`:

```json
{
  "id": "app.context.menu.my-action",
  "order": 300,
  "title": "APP.ACTIONS.MY_ACTION",
  "icon": "my_icon",
  "actions": {
    "click": "MY_ACTION"
  },
  "rules": {
    "visible": [
      "app.selection.file",
      "!app.navigation.isTrashcan"
    ]
  }
}
```

**Step 4:** Add the NgRx action type enum + action class in `aca-shared/store/src/actions/node.actions.ts`, then the effect in `store/effects/node.effects.ts`. See §18 for the complete walkthrough.

#### 5B. Adding a Context Menu Item

Same as toolbar — add JSON under `features.contextMenu`. The `ContextMenuComponent` renders all items dynamically.

#### 5C. Adding to Viewer Toolbar

Add JSON under `features.viewer.toolbarActions`:

```json
{
  "id": "app.viewer.my-action",
  "order": 300,
  "title": "APP.ACTIONS.MY_ACTION",
  "icon": "my_icon",
  "actions": {
    "click": "MY_ACTION"
  },
  "rules": {
    "visible": [
      "app.selection.file",
      "!app.navigation.isTrashcan"
    ]
  }
}
```

#### 5D. Adding a Custom Component to Toolbar or Context Menu

If the action needs a custom UI component (not just a button that dispatches an action), use `"type": "custom"`:

```json
{
  "id": "app.toolbar.my-custom",
  "type": "custom",
  "order": 300,
  "component": "app.components.my-custom",
  "rules": {
    "visible": ["app.selection.file"]
  }
}
```

Then register the component in the Angular code (see §24.8).

#### 5E. Adding an Info Drawer Tab

Add JSON under `features.sidebar.tabs`:

```json
{
  "id": "app.sidebar.my-tab",
  "order": 400,
  "title": "APP.SIDEBAR.MY_TAB",
  "component": "app.components.tabs.my-tab",
  "rules": {
    "visible": ["!app.navigation.isLibraries"]
  }
}
```

Then register the component (see §24.8). The tab appears automatically in `<aca-info-drawer>`.

#### 5F. Adding a Navbar Entry

Add JSON under `features.navbar.primary` or `features.navbar.secondary`:

```json
{
  "id": "app.navbar.my-page",
  "order": 900,
  "title": "MY_PAGE.TITLE",
  "description": "MY_PAGE.DESCRIPTION",
  "icon": "my_icon",
  "route": "/my-page"
}
```

Also add the route in `aca-content.routes.ts`.

#### 5G. Adding a Create Menu Item

Add JSON under `features.create`:

```json
{
  "id": "app.create.my-item",
  "order": 500,
  "title": "APP.ACTIONS.MY_ITEM",
  "icon": "my_icon",
  "actions": {
    "click": "MY_ACTION"
  },
  "rules": {
    "visible": [
      "app.isContentServiceEnabled",
      "app.navigation.folder.canCreate"
    ]
  }
}
```

### 24.6 JSON Entry Anatomy

Every extension action entry follows this structure:

```json
{
  "id": "app.surface.unique-id",         // Required. Dot-separated: app.{surface}.{category}.{name}
  "type": "button",                       // Optional. "button"|"custom"|"menu"|"separator". Defaults to button.
  "order": 100,                           // Required. Controls position (ascending).
  "title": "APP.ACTIONS.TITLE",           // Required for buttons. i18n key.
  "icon": "icon_name",                    // Optional for buttons. Material icon name.
  "description": "DESCRIPTION",           // Optional. i18n key for tooltip.
  "actions": {                            // Required for buttons. Click target.
    "click": "ACTION_STRING"              // Must match NgRx action type exactly.
  },
  "component": "app.components.id",       // Required for "custom" type. Registered component ID.
  "data": { },                            // Optional. Passed to custom component.
  "rules": {                              // Optional. Visibility/enabled rules.
    "visible": [                          // Array of rule strings (AND logic).
      "app.selection.file",
      "!app.navigation.isTrashcan"
    ],
    "enabled": "rule.string"              // Optional. Single rule string.
  },
  "children": [                           // Required for "menu" type. Array of action entries.
    { /* child action entry */ }
  ]
}
```

#### Entry Type Examples

**Standard button (commonest):**
```json
{
  "id": "app.context.menu.download",
  "order": 200,
  "title": "APP.ACTIONS.DOWNLOAD",
  "icon": "get_app",
  "actions": { "click": "DOWNLOAD_NODES" },
  "rules": {
    "visible": ["app.selection.notEmpty", "!app.navigation.isTrashcan", "app.selection.canDownload"]
  }
}
```

**Custom component:**
```json
{
  "id": "app.toolbar.toggleLock",
  "type": "custom",
  "order": 100,
  "component": "app.toolbar.toggleEditOffline",
  "rules": {
    "visible": ["app.selection.file", "!app.navigation.isTrashcan", "canToggleFileLock", "!app.selection.isCheckedOut"]
  }
}
```

**Menu with children:**
```json
{
  "id": "app.toolbar.create",
  "type": "menu",
  "order": 10,
  "icon": "create_new_folder",
  "data": { "menuType": "flat-button" },
  "children": [
    { "id": "app.create.folder", "order": 100, "title": "...", "icon": "create_new_folder", "actions": { "click": "CREATE_FOLDER" }, "rules": { "visible": [...] } },
    { "id": "app.create.library", "order": 200, "title": "...", "icon": "create_new_folder", "actions": { "click": "CREATE_LIBRARY" }, "rules": { "visible": [...] } }
  ]
}
```

**Separator:**
```json
{
  "id": "app.create.separator.1",
  "type": "separator",
  "order": 400
}
```

### 24.7 Rule Evaluators — Complete Reference

Rules control visibility and enabled state of extension-driven UI elements. Each rule is a string evaluated against the `RuleContext` object.

#### Navigation Rules

| Rule | Evaluates to true when |
|------|----------------------|
| `app.navigation.isTrashcan` | Currently in trashcan view |
| `app.navigation.isLibraries` | Currently in libraries section |
| `app.navigation.isSharedFiles` | Currently in shared files view |
| `app.navigation.isFavorites` | Currently in favorites view |
| `app.navigation.isRecentFiles` | Currently in recent files view |
| `app.navigation.isSearchResults` | Currently on search results page |
| `app.navigation.isPreview` | Currently in preview mode |
| `app.navigation.isDetails` | Currently on document details page |
| `app.navigation.isPersonalFiles` | In personal files |
| `app.navigation.isLibraryContent` | In library content |
| `app.navigation.isRepositoryView` | In repository view |
| `app.navigation.folder.canCreate` | Current folder allows creation |

#### Selection Rules

| Rule | Evaluates to true when |
|------|----------------------|
| `app.selection.notEmpty` | At least one item is selected |
| `app.selection.file` | A single file is selected |
| `app.selection.folder` | A single folder is selected |
| `app.selection.library` | A single library is selected |
| `app.selection.count` | Number of selected items |
| `app.selection.first` | First selected item |
| `app.selection.last` | Last selected item |
| `app.selection.canDelete` | Selection can be deleted |
| `app.selection.canDownload` | Selection can be downloaded |
| `app.selection.canAddFavorite` | Selection can be favorited |
| `app.selection.canRemoveFavorite` | Selection can be unfavorited |
| `app.selection.canChangeOwner` | User can change owner of selected node |
| `app.selection.first.canUpdate` | First selected item is updatable by user |
| `app.selection.first.canRead` | First selected item is readable by user |
| `app.selection.file.isLocked` | Selected file is locked |
| `app.selection.file.canLock` | File can be locked |
| `app.selection.file.canUnlock` | File can be unlocked |
| `app.selection.file.canUploadVersion` | New version can be uploaded |
| `app.selection.file.isCheckedOut` | File is checked out |
| `app.selection.isCheckedOut` | Selection is checked out |
| `app.selection.isPrivateLibrary` | Selected library is private |
| `app.selection.hasLibraryRole` | User has a role in the library |
| `app.selection.folder.canUpdate` | Selected folder can be updated |
| `app.selection.displayedKnowledgeRetrievalButton` | AI search button should display |

#### Feature Rules

| Rule | Evaluates to true when |
|------|----------------------|
| `app.isContentServiceEnabled` | Content Service license is active |
| `app.canShowLogout` | Logout is enabled |
| `app.areTagsEnabled` | Tags feature is enabled |
| `app.areCategoriesEnabled` | Categories feature is enabled |
| `app.isSSOEnabled` | SSO authentication is enabled |
| `canToggleSharedLink` | Shared link feature is enabled |
| `canToggleFileLock` | Lock/unlock feature is enabled |
| `canToggleFavorite` | Favorite toggle feature is enabled |
| `canToggleJoinLibrary` | Join library feature is enabled |
| `canEditAspects` | User can edit aspects |
| `canPrintFile` | Print feature is enabled |
| `isNodeInfoAvailable` | Node info dialog is available |
| `isSmartFolder` | Item is a smart folder |
| `isMultiSelection` | Multiple items are selected |
| `isAdmin` | Current user is an admin |
| `isLibraryManager` | User is a library manager |
| `isPreferencesApiAvailable` | Preferences API is available |
| `rules.isFolderRulesEnabled` | Folder rules feature is enabled |
| `aos.canOpenWithOffice` | AOS plugin: can open with Office |

#### How Rules Are Registered

Rules are functions in `projects/aca-shared/rules/src/app.rules.ts` and registered in `aca-content.module.ts`:

```typescript
provideExtensions({
  evaluators: {
    'app.selection.canChangeOwner': rules.canChangeOwner,
    'app.selection.file': rules.hasFileSelected,
    'app.navigation.isTrashcan': rules.isTrashcan,
    // ... all rules mapped here
  }
})
```

#### Adding a New Rule

**Step 1:** Add the rule function in `app.rules.ts`:
```typescript
export const canMyFeature = (context: RuleContext): boolean => {
  return context.profile?.isAdmin || context.selection?.first?.entry?.properties?.['my:prop'] === 'value';
};
```

**Step 2:** Register it in `aca-content.module.ts`:
```typescript
'my.custom.rule': rules.canMyFeature,
```

**Step 3:** Use it in `app.extensions.json`:
```json
"rules": {
  "visible": ["app.selection.file", "my.custom.rule"]
}
```

### 24.8 Component Registration

For `"type": "custom"` entries, the `"component"` value in JSON must match a registered component in Angular code.

#### Registration in Extensions Provider

Components are registered in `aca-content.module.ts` via `provideExtensions({ components: { ... } })`:

```typescript
provideExtensions({
  components: {
    'app.toolbar.toggleEditOffline': ToggleEditOfflineComponent,
    'app.toolbar.toggleInfoDrawer': ToggleInfoDrawerComponent,
    'app.toolbar.toggleFavorite': ToggleFavoriteComponent,
    'app.toolbar.toggleFavoriteLibrary': ToggleFavoriteLibraryComponent,
    'app.toolbar.toggleJoinLibrary': ToggleJoinLibraryComponent,
    'app.toolbar.viewNode': ViewNodeComponent,
    'app.shared-link.toggleSharedLink': ToggleSharedLinkComponent,
    'app.notification-center': NotificationCenterComponent,
    'app.user.menu': UserMenuComponent,
    'app.search.navbar': SearchNavbarComponent,
    'app.components.tabs.metadata': MetadataTabComponent,
    'app.components.tabs.comments': CommentsTabComponent,
    'app.components.tabs.versions': VersionsTabComponent,
    'app.components.tabs.library.metadata': LibraryMetadataFormComponent,
    'app.menu.toggleJoinLibrary': ToggleJoinLibraryButtonComponent,
    'app.toolbar.ai.agents-button': AgentsButtonComponent
  }
})
```

#### Adding a New Custom Component

**Step 1:** Create the component following the standard pattern (§6).

**Step 2:** Register it in the extensions provider:
```typescript
'my.custom.component.id': MyCustomComponent,
```

**Step 3:** Reference it in `app.extensions.json`:
```json
{
  "id": "app.toolbar.my-custom",
  "type": "custom",
  "component": "my.custom.component.id"
}
```

The `adf-dynamic-component` directive resolves `"component"` values against the registered map and dynamically instantiates the component.

### 24.9 Decision Matrix for AI Agents

When asked to add a new UI element or action, use this decision matrix:

#### New Action That Appears in Toolbar, Context Menu, or Viewer

| The Ask | System | What to Do | Files to Touch |
|---------|--------|------------|----------------|
| "Add a new toolbar button" | System 1 | Add JSON to `features.toolbar` + NgRx action + effect | `app.extensions.json`, `node.actions.ts`, `node.effects.ts` |
| "Add a new context menu item" | System 1 | Same as toolbar but add JSON to `features.contextMenu` | Same files |
| "Add to both toolbar AND context menu" | System 1 | Add TWO JSON entries (one in toolbar, one in contextMenu) sharing the same `actions.click` | Same files |
| "Add a viewer toolbar button" | System 1 | Add JSON to `features.viewer.toolbarActions` | Same files |
| "Add a button to the info drawer toolbar" | System 1 | Add JSON to `features.sidebar.toolbar` | Same files |
| "Only show when certain conditions met" | System 1 | Add `rules.visible` array with existing rules, or create a new rule evaluator | JSON + `app.rules.ts` + registration |
| "Need a custom UI component (not just a button)" | System 1 | Use `"type": "custom"` + `"component"` + register component | JSON + create component + `aca-content.module.ts` registration |

#### New Page or Structural Element

| The Ask | System | What to Do | Files to Touch |
|---------|--------|------------|----------------|
| "Add a new page" | System 2 + System 1 | Create component extending `PageComponent`, use `<aca-toolbar [items]="actions">`, add route in `aca-content.routes.ts`, add navbar entry in JSON | New component file, route file, JSON navbar entry |
| "Add a new info drawer tab" | System 1 | Add JSON to `features.sidebar.tabs` + create component + register | JSON, new component, `aca-content.module.ts` |
| "Add a custom column to document list" | System 1 | Add to `features.documentList.{preset}` JSON array + optional custom template component | JSON, optional new component |
| "Add a breadcrumb" | System 2 | Hardcode `<adf-breadcrumb>` in the page template | Template file |
| "Add a page title" | System 2 | Hardcode `<h1>` in the page template | Template file |

#### New Dialog or Popup

| The Ask | System | What to Do | Files to Touch |
|---------|--------|------------|----------------|
| "Show a dialog when user clicks action" | System 1 (trigger) + §11 (dialog) | Add JSON action → NgRx → effect → service method that opens dialog (§18 walkthrough) | JSON, `node.actions.ts`, `node.effects.ts`, service, dialog component |
| "Dialog needs form validation" | §11 Pattern A | Direct `MatDialog` pattern | Dialog component files |
| "Dialog is display-only info" | §11 Pattern B | ADF `DialogComponent` content injection pattern | Content component files |

#### Batch Operations

| The Ask | System | What to Do |
|---------|--------|------------|
| "Action should work with selected nodes" | System 1 | Use `getAppSelection` fallback in effect |
| "Action should receive specific node data" | System 1 | Pass `payload` when dispatching from component |
| "Action should work from both context menu AND document details" | System 1 | Add JSON to context menu + add JSON to toolbar. Both dispatch the same NgRx action. The document details page should use `<aca-toolbar>` instead of hardcoded buttons. |

### 24.10 What NOT to Do — Anti-Patterns

#### ❌ Anti-Pattern 1: Hardcoding Actions That Should Be Extension-Driven

```html
<!-- ❌ WRONG — hardcoded action button in component template -->
<button (click)="changeOwner()">Change Owner</button>
```

```html
<!-- ✅ CORRECT — toolbar receives actions from extension system -->
<aca-toolbar [items]="actions" />
```

The JSON entry in `app.extensions.json` handles both the button text, icon, click action, and visibility rules. The template is reduced to a single structural element.

#### ❌ Anti-Pattern 2: Creating Per-Page Action Lists

```typescript
// ❌ WRONG — hardcoding action list in component
this.myActions = [
  { id: 'action1', title: 'Action 1', handler: () => this.doThing() },
  { id: 'action2', title: 'Action 2', handler: () => this.doOther() }
];
```

```typescript
// ✅ CORRECT — actions come from extensions service via PageComponent base
// (This happens automatically when extending PageComponent)
this.extensions
  .getAllowedToolbarActions()
  .subscribe((actions) => { this.actions = actions; });
```

#### ❌ Anti-Pattern 3: Adding a Toolbar Action Only to One Page

If an action is needed in the files page toolbar, add it to `features.toolbar` in JSON — it automatically appears on ALL pages. Adding it only to one page's template breaks the pattern and misses the other 4 pages.

#### ❌ Anti-Pattern 4: Not Using Rules for Visibility

```typescript
// ❌ WRONG — checking visibility in component logic
if (this.isTrashcan) { return; }  // This should be a JSON rule
```

```json
// ✅ CORRECT — let the extension system handle visibility
"rules": {
  "visible": ["!app.navigation.isTrashcan", "app.selection.file"]
}
```

#### ❌ Anti-Pattern 5: Duplicating the Same Action Across Multiple Surfaces by Hand

Instead of copy-pasting a button into the toolbar template AND the context menu template AND the viewer template, add ONE JSON entry to `features.toolbar` and another to `features.contextMenu`. Both dispatch the same `actions.click` value and are caught by the same effect.

#### ❌ Anti-Pattern 6: Opening Dialogs from Components Instead of Services

See §10 and §11 for the correct pattern. The extension system dispatches a NgRx action → effect → service method that opens the dialog. The component never directly calls `MatDialog.open()`.

#### ❌ Anti-Pattern 7: Using System 2 for User-Triggered Actions

The correct split is:
- **System 1** (extension JSON): All user-triggerable actions, menu items, toolbar buttons, context menu items
- **System 2** (hardcoded template): Page layout, structural components, content projection slots

Never put a user action button in System 2 that could be in System 1.

---

### Quick Reference: Adding to Each UI Surface

| Surface | JSON Section | Requires Action Class? | Requires Effect? | Requires Component Registration? |
|---------|-------------|----------------------|------------------|--------------------------------|
| Main toolbar | `features.toolbar` | ✅ Yes | ✅ Yes | ❌ No (unless "custom" type) |
| Context menu | `features.contextMenu` | ✅ Yes | ✅ Yes | ❌ No (unless "custom" type) |
| Viewer toolbar | `features.viewer.toolbarActions` | ✅ Yes | ✅ Yes | ❌ No (unless "custom" type) |
| Info drawer toolbar | `features.sidebar.toolbar` | ✅ Yes | ✅ Yes | ❌ No (unless "custom" type) |
| Info drawer tabs | `features.sidebar.tabs` | ❌ No | ❌ No | ✅ Yes |
| Navbar | `features.navbar` | ❌ No (route-based) | ❌ No | ❌ No (unless "custom" type) |
| Create menu | `features.create` | ✅ Yes | ✅ Yes | ❌ No (unless "custom" type) |
| Search config | `features.search` | ❌ No | ❌ No | ✅ Yes (category components) |
| Document columns | `features.documentList.*` | ❌ No | ❌ No | ❌ No (unless custom column template) |
| Viewer per-file extension | `features.viewer.extensions` | ❌ No | ❌ No | ✅ Yes |
| Header | `header` | ❌ No | ❌ No | ✅ Yes |

This table tells you exactly what files to touch for each surface. If both "Action Class" and "Effect" are required, follow the walkthrough in §18. If "Component Registration" is required, follow §24.8.
